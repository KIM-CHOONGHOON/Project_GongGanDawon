// W_Dawon_MBR_GRP_LST_510000 (전체 그룹·회원 관리 목록) — 이 화면의 API 호출만 둡니다.
// 거래별 MD: docs/Web/Dawon/W_Dawon_MBR_GRP_LST_510000 (전체 그룹·회원 관리 목록).md §3
// 이메일·휴대전화는 요청 본문으로만 보냅니다(URL 금지).
import { http } from './http.js';

const BASE = '/api/web/admin/dawon/mbr/grp/lst/510000';
const clean = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== '' && v !== null && v !== undefined));

/** 3.1 전체 그룹 목록 — { page, size, totalCnt, groups[] } */
export function getGroups(params, options = {}) {
  return http.get(BASE, { ...options, query: clean(params) });
}

/** 3.2 그룹별 회원 — { grpId, members[] } */
export function getGroupMembers(grpId, includeDeleted, options = {}) {
  return http.get(`${BASE}/members`, { ...options, query: clean({ grpId, includeDeleted }) });
}

/** 3.3 전체 회원 목록 — { page, size, totalCnt, users[] } */
export function getUsers(params, options = {}) {
  return http.get(`${BASE}/users`, { ...options, query: clean(params) });
}

/** 3.4 연락처 완전 일치 검색 — { email } 또는 { mobileNo } → { totalCnt, users[] } */
export function searchUsers(body) {
  return http.post(`${BASE}/users/search`, body);
}
