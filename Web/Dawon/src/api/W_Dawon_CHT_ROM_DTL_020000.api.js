// W_Dawon_CHT_ROM_DTL_020000 (실시간 대화방 메인) — 이 화면의 API 호출만 둡니다.
// 거래별 MD: docs/Web/Dawon/W_Dawon_CHT_ROM_DTL_020000 (실시간 대화방 메인).md §3
// 메시지 보내기·읽음은 소켓(message:send·message:read)이 기본이고, 읽음은 소켓이 끊겼을 때 REST 로 보냅니다.
import { http } from './http.js';

const BASE = '/api/web/dawon/cht/rom/dtl/020000';

/** 초기 정보 — { room, me, members[], summary, messages[], hasMore, myLastReadMsgId } */
export function getRoom(roomId, options = {}) {
  return http.get(BASE, { ...options, query: { roomId } });
}

/** 이전 메시지(beforeMsgId) 또는 이후 메시지(afterMsgId) — { messages[], hasMore } */
export function getMessages(roomId, { beforeMsgId, afterMsgId } = {}, options = {}) {
  return http.get(`${BASE}/messages`, { ...options, query: { roomId, beforeMsgId, afterMsgId } });
}

/** 할 일 탭 — { tasks[] } (2027-01-01, D-63) */
export function getTasks({ roomId, myYn, taskStsCd }, options = {}) {
  return http.get(`${BASE}/tasks`, { ...options, query: { roomId, myYn, taskStsCd } });
}

/** 읽음 위치 (소켓이 끊겼을 때) */
export function putRead(roomId, lastReadMsgId) {
  return http.put(`${BASE}/read`, { roomId, lastReadMsgId });
}

/** 내 대화명 — roomNickNm(이 방, 빈 값이면 지움), nickNm(기본, undefined 면 바꾸지 않음) */
export function putNick(body) {
  return http.put(`${BASE}/nick`, body);
}

/** 방 이름 변경 (방장, D-34) */
export function putRoomName(roomId, roomNm) {
  return http.put(`${BASE}/room-name`, { roomId, roomNm });
}

/** 대화방 나가기 */
export function putLeave(roomId) {
  return http.put(`${BASE}/leave`, { roomId });
}
