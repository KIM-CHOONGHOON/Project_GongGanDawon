// Route_A_Dawon_MBR_GRP_LST_010000 — 회원 그룹 목록 (안드로이드, 2027-01-01 D-72)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_MBR_GRP_LST_010000 (회원 그룹 목록).md §3
// 주소 연결과 로그인·권한·요청 한도만 둡니다. 입력 확인은 restAPI, 업무 처리는 service.
import { requireAuth, requirePgmAuth, Router } from '../../backend/kit.js';
import * as api from '../../restAPI/mbr/RestApi_A_Dawon_MBR_GRP_LST_010000.js';

export const basePath = '/api/android/dawon/mbr/grp/lst/010000';
export const router = Router();
router.use(requireAuth, requirePgmAuth('A_Dawon_MBR_GRP_LST_010000'));
router.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });

/** 3.1 내 그룹 */
router.get('/', api.getGroups);
/** 3.2 그룹 회원 */
router.get('/members', api.getMembers);
/** 3.3 그룹 나가기 */
router.put('/leave', api.leave);
/** 3.4 회원 제외·가입 요청 취소 */
router.put('/member/remove', api.removeMember);
/** 3.5 역할 변경 (그룹장 넘기기 포함) */
router.put('/role', api.changeRole);
/** 3.6 그룹 삭제 */
router.put('/delete', api.removeGroup);
