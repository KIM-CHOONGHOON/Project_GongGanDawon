// W_Dawon_MBR_PRF_DEL_540100 (탈퇴 현황·대신 처리) — 이 화면의 API 호출만 둡니다. (2027-01-01, D-70)
// 거래별 MD: docs/Web/Dawon/W_Dawon_MBR_PRF_DEL_540100 (탈퇴 현황·대신 처리).md §3
import { http } from './http.js';

const BASE = '/api/web/admin/dawon/mbr/prf/del/540100';
/** 3.1 현황 */
export const getStats = (query, options = {}) => http.get(`${BASE}/stats`, { query, ...options });
/** 3.2 탈퇴 기록 */
export const getList = (query, options = {}) => http.get(BASE, { query, ...options });
/** 3.3 회원 찾기 (이메일·휴대전화는 본문으로만) */
export const searchUsers = (body, options = {}) => http.post(`${BASE}/users/search`, body, options);
/** 3.4 탈퇴 전 확인 */
export const check = (userId, options = {}) => http.get(`${BASE}/check`, { query: { userId }, ...options });
/** 3.5 대신 처리 — { userId, password, confirmYn: 'Y', reasonCn } */
export const withdraw = (body) => http.put(BASE, body);
