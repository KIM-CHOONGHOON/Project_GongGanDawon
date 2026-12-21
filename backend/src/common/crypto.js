// 개인정보 암호화·검색 해시 — 공통 인프라 (PROJECT_GUIDE.md §8.3)
// 이메일·휴대전화·IP 의 암호화·복호화·해시는 이 파일에서만 합니다. 원문을 로그에 남기지 않습니다.
// 현재 구현: 검색 해시(HMAC-SHA256). AES-256-GCM 암호화·Argon2id·마스킹은 회원(AUT) 화면 작업 때 추가합니다.
import { createHmac } from 'node:crypto';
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
