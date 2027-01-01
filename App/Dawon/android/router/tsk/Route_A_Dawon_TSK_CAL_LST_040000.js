// Route_A_Dawon_TSK_CAL_LST_040000 — 팀 일정 달력 (안드로이드, 2027-01-01 D-72)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_TSK_CAL_LST_040000 (팀 일정 달력).md §3
// 주소 연결과 로그인·권한·요청 한도만 둡니다. 입력 확인은 restAPI, 업무 처리는 service.
import { requireAuth, requirePgmAuth, Router } from '../../backend/kit.js';
import * as api from '../../restAPI/tsk/RestApi_A_Dawon_TSK_CAL_LST_040000.js';

export const basePath = '/api/android/dawon/tsk/cal/lst/040000';
export const router = Router();
router.use(requireAuth, requirePgmAuth('A_Dawon_TSK_CAL_LST_040000'));
router.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });

/** 3.1 달력 조회 (roomId 가 없으면 내 모든 일정) */
router.get('/', api.getCalendar);
