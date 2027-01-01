// Route_A_Dawon_HOM_STF_DSH_030000 — 직원 전용 홈 (안드로이드, 2027-01-01 D-72)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_HOM_STF_DSH_030000 (직원 전용 홈).md §3
// 주소 연결과 로그인·권한·요청 한도만 둡니다. 입력 확인은 restAPI, 업무 처리는 service.
import { requireAuth, requirePgmAuth, Router } from '../../backend/kit.js';
import * as api from '../../restAPI/hom/RestApi_A_Dawon_HOM_STF_DSH_030000.js';

export const basePath = '/api/android/dawon/hom/stf/dsh/030000';
export const router = Router();
router.use(requireAuth, requirePgmAuth('A_Dawon_HOM_STF_DSH_030000'));
router.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });

/** 3.1 직원 전용 홈 (60초 폴링 대상, 캐시 금지) */
router.get('/', api.getStaffHome);
