// Route_W_Dawon_AUT_SGN_REG_010000 — 회원 가입 (WEB 일반 사용자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_AUT_SGN_REG_010000 (회원 가입).md §3
// 공개(로그인 전) API: requireAuth·requirePgmAuth 를 적용하지 않습니다. 요청 한도는 Service 에서 TB_AUTH_SMS 건수로 확인.
// 휴대전화·인증번호는 요청 본문으로만 받고 로그에 남기지 않습니다.
// 문구는 TB_MESSAGE_MASTER 에서 읽습니다(common/message.js, 2027-01-01 D-61).
// 2026-12-23 작성: 3.1 POST /sms, 3.2 POST /sms/verify, 3.3 POST /check, 3.4 GET /invite, 3.5 POST /. 2027-01-01: 3.6 GET /terms, 3.7 GET /terms/view.
import { Router } from 'express';
import { CODE, ok } from '../../../../../common/response.js';
import { badInput, msgError } from '../../../../../common/message.js';
import { rateLimit } from '../../../../../common/rateLimit.js';
import { setRefreshCookie } from '../../../../../common/auth.js';
import * as service from '../../../../../services/web/user/dawon/aut/Service_W_Dawon_AUT_SGN_REG_010000.js';

export const basePath = '/api/web/dawon/aut/sgn/reg/010000';
export const router = Router();

const MOBILE_RE = /^01[016789]\d{7,8}$/;
const SMS_AUTH_ID_RE = /^SA\d{10}$/;
const CODE_RE = /^\d{6}$/;

function readBody(req) {
  return req.body && typeof req.body === 'object' ? req.body : {};
}

/** 3.1 POST /sms — 인증번호 발송 */
router.post('/sms', async (req, res) => {
  const body = readBody(req);
  if (body.purposeCd !== 'JOIN') throw await badInput('COM_E_0003', '인증 용도');
  const mobileNo = typeof body.mobileNo === 'string' ? body.mobileNo.replace(/[\s-]/g, '') : '';
  if (!MOBILE_RE.test(mobileNo)) {
    throw await badInput('AUT_E_0001');
  }

  const data = await service.sendJoinSms({ mobileNo, ip: req.ip });
  res.set('Cache-Control', 'no-store');
  return ok(res, data);
});

/** 3.2 POST /sms/verify — 인증번호 확인 → 인증 토큰 */
router.post('/sms/verify', async (req, res) => {
  const body = readBody(req);
  const smsAuthId = typeof body.smsAuthId === 'string' ? body.smsAuthId : '';
  const code = typeof body.code === 'string' ? body.code : '';
  if (!SMS_AUTH_ID_RE.test(smsAuthId)) throw await badInput('AUT_E_0002');
  if (!CODE_RE.test(code)) throw await badInput('AUT_E_0003');

  const data = await service.verifyJoinSms({ smsAuthId, code });
  res.set('Cache-Control', 'no-store');
  return ok(res, data);
});

// ---------------------------------------------------------------------
// 3.3 ~ 3.5 (2026-12-23)
// ---------------------------------------------------------------------
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const INVITE_CD_RE = /^[A-Z0-9]{8}$/;
const DEVICE_UUID_RE = /^[A-Za-z0-9-]{8,64}$/;
const AGREE_TYPES = ['TERMS', 'PRIVACY', 'AGE14', 'MARKETING'];
const REQUIRED_AGREES = ['TERMS', 'PRIVACY', 'AGE14'];

async function readEmail(value) {
  const email = typeof value === 'string' ? value.trim().toLowerCase() : '';
  if (!email || email.length > 100 || !EMAIL_RE.test(email)) {
    throw await badInput('AUT_E_0004');
  }
  return email;
}

function shortText(value, max) {
  return typeof value === 'string' && value.trim() ? value.trim().slice(0, max) : null;
}

/** 3.3 POST /check — 이메일 중복 확인 (IP당 분당 20회) */
router.post(
  '/check',
  rateLimit({ name: 'SGN_EMAIL_CHECK', limit: 20, windowMs: 60 * 1000 }),
  async (req, res) => {
    const email = await readEmail(readBody(req).email);
    const data = await service.checkEmail({ email });
    res.set('Cache-Control', 'no-store');
    return ok(res, data);
  },
);

