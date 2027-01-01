// Route_A_Dawon_MBR_NTC_LST_050000 — 알림함 (안드로이드, 2027-01-01 D-72)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_MBR_NTC_LST_050000 (알림함).md §3
// 주소 연결과 로그인·권한·요청 한도만 둡니다. 입력 확인은 restAPI, 업무 처리는 service.
import { requireAuth, requirePgmAuth, Router } from '../../backend/kit.js';
import * as api from '../../restAPI/mbr/RestApi_A_Dawon_MBR_NTC_LST_050000.js';

export const basePath = '/api/android/dawon/mbr/ntc/lst/050000';
export const router = Router();
router.use(requireAuth, requirePgmAuth('A_Dawon_MBR_NTC_LST_050000'));
router.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });

/** 3.1 알림 목록 */
router.get('/', api.getList);
/** 3.2 안 읽은 수 (종 모양 배지) */
router.get('/count', api.getCount);
/** 3.3 한 건 읽음 */
router.put('/read', api.read);
/** 3.4 모두 읽음 */
router.put('/read-all', api.readAll);
