// Service_W_Dawon_AUT_LGN_UPD_020100 — 이메일 찾기·비밀번호 변경 (WEB 일반 사용자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_AUT_LGN_UPD_020100 (이메일 찾기·비밀번호 변경).md §3 · 2027-01-01 작성 (D-62)
// 자기 Query 파일만 호출합니다. 번호·이메일·비밀번호·인증번호 원문은 이 요청 안에서만 쓰고 저장·로그에 남기지 않습니다.
// 가입 여부를 알려 주지 않습니다: 찾기·재설정은 없는 번호여도 같은 응답을 주고 문자는 보내지 않습니다.
// 소켓: 커밋 뒤 auth:logout(끝낸 세션)·notice:new.
import { withTransaction, withTransactionRetry } from '../../../../../common/db.js';
import { CODE } from '../../../../../common/response.js';
import { badInput, msg, msgError } from '../../../../../common/message.js';
import { nextId } from '../../../../../common/idGenerator.js';
import {
  decrypt,
  emailHash,
  encrypt,
  hashPassword,
  ipHash,
  maskEncrypted,
  maskMobile,
  mobileHash,
  newVerifyToken,
  normalizeMobile,
  randomCode6,
  safeEqualHex,
  smsCodeHash,
  verifyPassword,
  verifyTokenHash,
} from '../../../../../common/crypto.js';
import { sendSms } from '../../../../../common/sms/smsSender.js';
import * as Q from '../../../../../queries/web/user/dawon/aut/Query_W_Dawon_AUT_LGN_UPD_020100.js';
import { emitNotices, emitSessionLogout } from '../../../../../socket/socketServer.js';

const PGM_ID = 'W_Dawon_AUT_LGN_UPD_020100';
const SYSTEM_USER = 'SYSTEM';
const EXPIRE_SEC = 180; // 인증번호 유효 3분
const RESEND_AFTER_SEC = 60;
const VERIFY_TOKEN_EXPIRE_SEC = 600; // 인증 토큰 10분
const LIMIT_MOBILE_DAY = 5;
const LIMIT_IP_DAY = 20;
const MAX_TRY = 5; // 인증번호 입력
const MAX_PWD_FAIL = 5; // 비밀번호 (로그인과 같은 횟수를 함께 셈)
const LOCK_MIN = 10;

/** 3.1 인증번호 발송 */
export async function sendCode({ purposeCd, mobileNo, ip }) {
  const to = normalizeMobile(mobileNo);
  const mHash = mobileHash(to);
  const iHash = ipHash(ip);
  const code = randomCode6();

  const { smsAuthId, sendYn } = await withTransaction(async (tx) => {
    const [mobileCnt] = await tx.query(Q.Query_W_Dawon_AUT_LGN_UPD_020100_000001, [mHash, purposeCd]);
    const [ipCnt] = await tx.query(Q.Query_W_Dawon_AUT_LGN_UPD_020100_000002, [iHash]);
    const waitSec = mobileCnt.lastSendSec === null ? 0 : RESEND_AFTER_SEC - Number(mobileCnt.lastSendSec);
    if (waitSec > 0) throw await msgError(CODE.BAD_REQUEST, 'AUT_E_0009', [waitSec], { waitSec });
    if (Number(mobileCnt.dayCnt) >= LIMIT_MOBILE_DAY || Number(ipCnt.dayCnt) >= LIMIT_IP_DAY) throw await badInput('AUT_E_0010');

    const known = purposeCd === 'CHANGE_MOBILE' || (await tx.query(Q.Query_W_Dawon_AUT_LGN_UPD_020100_000008, [mHash])).length > 0;
    const id = await nextId(tx, 'TB_AUTH_SMS');
    await tx.query(Q.Query_W_Dawon_AUT_LGN_UPD_020100_000003, [
      id, mHash, purposeCd, smsCodeHash(id, code), EXPIRE_SEC, encrypt(String(ip ?? '')), iHash, SYSTEM_USER, SYSTEM_USER,
    ]);
    return { smsAuthId: id, sendYn: known };
  });

  const send = async () => {
    const sent = await sendSms({ to, text: `[공간다원] 인증번호 ${code} (3분 이내 입력)` });
    if (!sent.ok) await withTransaction((tx) => tx.query(Q.Query_W_Dawon_AUT_LGN_UPD_020100_000020, [SYSTEM_USER, smsAuthId]));
    return sent.ok;
  };
  if (purposeCd === 'CHANGE_MOBILE') {
    if (!(await send())) throw await msgError(CODE.SERVER_ERROR, 'AUT_E_0011');
  } else if (sendYn) {
    // 기다리거나 실패를 알리면 응답 시간·내용으로 가입 여부가 드러나므로 응답과 따로 보냅니다
    send().catch((err) => console.error('[AUTH_SMS] 발송 처리 실패:', err?.code || err?.name));
  }
  return { smsAuthId, expireSec: EXPIRE_SEC, resendAfterSec: RESEND_AFTER_SEC };
}

