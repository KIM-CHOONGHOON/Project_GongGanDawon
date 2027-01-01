// W_Dawon_MBR_INV_REG_520000 (초대 현황) — 이 화면의 API 호출만 둡니다.
// 거래별 MD: docs/Web/Dawon/W_Dawon_MBR_INV_REG_520000 (초대 현황).md §3
import { http } from './http.js';

const BASE = '/api/web/admin/dawon/mbr/inv/reg/520000';
/** 3.1 통계 */
export const getStats = (query, options = {}) => http.get(`${BASE}/stats`, { ...options, query });
/** 3.2 초대 목록 */
export const getInvites = (query, options = {}) => http.get(BASE, { ...options, query });
/** 3.3 한 회원의 유효한 초대 모두 취소 — { inviterUserId, reasonCn } */
export const cancelInvites = (body) => http.put(`${BASE}/cancel`, body);
