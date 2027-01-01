// Route_A_Dawon_MBR_PRF_DEL_040100 — 회원 탈퇴 (안드로이드, 2027-01-01 D-72)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_MBR_PRF_DEL_040100 (회원 탈퇴).md §3
// 주소 연결과 로그인·권한·요청 한도만 둡니다. 입력 확인은 restAPI, 업무 처리는 service.
import { requireAuth, requirePgmAuth, Router } from '../../backend/kit.js';
import * as api from '../../restAPI/mbr/RestApi_A_Dawon_MBR_PRF_DEL_040100.js';

export const basePath = '/api/android/dawon/mbr/prf/del/040100';
export const router = Router();
router.use(requireAuth, requirePgmAuth('A_Dawon_MBR_PRF_DEL_040100'));
router.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });

/** 3.1 탈퇴 전 확인 (막히는 조건, 정리될 대화방·친구 수, 탈퇴 이유 목록) */
router.get('/', api.getInfo);
/** 3.2 탈퇴 (되돌릴 수 없음) */
router.post('/', api.withdraw);
