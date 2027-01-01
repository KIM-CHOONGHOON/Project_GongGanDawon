// RestApi_A_Dawon_AUT_SGN_REG_010000 — 회원 가입 (안드로이드, 2027-01-01 D-72)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_AUT_SGN_REG_010000 (회원 가입).md §3
// 입력 확인과 응답 형식. 휴대전화·인증번호·비밀번호는 요청 본문으로만 받고 로그에 남기지 않습니다.
import { badInput, bodyOf, CODE, msgError, ok, readAppDevice, textOf } from '../../backend/kit.js';
import * as service from '../../service/aut/Service_A_Dawon_AUT_SGN_REG_010000.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MOBILE_RE = /^01[016789]\d{7,8}$/;
const INVITE_CD_RE = /^[A-Z0-9]{8}$/;
const AGREE_TYPES = ['TERMS', 'PRIVACY', 'AGE14', 'MARKETING'];
const REQUIRED_AGREES = ['TERMS', 'PRIVACY', 'AGE14'];

async function readEmail(v) {
  const email = typeof v === 'string' ? v.trim().toLowerCase() : '';
  if (!email || email.length > 100 || !EMAIL_RE.test(email)) throw await badInput('AUT_E_0004');
  return email;
}
async function readMobile(v) {
  const mobileNo = typeof v === 'string' ? v.replace(/[\s-]/g, '') : '';
  if (!MOBILE_RE.test(mobileNo)) throw await badInput('AUT_E_0001');
  return mobileNo;
}
const readInviteCd = (v) => (typeof v === 'string' && INVITE_CD_RE.test(v.trim().toUpperCase()) ? v.trim().toUpperCase() : null);

/** 3.1 인증번호 발송 */
export async function sendSms(req, res) {
  const b = bodyOf(req);
  if (b.purposeCd !== 'JOIN') throw await badInput('COM_E_0003', '인증 용도');
  return ok(res, await service.sendJoinSms({ mobileNo: await readMobile(b.mobileNo), ip: req.ip }));
}

/** 3.2 인증번호 확인 → 인증 토큰 */
export async function verifySms(req, res) {
  const b = bodyOf(req);
  if (typeof b.smsAuthId !== 'string' || !/^SA\d{10}$/.test(b.smsAuthId)) throw await badInput('AUT_E_0002');
  if (typeof b.code !== 'string' || !/^\d{6}$/.test(b.code)) throw await badInput('AUT_E_0003');
  return ok(res, await service.verifyJoinSms({ smsAuthId: b.smsAuthId, code: b.code }));
}

/** 3.3 이메일 중복 확인 */
export async function checkEmail(req, res) {
  return ok(res, await service.checkEmail({ email: await readEmail(bodyOf(req).email) }));
}

/** 3.4 초대 코드 확인 */
export async function getInvite(req, res) {
  const inviteCd = readInviteCd(req.query.inviteCd);
  if (!inviteCd) throw await badInput('AUT_E_0005');
  return ok(res, await service.getInvite({ inviteCd }));
}

/** 3.5 가입 — 갱신 토큰을 본문으로 내려 줌(앱) */
export async function join(req, res) {
  const b = bodyOf(req);
  if (typeof b.verifyToken !== 'string' || !b.verifyToken || b.verifyToken.length > 100) throw await msgError(CODE.UNAUTHORIZED, 'AUT_E_0006');
  const email = await readEmail(b.email);
  const mobileNo = await readMobile(b.mobileNo);
  const password = typeof b.password === 'string' ? b.password : '';
  if (!service.isValidPassword(password, email, mobileNo)) throw await badInput('AUT_E_0007');
  const userNm = typeof b.userNm === 'string' ? b.userNm.trim() : '';
  if (!userNm) throw await badInput('COM_E_0001', '이름');
  if (userNm.length > 50) throw await badInput('COM_E_0002', '이름', 50);
  const agrees = (Array.isArray(b.agrees) ? b.agrees : [])
    .filter((a) => a && AGREE_TYPES.includes(a.agreeTypeCd))
    .map((a) => ({ agreeTypeCd: a.agreeTypeCd, agreeVer: textOf(a.agreeVer, 20), agreeYn: a.agreeYn === 'Y' ? 'Y' : 'N' }));
  if (REQUIRED_AGREES.some((cd) => !agrees.some((a) => a.agreeTypeCd === cd && a.agreeYn === 'Y'))) throw await badInput('AUT_E_0008');
  const device = readAppDevice(b.device);
  if (!device) throw await badInput('COM_E_0003', '기기 정보');
  const r = await service.join({ verifyToken: b.verifyToken, email, password, userNm, mobileNo, agrees, inviteCd: readInviteCd(b.inviteCd), inviteFriendYn: b.inviteFriendYn === 'N' ? 'N' : 'Y', device, ip: req.ip });
  return ok(res, { accessToken: r.accessToken, refreshToken: r.refreshToken, user: r.user, friendYn: r.friendYn });
}

/** 3.6 지금 동의받는 약관 버전 */
export async function getTerms(req, res) {
  return ok(res, await service.getTerms());
}

/** 3.7 약관 본문 */
export async function getTermsView(req, res) {
  if (!['TERMS', 'PRIVACY', 'MARKETING'].includes(req.query.agreeTypeCd)) throw await badInput('COM_E_0003', '약관 종류');
  return ok(res, await service.getTermsView({ agreeTypeCd: req.query.agreeTypeCd }));
}
