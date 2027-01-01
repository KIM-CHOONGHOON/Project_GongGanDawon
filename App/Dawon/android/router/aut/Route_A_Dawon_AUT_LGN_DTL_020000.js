// Route_A_Dawon_AUT_LGN_DTL_020000 — 로그인 (안드로이드, 2027-01-01 D-72)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_AUT_LGN_DTL_020000 (로그인).md §3
// 주소 연결과 로그인 확인·요청 한도만 둡니다. 입력 확인은 restAPI, 업무 처리는 service.
// 공개(로그인 전) API 라 화면 권한(requirePgmAuth)은 적용하지 않습니다. 횟수는 WEB 로그인과 함께 셉니다(같은 이름).
import { rateLimit, requireAuth, Router } from '../../backend/kit.js';
import * as api from '../../restAPI/aut/RestApi_A_Dawon_AUT_LGN_DTL_020000.js';

export const basePath = '/api/android/dawon/aut/lgn/dtl/020000';
export const router = Router();

router.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });

/** 3.1 로그인 (IP당 분당 10회·하루 100회) */
router.post('/', rateLimit({ name: 'LGN_LOGIN_MIN', limit: 10, windowMs: 60 * 1000 }), rateLimit({ name: 'LGN_LOGIN_DAY', limit: 100, windowMs: 24 * 60 * 60 * 1000 }), api.login);
/** 3.2 토큰 갱신 (IP당 분당 60회) */
router.post('/refresh', rateLimit({ name: 'LGN_REFRESH', limit: 60, windowMs: 60 * 1000 }), api.refresh);
/** 3.3 로그아웃 */
router.post('/logout', requireAuth, api.logout);
