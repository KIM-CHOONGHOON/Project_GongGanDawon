// W_Dawon_AUT_LGN_DTL_520000 (로그인 이력 조회·잠금 해제) — 이 화면의 API 호출만 둡니다.
// 거래별 MD: docs/Web/Dawon/W_Dawon_AUT_LGN_DTL_520000 (로그인 이력 조회·잠금 해제).md §3
import { http } from './http.js';

const BASE = '/api/web/admin/dawon/aut/lgn/dtl/520000';

/** 3.1 회원 검색 — { keyword, email, mobileNo, lockYn, page, size } (본문으로만) */
export const searchUsers = (body, options = {}) => http.post(`${BASE}/users/search`, body, options);
/** 3.2 로그인 이력 */
export const getSessions = (userId, options = {}) => http.get(`${BASE}/sessions`, { ...options, query: { userId } });
/** 3.3 잠금 해제 */
export const unlockUser = (userId, reasonCn) => http.put(`${BASE}/unlock`, { userId, reasonCn });
