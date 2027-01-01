// 개인정보 암호화·검색 해시 — 공통 인프라 (PROJECT_GUIDE.md §8.3)
// 이메일·휴대전화·IP 의 암호화·복호화·해시는 이 파일에서만 합니다. 원문을 로그에 남기지 않습니다.
// 현재 구현: 검색 해시(HMAC-SHA256), AES-256-GCM 암호화·복호화, 인증번호·인증 토큰 생성·해시,
// 이메일 해시, 비밀번호 Argon2id, Refresh 토큰, 친구 코드, 마스킹(2026-12-25 관리자 화면 작업 때 추가).
import { createCipheriv, createDecipheriv, createHmac, randomBytes, randomInt, timingSafeEqual } from 'node:crypto';
import { Algorithm, hash as argon2Hash, verify as argon2Verify } from '@node-rs/argon2';
import { requireEnv } from './env.js';

function hashKey() {
  return requireEnv('USER_DATA_HASH_KEY');
}

/** 검색 해시 — 64자 16진수 (CHAR(64) 컬럼) */
export function searchHash(value) {
  return createHmac('sha256', hashKey()).update(String(value), 'utf8').digest('hex');
}

/** 휴대전화 정규화: 숫자만 남김 (예: 010-1234-5678 → 01012345678) */
export function normalizeMobile(value) {
  return String(value ?? '').replace(/[^0-9]/g, '');
}

/** 휴대전화 검색 해시 — 정규화한 번호 기준 */
export function mobileHash(mobile) {
  return searchHash(`MOBILE:${normalizeMobile(mobile)}`);
}

/** 요청 IP 해시 */
export function ipHash(ip) {
  return searchHash(`IP:${String(ip ?? '')}`);
}

// ---------------------------------------------------------------------
// AES-256-GCM 암호화 (2026-12-23) — 키: USER_DATA_ENC_KEY (base64, 32바이트)
// 암호문 형식: "{키 버전}.{base64(iv 12 + tag 16 + 암호문)}" — 키 교체 시 버전으로 구분 (TB_USER.ENC_KEY_VER)
// ---------------------------------------------------------------------
const ENC_KEY_VER = '1';

function encKey() {
  const key = Buffer.from(requireEnv('USER_DATA_ENC_KEY'), 'base64');
  if (key.length !== 32) {
    throw new Error('환경 변수 USER_DATA_ENC_KEY 는 base64로 인코딩한 32바이트여야 합니다 (backend/.env).');
  }
  return key;
}

