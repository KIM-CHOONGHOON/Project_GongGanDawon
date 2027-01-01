// W_Dawon_TSK_TEM_REG_530000 (전체 팀 관리) — 이 화면의 API 호출만 둡니다.
// 거래별 MD: docs/Web/Dawon/W_Dawon_TSK_TEM_REG_530000 (전체 팀 관리).md §3
import { http } from './http.js';

const BASE = '/api/web/admin/dawon/tsk/tem/reg/530000';
/** 3.1 팀 목록 */
export const getTeams = (query, options = {}) => http.get(BASE, { ...options, query });
/** 3.2 팀원 */
export const getMembers = (teamId, options = {}) => http.get(`${BASE}/members`, { ...options, query: { teamId } });
/** 3.3 팀 정리 — { teamId, reasonCn } */
export const removeTeam = (body) => http.put(`${BASE}/delete`, body);
