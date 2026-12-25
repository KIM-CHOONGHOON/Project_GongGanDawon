// W_Dawon_CHT_ROM_LST_010000 (대화방 목록) — 이 화면의 API 호출만 둡니다.
// 거래별 MD: docs/Web/Dawon/W_Dawon_CHT_ROM_LST_010000 (대화방 목록).md §3
import { http } from './http.js';

const BASE = '/api/web/dawon/cht/rom/lst/010000';

/** 내 대화방 목록 — tabCd: ALL|WORK|PERSONAL|STAFF → { rooms[], tabUnread, totalUnreadMsgCnt } */
export function getRooms({ tabCd = 'ALL', keyword } = {}, options = {}) {
  return http.get(BASE, { ...options, query: { tabCd, keyword: keyword || undefined } });
}
