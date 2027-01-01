// I_Dawon_MBR_GRP_REG_010100 (회원 및 그룹 등록) — 이 화면의 API
import { http } from './http';

const BASE = '/mbr/grp/reg/010100';
export type GrpInfo = { grpNm: string; grpTypeCd: string; grpDesc: string | null };
export type GrpForm = { types: { dtlCd: string; dtlNm: string }[]; friends: { userId: string; dispNm: string; inGroupYn: 'Y' | 'N' }[]; group: (GrpInfo & { grpId: string }) | null };
export type NewMember = { userId: string } | { findToken: string };

export const fetchForm = (grpId?: string) => http.get<GrpForm>(BASE, { grpId });
export const searchMember = (keyword: string) => http.post<{ user: { dispNm: string; findToken: string } }>(`${BASE}/search`, { keyword });
export const createGroup = (b: GrpInfo & { members: NewMember[] }) => http.post<{ grpId: string }>(BASE, b);
export const addMembers = (grpId: string, members: NewMember[]) => http.post<object>(`${BASE}/members`, { grpId, members });
export const updateGroup = (b: GrpInfo & { grpId: string }) => http.put<object>(BASE, b);
