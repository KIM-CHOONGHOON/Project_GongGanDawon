// Route_A_Dawon_AUT_LGN_UPD_020100 — 이메일 찾기·비밀번호 변경 (안드로이드, 2027-01-01 D-72)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_AUT_LGN_UPD_020100 (이메일 찾기·비밀번호 변경).md §3
// 주소 연결과 로그인 확인·요청 한도만 둡니다. 입력 확인은 restAPI, 업무 처리는 service.
// 찾기·재설정은 공개, 비밀번호·휴대전화 변경과 CHANGE_MOBILE 발송은 requireAuth. 본인 계정 보호 기능이라 화면 권한으로 막지 않습니다.
import { bodyOf, rateLimit, requireAuth, Router } from '../../backend/kit.js';
import * as api from '../../restAPI/aut/RestApi_A_Dawon_AUT_LGN_UPD_020100.js';

export const basePath = '/api/android/dawon/aut/lgn/upd/020100';
export const router = Router();

router.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });

const perMin = (name, limit) => rateLimit({ name: `LGN_UPD_${name}`, limit, windowMs: 60 * 1000 });
const authForChange = (req, res, next) => (bodyOf(req).purposeCd === 'CHANGE_MOBILE' ? requireAuth(req, res, next) : next());

/** 3.1 인증번호 발송 · 3.2 확인 */
router.post('/sms', perMin('SMS', 10), authForChange, api.sendSms);
router.post('/sms/verify', perMin('VERIFY', 20), api.verifySms);
/** 3.3 이메일 찾기 · 3.4 비밀번호 재설정 */
router.post('/find-email', perMin('FIND', 10), api.findEmail);
router.put('/reset', perMin('RESET', 10), api.reset);
/** 3.5 비밀번호 변경 · 3.6 휴대전화 변경 */
router.put('/', perMin('CHANGE', 10), requireAuth, api.change);
router.put('/mobile', perMin('MOBILE', 10), requireAuth, api.changeMobile);
