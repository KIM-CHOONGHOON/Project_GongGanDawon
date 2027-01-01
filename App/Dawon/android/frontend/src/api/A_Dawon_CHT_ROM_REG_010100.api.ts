// A_Dawon_CHT_ROM_REG_010100 (1대1 및 N대N 대화방 개설) — 이 화면의 API. 검색어는 본문으로만 보냅니다.
import { http } from './http';

const BASE = '/cht/rom/reg/010100';
export type Candidates = { staffYn: 'Y' | 'N'; friends: { userId: string; dispNm: string; favoriteYn: 'Y' | 'N' }[] };
export type FoundUser = { userId: string; userNm: string; nickNm: string | null; userTypeCd: string; emailMasked: string | null };

export const fetchCandidates = () => http.get<Candidates>(`${BASE}/candidates`);
export const searchUsers = (keyword: string) => http.post<{ users: FoundUser[] }>(`${BASE}/users/search`, { keyword });
export const createRoom = (b: { userIds?: string[]; grpId?: string; roomNm?: string | null }) => http.post<{ roomId: string; roomTypeCd: string; isExisting: boolean }>(BASE, b);
