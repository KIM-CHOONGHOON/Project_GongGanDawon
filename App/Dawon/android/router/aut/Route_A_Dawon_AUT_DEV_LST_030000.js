// Route_A_Dawon_AUT_DEV_LST_030000 — 로그인 기기 관리 (안드로이드, 2027-01-01 D-72)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_AUT_DEV_LST_030000 (로그인 기기 관리).md §3
// 주소 연결과 로그인 확인·요청 한도만 둡니다. 입력 확인은 restAPI, 업무 처리는 service.
// 본인 계정 보호 기능이라 requireAuth 만 적용하고 화면 권한으로 막지 않습니다.
import { requireAuth, Router } from '../../backend/kit.js';
import * as api from '../../restAPI/aut/RestApi_A_Dawon_AUT_DEV_LST_030000.js';

export const basePath = '/api/android/dawon/aut/dev/lst/030000';
export const router = Router();

router.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });
router.use(requireAuth);

/** 3.1 로그인 기기·비밀번호 이력 · 3.2 다른 기기 로그아웃 */
router.get('/', api.getDevices);
router.put('/logout', api.logoutDevices);
