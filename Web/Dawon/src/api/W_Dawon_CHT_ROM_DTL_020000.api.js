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

// ---------------------------------------------------------------------
// 2단계 배송 (2026-12-25, D-33·F-17)
// ---------------------------------------------------------------------

/** 배송 탭 초기 정보 — { company, usableYn, managerYn, myPartners[], partners[], stats, canLinkYn, linkableCompanies[] } */
export function getDlvInfo(roomId) {
  return http.get(`${BASE}/dlv/info`, { query: { roomId } });
}

/** 직원 상담방 배송업체 연결 (companyId null 이면 해제) */
export function putDlvCompany(roomId, companyId) {
  return http.put(`${BASE}/dlv/company`, { roomId, companyId });
}

/** 확정 전 확인 카드 — { cards[] } */
export function getDlvCards(roomId) {
  return http.get(`${BASE}/dlv/cards`, { query: { roomId } });
}

/** 이 방에서 등록한 요청 — { dlvDt, requests[] } */
export function getDlvList(roomId, dlvDt) {
  return http.get(BASE + '/dlv', { query: { roomId, dlvDt } });
}

/** 확인 카드 확정·직접 등록·반품 — body: { roomId, parseLogId?, orgDlvReqId?, learnYn, final } */
export function postDlv(body) {
  return http.post(`${BASE}/dlv`, body);
}

/** 확인 카드 무시 */
export function putDlvReject(roomId, parseLogId) {
  return http.put(`${BASE}/dlv/reject`, { roomId, parseLogId });
}

/** 요청 상세 (취소 전 확인, D-34) */
export function getDlvDetail(roomId, dlvReqId) {
  return http.get(`${BASE}/dlv/detail`, { query: { roomId, dlvReqId } });
}

/** 취소 대상 조회 (날짜 없으면 당일, 오늘~3개월 전) */
export function getCancelSearch(params) {
  return http.get(`${BASE}/dlv/cancel-search`, { query: params });
}

/** 요청 취소 — body: { roomId, dlvReqId, versionNo, cancelReason, recoverMemo?, parseLogId? } */
export function putDlvCancel(body) {
  return http.put(`${BASE}/dlv/cancel`, body);
}

/** 요약어(키워드) 목록·추가·사용 중지 */
export function getKeywords(roomId) {
  return http.get(`${BASE}/dlv/keywords`, { query: { roomId } });
}
export function postKeyword(body) {
  return http.post(`${BASE}/dlv/keywords`, body);
}
export function putKeywordDelete(roomId, keywordId) {
  return http.put(`${BASE}/dlv/keywords/delete`, { roomId, keywordId });
}

/** 거래처 별칭 목록·추가·삭제 */
export function getAliases(roomId) {
  return http.get(`${BASE}/dlv/aliases`, { query: { roomId } });
}
export function postAlias(body) {
  return http.post(`${BASE}/dlv/aliases`, body);
}
export function putAliasDelete(roomId, aliasId) {
  return http.put(`${BASE}/dlv/aliases/delete`, { roomId, aliasId });
}
