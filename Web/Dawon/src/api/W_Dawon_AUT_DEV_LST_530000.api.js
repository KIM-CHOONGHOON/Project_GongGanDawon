// W_Dawon_AUT_DEV_LST_530000 (회원 기기 조회·강제 로그아웃) — 이 화면의 API 호출만 둡니다.
// 거래별 MD: docs/Web/Dawon/W_Dawon_AUT_DEV_LST_530000 (회원 기기 조회·강제 로그아웃).md §3
import { http } from './http.js';

const BASE = '/api/web/admin/dawon/aut/dev/lst/530000';

/** 3.1 회원 검색 — { keyword, email, mobileNo, page, size } (본문으로만) */
export const searchUsers = (body, options = {}) => http.post(`${BASE}/users/search`, body, options);
/** 3.2 회원 기기 목록 */
export const getSessions = (userId, options = {}) => http.get(`${BASE}/sessions`, { ...options, query: { userId } });
/** 3.3 강제 로그아웃 — { userId, sessionIds, reasonCn } */
export const logoutDevices = (body) => http.put(`${BASE}/logout`, body);
