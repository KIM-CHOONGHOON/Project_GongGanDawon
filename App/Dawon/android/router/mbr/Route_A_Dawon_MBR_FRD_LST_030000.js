// Route_A_Dawon_MBR_FRD_LST_030000 — 친구 목록 (안드로이드, 2027-01-01 D-72)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_MBR_FRD_LST_030000 (친구 목록).md §3
// 주소 연결과 로그인·권한·요청 한도만 둡니다. 입력 확인은 restAPI, 업무 처리는 service.
import { requireAuth, requirePgmAuth, Router } from '../../backend/kit.js';
import * as api from '../../restAPI/mbr/RestApi_A_Dawon_MBR_FRD_LST_030000.js';

export const basePath = '/api/android/dawon/mbr/frd/lst/030000';
export const router = Router();
router.use(requireAuth, requirePgmAuth('A_Dawon_MBR_FRD_LST_030000'));
router.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });

/** 3.1 친구·받은 요청·보낸 요청·차단 */
router.get('/', api.getList);
/** 3.2 받은 요청 건수 (메뉴 배지) */
router.get('/count', api.getCount);
/** 3.3 관계 변경 */
router.put('/', api.change);
/** 3.4 별명·즐겨찾기·숨김 */
router.put('/setting', api.saveSetting);
/** 3.5 신고 */
router.post('/report', api.report);
