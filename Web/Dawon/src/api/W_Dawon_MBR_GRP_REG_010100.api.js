// W_Dawon_MBR_GRP_REG_010100 (회원 및 그룹 등록) — 이 화면의 API 호출만 둡니다.
// 거래별 MD: docs/Web/Dawon/W_Dawon_MBR_GRP_REG_010100 (회원 및 그룹 등록).md §3
import { http } from './http.js';

const BASE = '/api/web/dawon/mbr/grp/reg/010100';

/** 3.1 등록 화면 정보 — 유형, 내 친구, (grpId 가 있으면) 그룹 정보 */
export const getGroupForm = (grpId, options = {}) => http.get(BASE, { ...options, query: { grpId: grpId || undefined } });
/** 3.2 친구가 아닌 회원 찾기 — 휴대전화 번호·이메일·친구 코드 */
export const searchMember = (keyword) => http.post(`${BASE}/search`, { keyword });
/** 3.3 그룹 만들기 */
export const createGroup = (body) => http.post(BASE, body);
/** 3.4 기존 그룹에 회원 추가 */
export const addMembers = (grpId, members) => http.post(`${BASE}/members`, { grpId, members });
/** 3.5 그룹 정보 수정 */
export const updateGroup = (body) => http.put(BASE, body);
