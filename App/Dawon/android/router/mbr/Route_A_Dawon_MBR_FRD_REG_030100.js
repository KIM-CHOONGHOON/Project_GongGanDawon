// Route_A_Dawon_MBR_FRD_REG_030100 — 친구 찾기·요청 (안드로이드, 2027-01-01 D-72)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_MBR_FRD_REG_030100 (친구 찾기·요청).md §3
// 주소 연결과 로그인·권한·요청 한도만 둡니다. 입력 확인은 restAPI, 업무 처리는 service.
import { rateLimit, requireAuth, requirePgmAuth, Router } from '../../backend/kit.js';
import * as api from '../../restAPI/mbr/RestApi_A_Dawon_MBR_FRD_REG_030100.js';

export const basePath = '/api/android/dawon/mbr/frd/reg/030100';
export const router = Router();
router.use(requireAuth, requirePgmAuth('A_Dawon_MBR_FRD_REG_030100'));
router.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });

const DAY = 24 * 60 * 60 * 1000;

/** 3.1 번호·이메일·친구 코드로 찾기 (회원별 분당 20회·하루 200회) */
router.post('/search', rateLimit({ name: 'frd-search-min', limit: 20, windowMs: 60 * 1000, by: 'user' }), rateLimit({ name: 'frd-search-day', limit: 200, windowMs: DAY, by: 'user' }), api.search);
/** 3.3 친구 요청: { findToken } 또는 { roomId | grpId, targetUserId } */
router.post('/', rateLimit({ name: 'frd-request', limit: 20, windowMs: 60 * 1000, by: 'user' }), api.request);
/** 3.4 내 친구 코드와 찾기 설정 */
router.get('/me', api.getMe);
/** 3.5 번호로 나를 찾기 허용 */
router.put('/me', api.saveMe);
