// Route_A_Dawon_AUT_SGN_REG_010000 — 회원 가입 (안드로이드, 2027-01-01 D-72)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_AUT_SGN_REG_010000 (회원 가입).md §3
// 주소 연결과 로그인 확인·요청 한도만 둡니다. 입력 확인은 restAPI, 업무 처리는 service.
// 공개(로그인 전) API. 문자 발송 한도는 service 가 TB_AUTH_SMS 건수로 확인합니다.
import { rateLimit, Router } from '../../backend/kit.js';
import * as api from '../../restAPI/aut/RestApi_A_Dawon_AUT_SGN_REG_010000.js';

export const basePath = '/api/android/dawon/aut/sgn/reg/010000';
export const router = Router();

router.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });

const perMin = (name, limit) => rateLimit({ name: `SGN_${name}`, limit, windowMs: 60 * 1000 });

/** 3.1 인증번호 발송 · 3.2 확인 */
router.post('/sms', api.sendSms);
router.post('/sms/verify', api.verifySms);
/** 3.3 이메일 중복 확인 · 3.4 초대 코드 확인 */
router.post('/check', perMin('EMAIL_CHECK', 20), api.checkEmail);
router.get('/invite', perMin('INVITE', 20), api.getInvite);
/** 3.5 가입 */
router.post('/', perMin('JOIN', 10), api.join);
/** 3.6 지금 동의받는 약관 버전 · 3.7 약관 본문 */
router.get('/terms', perMin('TERMS', 60), api.getTerms);
router.get('/terms/view', perMin('TERMS', 60), api.getTermsView);
