// W_Dawon_MBR_INV_LST_520100 (소속 수락 현황) — 이 화면의 API 호출만 둡니다.
// 거래별 MD: docs/Web/Dawon/W_Dawon_MBR_INV_LST_520100 (소속 수락 현황).md §3
import { http } from './http.js';

const BASE = '/api/web/admin/dawon/mbr/inv/lst/520100';
/** 3.1 통계 */
export const getStats = (query, options = {}) => http.get(`${BASE}/stats`, { ...options, query });
/** 3.2 수락 대기 목록 */
export const getWaits = (query, options = {}) => http.get(BASE, { ...options, query });
/** 3.3 오래 기다린 요청 일괄 취소 — { overDays, reasonCn } */
export const cancelOld = (body) => http.put(`${BASE}/cancel`, body);
