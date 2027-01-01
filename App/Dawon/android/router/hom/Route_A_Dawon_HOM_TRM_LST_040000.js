// Route_A_Dawon_HOM_TRM_LST_040000 — 약관 조회 (안드로이드, 2027-01-01 D-72)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_HOM_TRM_LST_040000 (약관 조회).md §3
// 주소 연결과 로그인 확인·요청 한도만 둡니다. 입력 확인은 restAPI, 업무 처리는 service.
// 공개 API: 로그인하지 않아도 볼 수 있습니다.
import { rateLimit, Router } from '../../backend/kit.js';
import * as api from '../../restAPI/hom/RestApi_A_Dawon_HOM_TRM_LST_040000.js';

export const basePath = '/api/android/dawon/hom/trm/lst/040000';
export const router = Router();

router.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });
router.use(rateLimit({ name: 'HOM_TERMS', limit: 120, windowMs: 60 * 1000 }));

/** 3.1 약관 종류와 버전 · 3.2 본문 · 3.3 워드 원본 */
router.get('/', api.getList);
router.get('/view', api.getView);
router.get('/file', api.getFile);
