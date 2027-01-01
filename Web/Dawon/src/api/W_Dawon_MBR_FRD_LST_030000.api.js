// W_Dawon_MBR_FRD_LST_030000 (친구 목록) — 이 화면의 API 호출만 둡니다.
// 거래별 MD: docs/Web/Dawon/W_Dawon_MBR_FRD_LST_030000 (친구 목록).md §3
import { http } from './http.js';

const BASE = '/api/web/dawon/mbr/frd/lst/030000';

/** 3.1 탭별 목록 — tabCd: FRIEND | RECEIVED | SENT | BLOCKED */
export const getFriends = (tabCd, options = {}) => http.get(BASE, { ...options, query: { tabCd } });
/** 3.3 관계 변경 — actionCd: ACCEPT | REJECT | CANCEL | DELETE | BLOCK | UNBLOCK */
export const changeFriend = (friendUserId, actionCd) => http.put(BASE, { friendUserId, actionCd });
/** 3.4 별명·즐겨찾기·숨김 */
export const saveFriendSetting = (body) => http.put(`${BASE}/setting`, body);
/** 3.5 신고 */
export const reportFriend = (body) => http.post(`${BASE}/report`, body);
