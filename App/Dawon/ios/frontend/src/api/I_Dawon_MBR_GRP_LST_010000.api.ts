// I_Dawon_MBR_GRP_LST_010000 (회원 그룹 목록) — 이 화면의 API
import { http } from './http';

const BASE = '/mbr/grp/lst/010000';
export type RoleCd = 'OWNER' | 'ADMIN' | 'MEMBER';
export type Group = { grpId: string; grpNm: string; grpTypeCd: string; grpTypeNm: string; grpDesc: string | null; myRoleCd: RoleCd; myRoleNm: string; mbrCnt: number; pendingCnt: number };
export type Member = { userId: string; dispNm: string; mbrAliasNm: string | null; grpRoleCd: RoleCd; grpRoleNm: string; joinStsCd: string; relationCd: string };

export const fetchGroups = () => http.get<{ groups: Group[] }>(BASE);
export const fetchMembers = (grpId: string) => http.get<{ myRoleCd: RoleCd; members: Member[] }>(`${BASE}/members`, { grpId });
export const leaveGroup = (grpId: string) => http.put<object>(`${BASE}/leave`, { grpId });
export const removeMember = (grpId: string, userId: string) => http.put<object>(`${BASE}/member/remove`, { grpId, userId });
export const changeRole = (grpId: string, userId: string, grpRoleCd: RoleCd) => http.put<object>(`${BASE}/role`, { grpId, userId, grpRoleCd });
export const deleteGroup = (grpId: string) => http.put<object>(`${BASE}/delete`, { grpId });
