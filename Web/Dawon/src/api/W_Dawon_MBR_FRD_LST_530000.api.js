// W_Dawon_MBR_FRD_LST_530000 (친구 요청·신고 현황) — 이 화면의 API 호출만 둡니다.
// 거래별 MD: docs/Web/Dawon/W_Dawon_MBR_FRD_LST_530000 (친구 요청·신고 현황).md §3
import { http } from './http.js';

const BASE = '/api/web/admin/dawon/mbr/frd/lst/530000';
/** 3.1 친구 요청 통계 */
export const getStats = (query, options = {}) => http.get(`${BASE}/stats`, { ...options, query });
/** 3.2 신고 목록 */
export const getReports = (query, options = {}) => http.get(`${BASE}/reports`, { ...options, query });
/** 3.3 신고 처리 — { reportId, reportStsCd, reasonCn } */
export const processReport = (body) => http.put(`${BASE}/report`, body);
