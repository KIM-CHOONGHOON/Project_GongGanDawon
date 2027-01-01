// W_Dawon_TSK_SHR_REG_510000 (관리자 업무 배정 등록) — 이 화면의 API 호출만 둡니다.
// 거래별 MD: docs/Web/Dawon/W_Dawon_TSK_SHR_REG_510000 (관리자 업무 배정 등록).md §3
import { http } from './http.js';

const BASE = '/api/web/admin/dawon/tsk/shr/reg/510000';
/** 3.1 대화방 검색 */
export const getRooms = (query, options = {}) => http.get(`${BASE}/rooms`, { ...options, query });
/** 3.2 담당자 후보와 팀 */
export const getMembers = (roomId, options = {}) => http.get(`${BASE}/members`, { ...options, query: { roomId } });
/** 3.3 배정 */
export const assignTask = (body) => http.post(BASE, body);
