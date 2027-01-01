// Route_A_Dawon_TSK_TEM_REG_030000 — 대화방 팀 등록 (안드로이드, 2027-01-01 D-72)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_TSK_TEM_REG_030000 (대화방 팀 등록).md §3
// 주소 연결과 로그인·권한·요청 한도만 둡니다. 입력 확인은 restAPI, 업무 처리는 service.
import { requireAuth, requirePgmAuth, Router } from '../../backend/kit.js';
import * as api from '../../restAPI/tsk/RestApi_A_Dawon_TSK_TEM_REG_030000.js';

export const basePath = '/api/android/dawon/tsk/tem/reg/030000';
export const router = Router();
router.use(requireAuth, requirePgmAuth('A_Dawon_TSK_TEM_REG_030000'));
router.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });

/** 3.1 팀 목록 */
router.get('/', api.getTeams);
/** 3.2 팀 등록 */
router.post('/', api.create);
/** 3.3 팀 수정 */
router.put('/', api.update);
/** 3.4 팀 삭제 */
router.put('/delete', api.remove);
