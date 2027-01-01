// RestApi_A_Dawon_AUT_LGN_UPD_020100 — 이메일 찾기·비밀번호 변경 (안드로이드, 2027-01-01 D-72)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_AUT_LGN_UPD_020100 (이메일 찾기·비밀번호 변경).md §3
// 입력 확인과 응답 형식. 입력값은 요청 본문으로만 받고 로그에 남기지 않습니다.
import { badInput, bodyOf, ok, readAppDevice } from '../../backend/kit.js';
import * as service from '../../service/aut/Service_A_Dawon_AUT_LGN_UPD_020100.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MOBILE_RE = /^01[016789]\d{7,8}$/;
const PURPOSES = ['FIND_EMAIL', 'RESET_PWD', 'CHANGE_MOBILE'];

async function readPurpose(b) {
  if (!PURPOSES.includes(b.purposeCd)) throw await badInput('COM_E_0003', '인증 용도');
  return b.purposeCd;
}
async function readMobile(b) {
  const mobileNo = typeof b.mobileNo === 'string' ? b.mobileNo.replace(/[\s-]/g, '') : '';
  if (!MOBILE_RE.test(mobileNo)) throw await badInput('AUT_E_0001');
  return mobileNo;
}
async function readToken(b) {
  if (typeof b.verifyToken !== 'string' || !b.verifyToken || b.verifyToken.length > 100) throw await badInput('AUT_E_0006');
  return b.verifyToken;
}
async function readPwd(v, label) {
  if (typeof v !== 'string' || !v) throw await badInput('COM_E_0001', label);
  if (v.length > 128) throw await badInput('COM_E_0003', label);
  return v;
}

/** 3.1 인증번호 발송 */
export async function sendSms(req, res) {
  const b = bodyOf(req);
  return ok(res, await service.sendCode({ purposeCd: await readPurpose(b), mobileNo: await readMobile(b), ip: req.ip }));
}

/** 3.2 인증번호 확인 → 인증 토큰 */
export async function verifySms(req, res) {
  const b = bodyOf(req);
  const purposeCd = await readPurpose(b);
  if (typeof b.smsAuthId !== 'string' || !/^SA\d{10}$/.test(b.smsAuthId)) throw await badInput('AUT_E_0002');
  if (typeof b.code !== 'string' || !/^\d{6}$/.test(b.code)) throw await badInput('AUT_E_0003');
  return ok(res, await service.verifyCode({ purposeCd, smsAuthId: b.smsAuthId, code: b.code }));
}

/** 3.3 이메일 찾기 */
export async function findEmail(req, res) {
  return ok(res, await service.findEmail({ verifyToken: await readToken(bodyOf(req)) }));
}

/** 3.4 비밀번호 재설정 */
export async function reset(req, res) {
  const b = bodyOf(req);
  const verifyToken = await readToken(b);
  const email = typeof b.email === 'string' ? b.email.trim().toLowerCase() : '';
  if (email.length > 100 || !EMAIL_RE.test(email)) throw await badInput('AUT_E_0004');
  const newPassword = await readPwd(b.newPassword, '새 비밀번호');
  const device = readAppDevice(b.device);
  if (!device) throw await badInput('COM_E_0003', '기기 정보');
  return ok(res, await service.resetPassword({ verifyToken, email, newPassword, device, ip: req.ip }));
}

/** 3.5 비밀번호 변경 */
export async function change(req, res) {
  const b = bodyOf(req);
  const currentPassword = await readPwd(b.currentPassword, '현재 비밀번호');
  const newPassword = await readPwd(b.newPassword, '새 비밀번호');
  return ok(res, await service.changePassword({ userId: req.auth.userId, sessionId: req.auth.sessionId, currentPassword, newPassword, ip: req.ip }));
}

/** 3.6 휴대전화 변경 */
export async function changeMobile(req, res) {
  const b = bodyOf(req);
  const verifyToken = await readToken(b);
  const mobileNo = await readMobile(b);
  const currentPassword = await readPwd(b.currentPassword, '현재 비밀번호');
  return ok(res, await service.changeMobile({ userId: req.auth.userId, currentPassword, verifyToken, mobileNo }));
}
