// W_Dawon_TSK_CAL_LST_540000 (전체 팀 일정 현황) — 이 화면의 API 호출만 둡니다.
// 거래별 MD: docs/Web/Dawon/W_Dawon_TSK_CAL_LST_540000 (전체 팀 일정 현황).md §3
import { http } from './http.js';

const BASE = '/api/web/admin/dawon/tsk/cal/lst/540000';
/** 3.1 팀별 집계 */
export const getTeams = (query, options = {}) => http.get(BASE, { ...options, query });
/** 3.2 한 팀의 일정 */
export const getTasks = (query, options = {}) => http.get(`${BASE}/tasks`, { ...options, query });
