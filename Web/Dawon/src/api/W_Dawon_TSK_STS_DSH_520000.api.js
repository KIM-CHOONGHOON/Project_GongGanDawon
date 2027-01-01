// W_Dawon_TSK_STS_DSH_520000 (전체 업무 현황 대시보드) — 이 화면의 API 호출만 둡니다.
// 거래별 MD: docs/Web/Dawon/W_Dawon_TSK_STS_DSH_520000 (전체 업무 현황 대시보드).md §3
import { http } from './http.js';

const BASE = '/api/web/admin/dawon/tsk/sts/dsh/520000';
/** 3.1 집계 */
export const getStats = (query, options = {}) => http.get(BASE, { ...options, query });
/** 3.2 지연·미완료 목록 */
export const getAlerts = (query, options = {}) => http.get(`${BASE}/alerts`, { ...options, query });
