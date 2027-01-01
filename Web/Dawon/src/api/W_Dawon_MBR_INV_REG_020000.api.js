// W_Dawon_MBR_INV_REG_020000 (회원 초대) — 이 화면의 API 호출만 둡니다.
// 거래별 MD: docs/Web/Dawon/W_Dawon_MBR_INV_REG_020000 (회원 초대).md §3
import { http } from './http.js';

const BASE = '/api/web/dawon/mbr/inv/reg/020000';

/** 3.1 초대 코드 만들기 — inviteTypeCd: FRIEND | GROUP(refId = 그룹) */
export const createInvite = (body) => http.post(BASE, body);
/** 3.2 내 초대 목록 */
export const getMyInvites = (options = {}) => http.get(BASE, options);
/** 3.3 초대 취소 */
export const cancelInvite = (inviteId) => http.put(`${BASE}/cancel`, { inviteId });
