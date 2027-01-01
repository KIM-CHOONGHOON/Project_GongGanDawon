// I_Dawon_MBR_FRD_REG_030100 (친구 찾기·요청) — 이 화면의 API. 번호·이메일은 본문으로만 보냅니다.
import { http } from './http';

const BASE = '/mbr/frd/reg/030100';
export type SearchTypeCd = 'PHONE' | 'EMAIL' | 'CODE';
export type Found = { dispNm: string; relationCd: string; findToken: string };
export type Target = { findToken: string } | { roomId: string; targetUserId: string } | { grpId: string; targetUserId: string };

export const searchUser = (searchTypeCd: SearchTypeCd, searchValue: string) => http.post<{ user: Found }>(`${BASE}/search`, { searchTypeCd, searchValue });
export const requestFriend = (who: Target, reqMsg: string | null) => http.post<{ friendStsCd: 'REQUESTED' | 'ACCEPTED' }>(BASE, { ...who, reqMsg });
export const fetchMe = () => http.get<{ friendCd: string; phoneSearchYn: 'Y' | 'N' }>(`${BASE}/me`);
export const saveMe = (phoneSearchYn: 'Y' | 'N') => http.put<object>(`${BASE}/me`, { phoneSearchYn });
