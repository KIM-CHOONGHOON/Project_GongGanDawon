// W_Dawon_TSK_TEM_REG_030000 (대화방 팀 등록) — 이 화면의 API 호출만 둡니다.
// 거래별 MD: docs/Web/Dawon/W_Dawon_TSK_TEM_REG_030000 (대화방 팀 등록).md §3
import { http } from './http.js';

const BASE = '/api/web/dawon/tsk/tem/reg/030000';

/** 3.1 팀 목록 — { canEditYn, teams[], roomMembers[] } */
export const getTeams = (roomId, options = {}) => http.get(BASE, { ...options, query: { roomId } });
/** 3.2 등록 · 3.3 수정(teamId 가 있으면) */
export const saveTeam = (body) => (body.teamId ? http.put(BASE, body) : http.post(BASE, body));
/** 3.4 삭제 */
export const deleteTeam = (roomId, teamId) => http.put(`${BASE}/delete`, { roomId, teamId });