/** 3.2 인증번호 확인 → 인증 토큰. 실패 횟수는 커밋해야 하므로 오류를 커밋 뒤에 던집니다 */
export async function verifyCode({ purposeCd, smsAuthId, code }) {
  const result = await withTransaction(async (tx) => {
    const [row] = await tx.query(Q.Query_W_Dawon_AUT_LGN_UPD_020100_000004, [smsAuthId, purposeCd]);
    if (!row || row.expiredYn === 'Y' || row.verifiedYn === 'Y') return { error: await msgError(CODE.NOT_FOUND, 'AUT_E_0012') };
    const tryCnt = Number(row.tryCnt);
    if (tryCnt >= MAX_TRY) return { error: await msgError(CODE.FORBIDDEN, 'AUT_E_0013') };
    if (!safeEqualHex(row.codeHash, smsCodeHash(row.smsAuthId, code))) {
      await tx.query(Q.Query_W_Dawon_AUT_LGN_UPD_020100_000005, ['N', null, SYSTEM_USER, row.smsAuthId]);
      return { error: await msgError(CODE.BAD_REQUEST, 'AUT_E_0014', [], { remainCnt: MAX_TRY - tryCnt - 1 }) };
    }
    const token = newVerifyToken();
    await tx.query(Q.Query_W_Dawon_AUT_LGN_UPD_020100_000005, ['Y', verifyTokenHash(token), SYSTEM_USER, row.smsAuthId]);
    return { data: { verifyToken: token, expireSec: VERIFY_TOKEN_EXPIRE_SEC } };
  });
  if (result.error) throw result.error;
  return result.data;
}

/** 인증 토큰 사용 — 인증한 번호의 해시. 뒤에서 오류가 나면 함께 롤백되어 10분 안에는 다시 쓸 수 있습니다 */
async function takeToken(tx, verifyToken, purposeCd) {
  const [token] = await tx.query(Q.Query_W_Dawon_AUT_LGN_UPD_020100_000006, [verifyTokenHash(verifyToken), purposeCd, VERIFY_TOKEN_EXPIRE_SEC]);
  if (!token) throw await badInput('AUT_E_0016');
  await tx.query(Q.Query_W_Dawon_AUT_LGN_UPD_020100_000007, [SYSTEM_USER, token.smsAuthId]);
  return token.mobileHash;
}

/** 3.3 이메일 찾기 */
export async function findEmail({ verifyToken }) {
  return withTransaction(async (tx) => {
    const mHash = await takeToken(tx, verifyToken, 'FIND_EMAIL');
    const [user] = await tx.query(Q.Query_W_Dawon_AUT_LGN_UPD_020100_000008, [mHash]);
    if (!user) throw await msgError(CODE.NOT_FOUND, 'AUT_E_0024');
    return { emailMasked: maskEncrypted(user.emailEnc, 'EMAIL') };
  });
}

/** 비밀번호 규칙 — 8~64자, 영문·숫자 포함, 이메일·휴대전화 번호와 같으면 안 됨 */
export function isValidPassword(password, email, mobileNo) {
  if (typeof password !== 'string' || password.length < 8 || password.length > 64) return false;
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) return false;
  return password.toLowerCase() !== email?.toLowerCase() && password !== mobileNo;
}

