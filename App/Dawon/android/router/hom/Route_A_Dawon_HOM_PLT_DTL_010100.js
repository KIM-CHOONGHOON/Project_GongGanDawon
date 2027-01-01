// Route_A_Dawon_HOM_PLT_DTL_010100 — 플랫폼 상세 (안드로이드, 2027-01-02 D-72)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_HOM_PLT_DTL_010100 (플랫폼 상세).md §3
// 주소 연결과 요청 한도만 둡니다. 입력 확인은 restAPI, 업무 처리는 service.
// 공개 API: 로그인하지 않아도 볼 수 있습니다.
import { rateLimit, Router } from '../../backend/kit.js';
import * as api from '../../restAPI/hom/RestApi_A_Dawon_HOM_PLT_DTL_010100.js';

export const basePath = '/api/android/dawon/hom/plt/dtl/010100';
export const router = Router();

router.use(rateLimit({ name: 'HOM_PLATFORM', limit: 120, windowMs: 60 * 1000 }));

/** 3.1 플랫폼 상세 (5분 캐시) */
router.get('/', api.getPlatform);
