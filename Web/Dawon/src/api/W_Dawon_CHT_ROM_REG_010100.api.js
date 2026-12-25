// W_Dawon_CHT_ROM_REG_010100 (1대1 및 N대N 대화방 개설) — 이 화면의 API 호출만 둡니다.
// 거래별 MD: docs/Web/Dawon/W_Dawon_CHT_ROM_REG_010100 (1대1 및 N대N 대화방 개설).md §3
import { http } from './http.js';

const BASE = '/api/web/dawon/cht/rom/reg/010100';

/** 대화 상대 후보(내 친구) — { staffYn, friends[] } */
export function getCandidates(options = {}) {
  return http.get(`${BASE}/candidates`, options);
}

/** 직원 회원 검색 — 검색어는 본문으로만 → { users[] } */
export function searchUsers(keyword) {
  return http.post(`${BASE}/users/search`, { keyword });
}

/** 대화방 개설 — { userIds[], roomNm, myRoomNickNm } → { roomId, roomTypeCd, isExisting } */
export function createRoom(body) {
  return http.post(BASE, body);
}
