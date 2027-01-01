// Route_A_Dawon_MBR_INV_REG_020000 — 회원 초대 (안드로이드, 2027-01-01 D-72)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_MBR_INV_REG_020000 (회원 초대).md §3
// 주소 연결과 로그인·권한·요청 한도만 둡니다. 입력 확인은 restAPI, 업무 처리는 service.
import { requireAuth, requirePgmAuth, Router } from '../../backend/kit.js';
import * as api from '../../restAPI/mbr/RestApi_A_Dawon_MBR_INV_REG_020000.js';

export const basePath = '/api/android/dawon/mbr/inv/reg/020000';
export const router = Router();
router.use(requireAuth, requirePgmAuth('A_Dawon_MBR_INV_REG_020000'));
router.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });

/** 3.1 초대 코드 만들기 */
router.post('/', api.create);
/** 3.2 내 초대 목록 */
router.get('/', api.getList);
/** 3.3 초대 취소 */
router.put('/cancel', api.cancel);