/** 개인정보 암호화 — 원문 문자열 → 암호문 문자열 */
export function encrypt(plain) {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', encKey(), iv);
  const body = Buffer.concat([cipher.update(String(plain), 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${ENC_KEY_VER}.${Buffer.concat([iv, tag, body]).toString('base64')}`;
}

/** 개인정보 복호화 — 암호문 문자열 → 원문 문자열 */
export function decrypt(enc) {
  const [ver, payload] = String(enc ?? '').split('.');
  if (ver !== ENC_KEY_VER || !payload) throw new Error('지원하지 않는 암호문 형식입니다.');
  const buf = Buffer.from(payload, 'base64');
  const decipher = createDecipheriv('aes-256-gcm', encKey(), buf.subarray(0, 12));
  decipher.setAuthTag(buf.subarray(12, 28));
  return Buffer.concat([decipher.update(buf.subarray(28)), decipher.final()]).toString('utf8');
}

// ---------------------------------------------------------------------
// 사이트·키 비밀값 (2027-01-01, D-66) — 회원 개인정보 키와 나눈 SITE_SECRET_ENC_KEY (base64, 32바이트)
// 암호문을 행(키ID·항목)에 묶어, 다른 키의 암호문과 바꿔 넣으면 풀리지 않게 합니다. 키를 잃으면 복구할 수 없습니다.
// ---------------------------------------------------------------------
function siteKey() {
  const key = Buffer.from(requireEnv('SITE_SECRET_ENC_KEY'), 'base64');
  if (key.length !== 32) throw new Error('환경 변수 SITE_SECRET_ENC_KEY 는 base64로 인코딩한 32바이트여야 합니다 (backend/.env).');
  return key;
}

/** 사이트 비밀값 암호화 — bind 예: 'SK0000000001:SECRET' */
export function encryptSiteSecret(plain, bind) {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', siteKey(), iv).setAAD(Buffer.from(bind, 'utf8'));
  const body = Buffer.concat([cipher.update(String(plain), 'utf8'), cipher.final()]);
  return `${ENC_KEY_VER}.${Buffer.concat([iv, cipher.getAuthTag(), body]).toString('base64')}`;
}

/** 사이트 비밀값 복호화 — 키나 묶은 값이 다르면 오류 */
export function decryptSiteSecret(enc, bind) {
  const [ver, payload] = String(enc ?? '').split('.');
  if (ver !== ENC_KEY_VER || !payload) throw new Error('지원하지 않는 암호문 형식입니다.');
  const buf = Buffer.from(payload, 'base64');
  const decipher = createDecipheriv('aes-256-gcm', siteKey(), buf.subarray(0, 12)).setAAD(Buffer.from(bind, 'utf8'));
  decipher.setAuthTag(buf.subarray(12, 28));
  return Buffer.concat([decipher.update(buf.subarray(28)), decipher.final()]).toString('utf8');
}

// ---------------------------------------------------------------------
// 휴대전화 인증번호·인증 토큰 (2026-12-23, docs/Design/10_AUTH_MEMBER.md §3)
// 6자리 숫자는 경우의 수가 적어 일반 SHA-256 으로는 DB 유출 시 바로 역산되므로
// 비밀 키를 섞은 HMAC-SHA256 으로 저장합니다(CODE_HASH·VERIFY_TOKEN_HASH, CHAR(64)).
// ---------------------------------------------------------------------

/** 인증번호 6자리 (암호학적 난수) */
export function randomCode6() {
  return String(randomInt(0, 1000000)).padStart(6, '0');
}

/** 인증번호 해시 — 인증ID에 묶어 다른 행의 해시와 바꿔 쓰지 못하게 함 */
export function smsCodeHash(smsAuthId, code) {
  return searchHash(`SMSCODE:${smsAuthId}:${code}`);
}

/** 인증 토큰 발급 — 256비트, base64url (원문은 응답에만) */
export function newVerifyToken() {
  return randomBytes(32).toString('base64url');
}

/** 인증 토큰 해시 */
export function verifyTokenHash(token) {
  return searchHash(`VERIFYTOKEN:${token}`);
}

// ---------------------------------------------------------------------
// 이메일·비밀번호·Refresh 토큰·친구 코드 (2026-12-23, 회원 가입 W_Dawon_AUT_SGN_REG_010000)
// ---------------------------------------------------------------------

/** 이메일 정규화: 앞뒤 공백 제거 + 소문자 */
export function normalizeEmail(value) {
  return String(value ?? '').trim().toLowerCase();
}

/** 이메일 검색 해시 — 정규화한 이메일 기준 (TB_USER.EMAIL_HASH) */
export function emailHash(email) {
  return searchHash(`EMAIL:${normalizeEmail(email)}`);
}

// Argon2id — docs/Design/10_AUTH_MEMBER.md §4 (memory 64MB, iterations 3, parallelism 1, 솔트 자동 + PWD_PEPPER)
const ARGON2_OPTIONS = { algorithm: Algorithm.Argon2id, memoryCost: 65536, timeCost: 3, parallelism: 1 };

function pepper() {
  return Buffer.from(requireEnv('PWD_PEPPER'), 'utf8');
}

/** 비밀번호 해시 (Argon2id) — 원문은 저장·로그 금지 */
export function hashPassword(password) {
  return argon2Hash(String(password), { ...ARGON2_OPTIONS, secret: pepper() });
}

/** 비밀번호 확인 — 로그인 API 에서 사용 */
export async function verifyPassword(password, hash) {
  try {
    return await argon2Verify(String(hash), String(password), { secret: pepper() });
  } catch {
    return false;
  }
}

/** 비밀번호 재해시 필요 여부 — 지금 설정(Argon2id·m·t·p)과 다른 해시면 true (로그인 성공 시 재해시, 2026-12-23) */
export function needsPasswordRehash(hash) {
  const h = String(hash ?? '');
  const params = `m=${ARGON2_OPTIONS.memoryCost},t=${ARGON2_OPTIONS.timeCost},p=${ARGON2_OPTIONS.parallelism}`;
  return !(h.startsWith('$argon2id$') && h.includes(params));
}

/** Refresh 토큰 발급 — 256비트, base64url (원문은 쿠키로만, DB 에는 해시) */
export function newRefreshToken() {
  return randomBytes(32).toString('base64url');
}

/** Refresh 토큰 해시 (TB_USER_SESSION.REFRESH_HASH) */
export function refreshTokenHash(token) {
  return searchHash(`REFRESH:${token}`);
}

const FRIEND_CD_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // 헷갈리는 I·O·0·1 제외

/** 친구 코드 8자리 (영문 대문자·숫자, TB_USER.FRIEND_CD) */
export function newFriendCode() {
  let code = '';
  for (let i = 0; i < 8; i += 1) code += FRIEND_CD_CHARS[randomInt(0, FRIEND_CD_CHARS.length)];
  return code;
}

/** 해시 문자열 비교 (시간 차이로 값이 새지 않게) */
export function safeEqualHex(a, b) {
  const x = Buffer.from(String(a ?? ''), 'utf8');
  const y = Buffer.from(String(b ?? ''), 'utf8');
  return x.length === y.length && timingSafeEqual(x, y);
}

// ---------------------------------------------------------------------
// 마스킹 (2026-12-25, 관리자 화면) — 본인 외 화면에는 마스킹한 값만 보냅니다(PROJECT_GUIDE.md §8.3)
// 암호문을 받아 복호화 후 마스킹합니다. 복호화에 실패하면 원문 대신 '-'를 돌려줍니다.
// ---------------------------------------------------------------------

/** 이메일 마스킹: ab***@example.com (아이디 앞 2자만) */
export function maskEmail(plain) {
  const s = String(plain ?? '');
  const at = s.indexOf('@');
  if (at < 1) return s ? '***' : '';
  const id = s.slice(0, at);
  return `${id.slice(0, Math.min(2, id.length - 1) || 1)}***${s.slice(at)}`;
}

/** 휴대전화 마스킹: 010-****-1234 */
export function maskMobile(plain) {
  const d = String(plain ?? '').replace(/\D/g, '');
  if (d.length < 8) return d ? '***' : '';
  return `${d.slice(0, 3)}-****-${d.slice(-4)}`;
}

/** IP 마스킹: 211.234.*.* / 2001:db8:*:* (2027-01-01, 로그인 기기 관리) */
export function maskIp(plain) {
  const s = String(plain ?? '').replace(/^::ffff:/i, '');
  if (/^\d+\.\d+\.\d+\.\d+$/.test(s)) return `${s.split('.').slice(0, 2).join('.')}.*.*`;
  if (s === '::1') return '이 컴퓨터';
  return s.includes(':') ? `${s.split(':').slice(0, 2).join(':')}:*:*` : '';
}

/** 암호문 → 마스킹 값 (값이 없으면 '', 복호화 실패면 '-') */
export function maskEncrypted(enc, kind) {
  if (!enc) return '';
  try {
    const plain = decrypt(enc);
    return { EMAIL: maskEmail, IP: maskIp }[kind]?.(plain) ?? maskMobile(plain);
  } catch {
    return '-';
  }
}

/** 탈퇴한 회원의 이름 자리에 넣는 글 (2027-01-01, D-70) — 이름이 아니므로 가리지 않음 */
export const WITHDRAWN_NM = '탈퇴한 회원';

/** 이름 마스킹: 홍*동, 김*, A*** (본인 외 화면, 2026-12-25 일괄 가입 요청 검증 결과) */
export function maskName(name) {
  const s = String(name ?? '').trim();
  if (!s || s === WITHDRAWN_NM) return s;
  const chars = [...s];
  if (chars.length === 1) return '*';
  if (chars.length === 2) return `${chars[0]}*`;
  return `${chars[0]}${'*'.repeat(chars.length - 2)}${chars[chars.length - 1]}`;
}