/** 새 비밀번호 확인 — 규칙, 지금 비밀번호와 최근 3개 재사용 금지 */
async function assertNewPassword(tx, user, newPassword) {
  if (!isValidPassword(newPassword, decrypt(user.emailEnc), user.mobileEnc ? decrypt(user.mobileEnc) : null)) throw await badInput('AUT_E_0007');
  const hist = await tx.query(Q.Query_W_Dawon_AUT_LGN_UPD_020100_000010, [user.userId]);
  for (const pwdHash of new Set([user.pwdHash, ...hist.map((h) => h.pwdHash)])) {
    if (await verifyPassword(newPassword, pwdHash)) throw await msgError(CODE.CONFLICT, 'AUT_E_0023');
  }
}

/** 현재 비밀번호 확인 — 틀리면 횟수를 올리고 오류를 돌려줌(커밋 뒤에 던짐). 4010 은 로그인 만료로 처리되므로 쓰지 않습니다 */
async function checkCurrentPassword(tx, user, password) {
  const locked = (min) => msgError(CODE.FORBIDDEN, 'AUT_E_0022', [min], { lockRemainMin: min });
  if (Number(user.lockRemainSec) > 0) return locked(Math.ceil(Number(user.lockRemainSec) / 60));
  if (await verifyPassword(password, user.pwdHash)) return null;
  await tx.query(Q.Query_W_Dawon_AUT_LGN_UPD_020100_000021, [user.userId, user.userId]);
  const remainCnt = MAX_PWD_FAIL - Number(user.loginFailCnt) - 1;
  return remainCnt > 0 ? msgError(CODE.BAD_REQUEST, 'AUT_E_0021', [remainCnt], { remainCnt }) : locked(LOCK_MIN);
}

async function addNotice(tx, notices, { rcvUserId, titleCd, cnCd, args = [], linkPgmId, regUserId }) {
  const noticeId = await nextId(tx, 'TB_NOTICE_MSG');
  const noticeTitle = await msg(titleCd);
  await tx.query(Q.Query_W_Dawon_AUT_LGN_UPD_020100_000018, [noticeId, rcvUserId, noticeTitle, await msg(cnCd, ...args), linkPgmId, regUserId, regUserId]);
  notices.push({ userId: rcvUserId, noticeId, noticeTitle });
}

/** 비밀번호 저장 + 이력 + 다른 세션 종료 + 알림 — { revokedIds, notices } */
async function savePassword(tx, { userId, newPassword, chgTypeCd, sessionId, device, ip }) {
  const pwdHash = await hashPassword(newPassword);
  await tx.query(Q.Query_W_Dawon_AUT_LGN_UPD_020100_000011, [pwdHash, userId, userId]);
  await tx.query(Q.Query_W_Dawon_AUT_LGN_UPD_020100_000012, [
    await nextId(tx, 'TB_USER_PWD_HIST'), userId, chgTypeCd, pwdHash,
    sessionId, device.deviceTypeCd, device.deviceNm, device.osNm, device.appVer, encrypt(String(ip ?? '')), userId, userId,
  ]);
  const except = sessionId ?? '';
  const sessions = await tx.query(Q.Query_W_Dawon_AUT_LGN_UPD_020100_000013, [userId, except]);
  if (sessions.length) await tx.query(Q.Query_W_Dawon_AUT_LGN_UPD_020100_000014, ['비밀번호 변경', userId, userId, except]);
  const notices = [];
  await addNotice(tx, notices, {
    rcvUserId: userId, titleCd: 'AUT_I_0001', cnCd: 'AUT_I_0002', args: [device.deviceNm || '웹 브라우저'],
    linkPgmId: 'W_Dawon_AUT_DEV_LST_030000', regUserId: userId,
  });
  return { revokedIds: sessions.map((s) => s.sessionId), notices };
}

