// Route_W_Dawon_AUT_LGN_UPD_020100 — 이메일 찾기·비밀번호 변경 (WEB 일반 사용자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_AUT_LGN_UPD_020100 (이메일 찾기·비밀번호 변경).md §3 · 2027-01-01 작성 (D-62)
// 인증번호·이메일 찾기·재설정은 공개 API(요청 한도), 비밀번호·휴대전화 변경과 CHANGE_MOBILE 발송은 requireAuth.
// 본인 계정 보호 기능이라 화면 권한(requirePgmAuth)으로 막지 않습니다. 입력값은 요청 본문으로만 받고 로그에 남기지 않습니다.
import { Router } from 'express';
import { ok } from '../../../../../common/response.js';
import { badInput } from '../../../../../common/message.js';
import { rateLimit } from '../../../../../common/rateLimit.js';
import { requireAuth } from '../../../../../common/auth.js';
import * as service from '../../../../../services/web/user/dawon/aut/Service_W_Dawon_AUT_LGN_UPD_020100.js';

export const basePath = '/api/web/dawon/aut/lgn/upd/020100';
export const router = Router();

const PURPOSES = ['FIND_EMAIL', 'RESET_PWD', 'CHANGE_MOBILE'];
const MOBILE_RE = /^01[016789]\d{7,8}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const perMin = (name, limit) => rateLimit({ name: `LGN_UPD_${name}`, limit, windowMs: 60 * 1000 });
const bodyOf = (req) => (req.body && typeof req.body === 'object' ? req.body : {});
const text = (v, max) => (typeof v === 'string' && v.trim() ? v.trim().slice(0, max) : null);

router.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });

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

/** 3.1 POST /sms — 인증번호 발송 */
router.post(
  '/sms',
  perMin('SMS', 10),
  (req, res, next) => (bodyOf(req).purposeCd === 'CHANGE_MOBILE' ? requireAuth(req, res, next) : next()),
  async (req, res) => {
    const b = bodyOf(req);
    return ok(res, await service.sendCode({ purposeCd: await readPurpose(b), mobileNo: await readMobile(b), ip: req.ip }));
  },
);

/** 3.2 POST /sms/verify — 인증번호 확인 → 인증 토큰 */
router.post('/sms/verify', perMin('VERIFY', 20), async (req, res) => {
  const b = bodyOf(req);
  const purposeCd = await readPurpose(b);
  if (!/^SA\d{10}$/.test(b.smsAuthId ?? '')) throw await badInput('AUT_E_0002');
  if (typeof b.code !== 'string' || !/^\d{6}$/.test(b.code)) throw await badInput('AUT_E_0003');
  return ok(res, await service.verifyCode({ purposeCd, smsAuthId: b.smsAuthId, code: b.code }));
});

/** 3.3 POST /find-email — 이메일 찾기 */
router.post('/find-email', perMin('FIND', 10), async (req, res) => ok(res, await service.findEmail({ verifyToken: await readToken(bodyOf(req)) })));

/** 3.4 PUT /reset — 비밀번호 재설정 */
router.put('/reset', perMin('RESET', 10), async (req, res) => {
  const b = bodyOf(req);
  const verifyToken = await readToken(b);
  const email = typeof b.email === 'string' ? b.email.trim().toLowerCase() : '';
  if (email.length > 100 || !EMAIL_RE.test(email)) throw await badInput('AUT_E_0004');
  const newPassword = await readPwd(b.newPassword, '새 비밀번호');
  const d = b.device && typeof b.device === 'object' ? b.device : {};
  const device = { deviceTypeCd: 'PC', deviceNm: text(d.deviceNm, 100), osNm: text(d.osNm, 50), appVer: text(d.appVer, 20) };
  return ok(res, await service.resetPassword({ verifyToken, email, newPassword, device, ip: req.ip }));
});

/** 3.5 PUT / — 비밀번호 변경 */
router.put('/', perMin('CHANGE', 10), requireAuth, async (req, res) => {
  const b = bodyOf(req);
  const currentPassword = await readPwd(b.currentPassword, '현재 비밀번호');
  const newPassword = await readPwd(b.newPassword, '새 비밀번호');
  return ok(res, await service.changePassword({ userId: req.auth.userId, sessionId: req.auth.sessionId, currentPassword, newPassword, ip: req.ip }));
});

/** 3.6 PUT /mobile — 휴대전화 변경 */
router.put('/mobile', perMin('MOBILE', 10), requireAuth, async (req, res) => {
  const b = bodyOf(req);
  const verifyToken = await readToken(b);
  const mobileNo = await readMobile(b);
  const currentPassword = await readPwd(b.currentPassword, '현재 비밀번호');
  return ok(res, await service.changeMobile({ userId: req.auth.userId, currentPassword, verifyToken, mobileNo }));
});
