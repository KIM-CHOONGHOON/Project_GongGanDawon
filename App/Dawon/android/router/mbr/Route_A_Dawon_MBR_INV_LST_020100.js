// Route_A_Dawon_MBR_INV_LST_020100 — 받은 초대·소속 수락 (안드로이드, 2027-01-01 D-72)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_MBR_INV_LST_020100 (받은 초대·소속 수락).md §3
// 주소 연결과 로그인·권한·요청 한도만 둡니다. 입력 확인은 restAPI, 업무 처리는 service.
import { requireAuth, requirePgmAuth, Router } from '../../backend/kit.js';
import * as api from '../../restAPI/mbr/RestApi_A_Dawon_MBR_INV_LST_020100.js';

export const basePath = '/api/android/dawon/mbr/inv/lst/020100';
export const router = Router();
router.use(requireAuth, requirePgmAuth('A_Dawon_MBR_INV_LST_020100'));
router.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });

/** 3.1 받은 요청 목록 */
router.get('/', api.getList);
/** 3.2 수락 대기 건수 */
router.get('/count', api.getCount);
/** 3.3 수락·거절 */
router.put('/', api.decide);
