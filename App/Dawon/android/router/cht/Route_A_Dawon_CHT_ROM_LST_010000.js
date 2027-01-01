// Route_A_Dawon_CHT_ROM_LST_010000 — 대화방 목록 (안드로이드, 2027-01-01 D-72)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_CHT_ROM_LST_010000 (대화방 목록).md §3
// 주소 연결과 로그인·권한·요청 한도만 둡니다. 입력 확인은 restAPI, 업무 처리는 service.
import { requireAuth, requirePgmAuth, Router } from '../../backend/kit.js';
import * as api from '../../restAPI/cht/RestApi_A_Dawon_CHT_ROM_LST_010000.js';

export const basePath = '/api/android/dawon/cht/rom/lst/010000';
export const router = Router();
router.use(requireAuth, requirePgmAuth('A_Dawon_CHT_ROM_LST_010000'));
router.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });

/** 내 대화방 목록 */
router.get('/', api.getList);
