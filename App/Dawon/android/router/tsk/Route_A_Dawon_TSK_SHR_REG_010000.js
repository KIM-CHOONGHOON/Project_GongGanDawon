// Route_A_Dawon_TSK_SHR_REG_010000 — 일정·약속·업무 공유 등록·수정·취소 (안드로이드, 2027-01-01 D-72)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_TSK_SHR_REG_010000 (일정·약속·업무 공유 등록).md §3
// 주소 연결과 로그인·권한·요청 한도만 둡니다. 입력 확인은 restAPI, 업무 처리는 service.
import { requireAuth, requirePgmAuth, Router } from '../../backend/kit.js';
import * as api from '../../restAPI/tsk/RestApi_A_Dawon_TSK_SHR_REG_010000.js';

export const basePath = '/api/android/dawon/tsk/shr/reg/010000';
export const router = Router();
router.use(requireAuth, requirePgmAuth('A_Dawon_TSK_SHR_REG_010000'));
router.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });

/** 3.1 GET /?roomId= 또는 ?taskId= — 등록 화면 정보 */
router.get('/', api.getForm);
/** 3.2 등록 */
router.post('/', api.create);
/** 3.3 수정 */
router.put('/', api.update);
/** 3.4 취소 */
router.put('/cancel', api.cancel);
