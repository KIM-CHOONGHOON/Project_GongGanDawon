// Route_A_Dawon_MBR_GRP_REG_010100 — 회원 및 그룹 등록 (안드로이드, 2027-01-01 D-72)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_MBR_GRP_REG_010100 (회원 및 그룹 등록).md §3
// 주소 연결과 로그인·권한·요청 한도만 둡니다. 입력 확인은 restAPI, 업무 처리는 service.
import { rateLimit, requireAuth, requirePgmAuth, Router } from '../../backend/kit.js';
import * as api from '../../restAPI/mbr/RestApi_A_Dawon_MBR_GRP_REG_010100.js';

export const basePath = '/api/android/dawon/mbr/grp/reg/010100';
export const router = Router();
router.use(requireAuth, requirePgmAuth('A_Dawon_MBR_GRP_REG_010100'));
router.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });

const writeLimit = rateLimit({ name: 'grp-write', limit: 20, windowMs: 60 * 1000, by: 'user' });

/** 3.1 등록 화면 정보 (grpId 가 있으면 기존 그룹) */
router.get('/', api.getForm);
/** 3.2 친구가 아닌 회원 찾기 (회원별 분당 20회·하루 200회) */
router.post('/search', rateLimit({ name: 'grp-search-min', limit: 20, windowMs: 60 * 1000, by: 'user' }), rateLimit({ name: 'grp-search-day', limit: 200, windowMs: 24 * 60 * 60 * 1000, by: 'user' }), api.search);
/** 3.3 그룹 만들기 (회원 0~100명) */
router.post('/', writeLimit, api.create);
/** 3.4 기존 그룹에 회원 추가 */
router.post('/members', writeLimit, api.add);
/** 3.5 그룹 이름·유형·설명 수정 */
router.put('/', api.update);
