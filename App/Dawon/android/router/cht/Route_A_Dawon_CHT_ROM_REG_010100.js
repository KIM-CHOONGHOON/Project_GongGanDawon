// Route_A_Dawon_CHT_ROM_REG_010100 — 1대1 및 N대N 대화방 개설 (안드로이드, 2027-01-01 D-72)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_CHT_ROM_REG_010100 (1대1 및 N대N 대화방 개설).md §3
// 주소 연결과 로그인·권한·요청 한도만 둡니다. 입력 확인은 restAPI, 업무 처리는 service.
import { requireAuth, requirePgmAuth, Router } from '../../backend/kit.js';
import * as api from '../../restAPI/cht/RestApi_A_Dawon_CHT_ROM_REG_010100.js';

export const basePath = '/api/android/dawon/cht/rom/reg/010100';
export const router = Router();
router.use(requireAuth, requirePgmAuth('A_Dawon_CHT_ROM_REG_010100'));
router.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });

/** 대화 상대 후보 (내 친구) */
router.get('/candidates', api.getCandidates);
/** 직원 회원 검색 (검색어는 요청 본문으로만, URL 금지) */
router.post('/users/search', api.searchUsers);
/** 대화방 개설 */
router.post('/', api.create);
