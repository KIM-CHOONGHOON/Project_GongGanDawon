// W_Dawon_CHT_ROM_REG_510100 (그룹 공지 대화방 일괄 개설) — 이 화면의 API 호출만 둡니다.
// 거래별 MD: docs/Web/Dawon/W_Dawon_CHT_ROM_REG_510100 (그룹 공지 대화방 일괄 개설).md §3
import { http } from './http.js';

const BASE = '/api/web/admin/dawon/cht/rom/reg/510100';
/** 3.1 그룹 목록 */
export const getGroups = (query, options = {}) => http.get(`${BASE}/groups`, { ...options, query });
/** 3.2 일괄 개설 — { grpIds, roomNmPrefix, firstMsgCn, includeAdminYn } */
export const openRooms = (body) => http.post(BASE, body);
