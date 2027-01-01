// A_Dawon_MBR_FRD_LST_030000 (친구 목록) — 이 화면의 API
import { http } from './http';

const BASE = '/mbr/frd/lst/030000';
export type TabCd = 'FRIEND' | 'RECEIVED' | 'SENT' | 'BLOCKED';
export type Friend = { friendUserId: string; dispNm: string; nickNm: string | null; friendNickNm: string | null; friendSrcNm: string; reqMsg: string | null; reqDt: string | null; acceptDt: string | null; favoriteYn: 'Y' | 'N'; hideYn: 'Y' | 'N' };
export type Code = { dtlCd: string; dtlNm: string };
export type FriendList = { tabCd: TabCd; receivedCnt: number; groupCnt: number; reasons: Code[]; list: Friend[] };
export type ActionCd = 'ACCEPT' | 'REJECT' | 'CANCEL' | 'DELETE' | 'BLOCK' | 'UNBLOCK';

export const fetchFriends = (tabCd: TabCd) => http.get<FriendList>(BASE, { tabCd });
export const fetchCount = () => http.get<{ receivedCnt: number; groupCnt: number }>(`${BASE}/count`);
export const changeFriend = (friendUserId: string, actionCd: ActionCd) => http.put<object>(BASE, { friendUserId, actionCd });
export const saveSetting = (b: { friendUserId: string; friendNickNm: string | null; favoriteYn: 'Y' | 'N'; hideYn: 'Y' | 'N' }) => http.put<object>(`${BASE}/setting`, b);
export const reportFriend = (b: { friendUserId: string; reportReasonCd: string; reportCn: string | null }) => http.post<object>(`${BASE}/report`, b);
