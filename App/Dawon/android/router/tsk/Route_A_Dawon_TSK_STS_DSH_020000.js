// Route_A_Dawon_TSK_STS_DSH_020000 — 대화방 실시간 현황 대시보드 (안드로이드, 2027-01-01 D-72)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_TSK_STS_DSH_020000 (대화방 실시간 현황 대시보드).md §3
// 주소 연결과 로그인·권한·요청 한도만 둡니다. 입력 확인은 restAPI, 업무 처리는 service.
import { requireAuth, requirePgmAuth, Router } from '../../backend/kit.js';
import * as api from '../../restAPI/tsk/RestApi_A_Dawon_TSK_STS_DSH_020000.js';

export const basePath = '/api/android/dawon/tsk/sts/dsh/020000';
export const router = Router();
router.use(requireAuth, requirePgmAuth('A_Dawon_TSK_STS_DSH_020000'));
router.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });

/** 3.1 현황 집계 */
router.get('/', api.getDashboard);