/** 3.4 GET /invite?inviteCd= — 초대 코드 확인 (IP당 분당 20회) */
router.get(
  '/invite',
  rateLimit({ name: 'SGN_INVITE', limit: 20, windowMs: 60 * 1000 }),
  async (req, res) => {
    const inviteCd = typeof req.query.inviteCd === 'string' ? req.query.inviteCd.trim().toUpperCase() : '';
    if (!INVITE_CD_RE.test(inviteCd)) throw await badInput('AUT_E_0005');
    const data = await service.getInvite({ inviteCd });
    res.set('Cache-Control', 'no-store');
    return ok(res, data);
  },
);

/** 3.5 POST / — 가입 (IP당 분당 10회). Refresh 토큰은 HttpOnly 쿠키로만 내려 줍니다(WEB) */
router.post(
  '/',
  rateLimit({ name: 'SGN_JOIN', limit: 10, windowMs: 60 * 1000 }),
  async (req, res) => {
    const body = readBody(req);
    const verifyToken = typeof body.verifyToken === 'string' ? body.verifyToken : '';
    if (!verifyToken || verifyToken.length > 100) {
      throw await msgError(CODE.UNAUTHORIZED, 'AUT_E_0006');
    }
    const email = await readEmail(body.email);
    const mobileNo = typeof body.mobileNo === 'string' ? body.mobileNo.replace(/[\s-]/g, '') : '';
    if (!MOBILE_RE.test(mobileNo)) throw await badInput('AUT_E_0001');
    const password = typeof body.password === 'string' ? body.password : '';
    if (!service.isValidPassword(password, email, mobileNo)) {
      throw await badInput('AUT_E_0007');
    }
    const userNm = typeof body.userNm === 'string' ? body.userNm.trim() : '';
    if (!userNm) throw await badInput('COM_E_0001', '이름');
    if (userNm.length > 50) throw await badInput('COM_E_0002', '이름', 50);

    const agrees = Array.isArray(body.agrees)
      ? body.agrees
          .filter((a) => a && AGREE_TYPES.includes(a.agreeTypeCd))
          .map((a) => ({
            agreeTypeCd: a.agreeTypeCd,
            agreeVer: shortText(a.agreeVer, 20),
            agreeYn: a.agreeYn === 'Y' ? 'Y' : 'N',
          }))
      : [];
    const missing = REQUIRED_AGREES.filter((cd) => !agrees.some((a) => a.agreeTypeCd === cd && a.agreeYn === 'Y'));
    if (missing.length) throw await badInput('AUT_E_0008');

    const inviteCd = typeof body.inviteCd === 'string' && INVITE_CD_RE.test(body.inviteCd.trim().toUpperCase())
      ? body.inviteCd.trim().toUpperCase()
      : null;
    const inviteFriendYn = body.inviteFriendYn === 'N' ? 'N' : 'Y';

    // WEB 은 기기 유형을 서버가 PC 로 고정합니다
    const d = body.device && typeof body.device === 'object' ? body.device : {};
    const deviceUuid = typeof d.deviceUuid === 'string' && DEVICE_UUID_RE.test(d.deviceUuid) ? d.deviceUuid : null;
    if (!deviceUuid) throw await badInput('COM_E_0003', '기기 정보');
    const device = {
      deviceTypeCd: 'PC',
      deviceUuid,
      deviceNm: shortText(d.deviceNm, 100),
      osNm: shortText(d.osNm, 50),
      appVer: shortText(d.appVer, 20),
      pushToken: shortText(d.pushToken, 512),
    };

    const result = await service.join({
      verifyToken,
      email,
      password,
      userNm,
      mobileNo,
      agrees,
      inviteCd,
      inviteFriendYn,
      device,
      ip: req.ip,
    });
    setRefreshCookie(res, result.refreshToken);
    res.set('Cache-Control', 'no-store');
    return ok(res, { accessToken: result.accessToken, user: result.user, friendYn: result.friendYn });
  },
);

const termsLimit = rateLimit({ name: 'SGN_TERMS', limit: 60, windowMs: 60 * 1000 });

/** 3.6 GET /terms — 지금 동의받는 약관 버전, 가입 가능 여부 */
router.get('/terms', termsLimit, async (req, res) => {
  res.set('Cache-Control', 'no-store');
  return ok(res, await service.getTerms());
});

/** 3.7 GET /terms/view?agreeTypeCd= — 약관 본문 */
router.get('/terms/view', termsLimit, async (req, res) => {
  if (!['TERMS', 'PRIVACY', 'MARKETING'].includes(req.query.agreeTypeCd)) throw await badInput('COM_E_0003', '약관 종류');
  res.set('Cache-Control', 'no-store');
  return ok(res, await service.getTermsView({ agreeTypeCd: req.query.agreeTypeCd }));
});
