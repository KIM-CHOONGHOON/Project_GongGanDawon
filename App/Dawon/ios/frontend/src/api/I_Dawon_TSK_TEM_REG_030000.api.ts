// I_Dawon_TSK_TEM_REG_030000 (대화방 팀 등록) — 이 화면의 API
import { http } from './http';

const BASE = '/tsk/tem/reg/030000';
export type TeamRole = 'LEADER' | 'MEMBER';
export type Team = { teamId: string; teamNm: string; teamDesc: string | null; members: { userId: string; dispNm: string; teamRoleCd: TeamRole }[] };
export type TeamList = { canEditYn: 'Y' | 'N'; teams: Team[]; roomMembers: { userId: string; dispNm: string }[] };
export type TeamInput = { teamNm: string; teamDesc: string | null; members: { userId: string; teamRoleCd: TeamRole }[] };

export const fetchTeams = (roomId: string) => http.get<TeamList>(BASE, { roomId });
export const createTeam = (roomId: string, b: TeamInput) => http.post<object>(BASE, { roomId, ...b });
export const updateTeam = (roomId: string, teamId: string, b: TeamInput) => http.put<object>(BASE, { roomId, teamId, ...b });
export const deleteTeam = (roomId: string, teamId: string) => http.put<object>(`${BASE}/delete`, { roomId, teamId });
