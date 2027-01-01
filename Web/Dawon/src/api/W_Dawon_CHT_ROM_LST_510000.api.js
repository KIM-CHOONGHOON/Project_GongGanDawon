// W_Dawon_CHT_ROM_LST_510000 (전체 대화방 목록) — 이 화면의 API 호출만 둡니다.
// 거래별 MD: docs/Web/Dawon/W_Dawon_CHT_ROM_LST_510000 (전체 대화방 목록).md §3
import { http } from './http.js';

const BASE = '/api/web/admin/dawon/cht/rom/lst/510000';
/** 3.1 대화방 목록 */
export const getRooms = (query, options = {}) => http.get(BASE, { ...options, query });
/** 3.2 참여자 */
export const getMembers = (roomId, options = {}) => http.get(`${BASE}/members`, { ...options, query: { roomId } });
