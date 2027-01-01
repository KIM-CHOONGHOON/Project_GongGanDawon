// W_Dawon_MBR_GRP_LST_010000 (회원 그룹 목록) — 이 화면의 API 호출만 둡니다.
// 거래별 MD: docs/Web/Dawon/W_Dawon_MBR_GRP_LST_010000 (회원 그룹 목록).md §3
import { http } from './http.js';

const BASE = '/api/web/dawon/mbr/grp/lst/010000';

/** 3.1 내 그룹 */
export const getGroups = (options = {}) => http.get(BASE, options);
/** 3.2 그룹 회원 */
export const getMembers = (grpId, options = {}) => http.get(`${BASE}/members`, { ...options, query: { grpId } });
/** 3.3 나가기 */
export const leaveGroup = (grpId) => http.put(`${BASE}/leave`, { grpId });
/** 3.4 회원 제외·가입 요청 취소 */
export const removeMember = (grpId, userId) => http.put(`${BASE}/member/remove`, { grpId, userId });
/** 3.5 역할 변경 (OWNER 면 그룹장 넘기기) */
export const changeRole = (grpId, userId, grpRoleCd) => http.put(`${BASE}/role`, { grpId, userId, grpRoleCd });
/** 3.6 그룹 삭제 */
export const deleteGroup = (grpId) => http.put(`${BASE}/delete`, { grpId });
