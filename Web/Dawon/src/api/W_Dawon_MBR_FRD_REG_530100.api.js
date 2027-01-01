// W_Dawon_MBR_FRD_REG_530100 (친구 요청 제한 관리) — 이 화면의 API 호출만 둡니다.
// 거래별 MD: docs/Web/Dawon/W_Dawon_MBR_FRD_REG_530100 (친구 요청 제한 관리).md §3
import { http } from './http.js';

const BASE = '/api/web/admin/dawon/mbr/frd/reg/530100';
/** 3.1 회원 검색 (이메일·휴대전화는 본문으로만) */
export const searchUsers = (body, options = {}) => http.post(`${BASE}/users/search`, body, options);
/** 3.2 제한 설정·해제 — { userId, limitDays(없으면 해제), reasonCn } */
export const setLimit = (body) => http.put(`${BASE}/limit`, body);
