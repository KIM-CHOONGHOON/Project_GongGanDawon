// Route_A_Dawon_HOM_MYP_DSH_020000 — 회원 홈 (안드로이드, 2027-01-01 D-72)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_HOM_MYP_DSH_020000 (회원 홈).md §3
// 주소 연결과 로그인·권한·요청 한도만 둡니다. 입력 확인은 restAPI, 업무 처리는 service.
import { requireAuth, requirePgmAuth, Router } from '../../backend/kit.js';
import * as api from '../../restAPI/hom/RestApi_A_Dawon_HOM_MYP_DSH_020000.js';

export const basePath = '/api/android/dawon/hom/myp/dsh/020000';
export const router = Router();
router.use(requireAuth, requirePgmAuth('A_Dawon_HOM_MYP_DSH_020000'));
router.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });

/** 3.1 회원 홈 */
router.get('/', api.getMemberHome);