/** 3.4 비밀번호 재설정 — 이메일과 인증한 번호가 같은 회원일 때만. 모든 기기에서 로그아웃 */
export async function resetPassword({ verifyToken, email, newPassword, device, ip }) {
  const { revokedIds, notices } = await withTransactionRetry(async (tx) => {
    const mHash = await takeToken(tx, verifyToken, 'RESET_PWD');
    const [found] = await tx.query(Q.Query_W_Dawon_AUT_LGN_UPD_020100_000008, [mHash]);
    if (!found || found.emailHash !== emailHash(email)) throw await msgError(CODE.NOT_FOUND, 'AUT_E_0024');
    const [user] = await tx.query(Q.Query_W_Dawon_AUT_LGN_UPD_020100_000009, [found.userId]);
    if (!user || user.mobileHash !== mHash) throw await msgError(CODE.NOT_FOUND, 'AUT_E_0024'); // 그새 번호가 바뀜
    await assertNewPassword(tx, user, newPassword);
    return savePassword(tx, { userId: user.userId, newPassword, chgTypeCd: 'RESET', sessionId: null, device, ip });
  });
  emitSessionLogout(revokedIds, 'PWD_CHANGED');
  emitNotices(notices);
  return {};
}

/** 3.5 비밀번호 변경 — 지금 쓰는 기기만 남기고 로그아웃 */
export async function changePassword({ userId, sessionId, currentPassword, newPassword, ip }) {
  const r = await withTransactionRetry(async (tx) => {
    const [user] = await tx.query(Q.Query_W_Dawon_AUT_LGN_UPD_020100_000009, [userId]);
    const error = await checkCurrentPassword(tx, user, currentPassword);
    if (error) return { error };
    await assertNewPassword(tx, user, newPassword);
    const [device] = await tx.query(Q.Query_W_Dawon_AUT_LGN_UPD_020100_000019, [sessionId, userId]);
    return savePassword(tx, { userId, newPassword, chgTypeCd: 'CHANGE', sessionId, device, ip });
  });
  if (r.error) throw r.error;
  emitSessionLogout(r.revokedIds, 'PWD_CHANGED');
  emitNotices(r.notices);
  return { revokedCnt: r.revokedIds.length };
}

/** 3.6 휴대전화 변경 — 현재 비밀번호 + 인증한 새 번호. 그 번호를 쓰던 다른 회원은 번호 해제 */
export async function changeMobile({ userId, currentPassword, verifyToken, mobileNo }) {
  const mobile = normalizeMobile(mobileNo);
  const mHash = mobileHash(mobile);
  let r;
  try {
    r = await withTransactionRetry(async (tx) => {
      const [user] = await tx.query(Q.Query_W_Dawon_AUT_LGN_UPD_020100_000009, [userId]);
      const error = await checkCurrentPassword(tx, user, currentPassword);
      if (error) return { error };
      if ((await takeToken(tx, verifyToken, 'CHANGE_MOBILE')) !== mHash) throw await badInput('AUT_E_0016');

      const notices = [];
      for (const owner of await tx.query(Q.Query_W_Dawon_AUT_LGN_UPD_020100_000015, [mHash, userId])) {
        await tx.query(Q.Query_W_Dawon_AUT_LGN_UPD_020100_000016, [userId, owner.userId]);
        await addNotice(tx, notices, { rcvUserId: owner.userId, titleCd: 'AUT_I_0005', cnCd: 'AUT_I_0006', linkPgmId: PGM_ID, regUserId: userId });
      }
      await tx.query(Q.Query_W_Dawon_AUT_LGN_UPD_020100_000017, [encrypt(mobile), mHash, userId, userId]);
      await addNotice(tx, notices, { rcvUserId: userId, titleCd: 'AUT_I_0003', cnCd: 'AUT_I_0004', args: [maskMobile(mobile)], linkPgmId: PGM_ID, regUserId: userId });
      return { notices };
    });
  } catch (err) {
    if (err?.errno === 1062) throw await msgError(CODE.CONFLICT, 'COM_E_0008'); // 같은 번호를 동시에 인증
    throw err;
  }
  if (r.error) throw r.error;
  emitNotices(r.notices);
  return { mobileMasked: maskMobile(mobile) };
}
