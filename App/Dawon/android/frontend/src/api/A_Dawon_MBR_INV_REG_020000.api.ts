// A_Dawon_MBR_INV_REG_020000 (회원 초대) — 이 화면의 API
import { http } from './http';

const BASE = '/mbr/inv/reg/020000';
export type Invite = { inviteId: string; inviteCd: string | null; inviteTypeCd: string; inviteTypeNm: string; inviteStsCd: string; inviteStsNm: string; refNm: string | null; joinDispNm: string | null; joinDt: string | null; regDt: string; expireDt: string };
export type InviteList = { groups: { grpId: string; grpNm: string }[]; leftCnt: number; list: Invite[] };

export const fetchInvites = () => http.get<InviteList>(BASE);
export const createInvite = (inviteTypeCd: 'FRIEND' | 'GROUP', refId?: string) => http.post<{ inviteId: string; inviteCd: string; shareText: string }>(BASE, { inviteTypeCd, refId });
export const cancelInvite = (inviteId: string) => http.put<object>(`${BASE}/cancel`, { inviteId });
