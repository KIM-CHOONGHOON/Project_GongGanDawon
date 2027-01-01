// W_Dawon_CHT_ROM_DTL_520000 (대화방 운영 관리) — 이 화면의 API 호출만 둡니다.
// 거래별 MD: docs/Web/Dawon/W_Dawon_CHT_ROM_DTL_520000 (대화방 운영 관리).md §3
import { http } from './http.js';

const BASE = '/api/web/admin/dawon/cht/rom/dtl/520000';
/** 3.1 운영 정보 */
export const getRoom = (roomId, options = {}) => http.get(BASE, { ...options, query: { roomId } });
/** 3.2 대화방 종료 — { roomId, reasonCn, noticeInRoomYn } */
export const closeRoom = (body) => http.put(`${BASE}/close`, body);
/** 3.3 참여자 강제 퇴장 — { roomId, userIds, reasonCn, noticeInRoomYn } */
export const removeMembers = (body) => http.put(`${BASE}/member-leave`, body);
