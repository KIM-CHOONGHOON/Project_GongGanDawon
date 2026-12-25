// W_Dawon_MBR_GRP_REG_510100 (회원·그룹 대리 및 일괄 등록) — 이 화면의 API 호출만 둡니다.
// 거래별 MD: docs/Web/Dawon/W_Dawon_MBR_GRP_REG_510100 (회원·그룹 대리 및 일괄 등록).md §3
// 2026-12-25 구현: 회원 탭(검색·구분·권한·상태). 이메일·휴대전화는 요청 본문으로만 보냅니다.
import { http } from './http.js';

const BASE = '/api/web/admin/dawon/mbr/grp/reg/510100';

/** 3.9 회원 검색 — { keyword, email, mobile, userTypeCd, userRoleCd, userStsCd, page, size } */
export function searchUsers(body, options = {}) {
  return http.post(`${BASE}/users/search`, body, options);
}

/** 3.8 회원 구분 변경 (직원 등록·해제) — { userId, userTypeCd, reasonCn } → { userTypeCd, adminWithoutStaffYn } */
export function changeUserType(body) {
  return http.put(`${BASE}/user-type`, body);
}

/** 3.4 회원 권한 변경 (관리자 지정·해제) — { userIds[], userRoleCd, reasonCn } → { updatedCnt, skippedCnt, nonStaffAdminCnt } */
export function changeUserRole(body) {
  return http.put(`${BASE}/user-role`, body);
}

/** 3.3 회원 상태 변경 — { userIds[], userStsCd, reasonCn } → { updatedCnt, skippedCnt } */
export function changeUserStatus(body) {
  return http.put(`${BASE}/user-status`, body);
}

// ---- 그룹 탭 (2026-12-25) ----

/** 3.1 일괄 검증 — { grpId?, rows[{ rowNo, userNm, mobileNo, email, mbrAliasNm, grpRoleCd }] } → { okCnt, notJoinedCnt, alreadyCnt, requestedCnt, errorCnt, rows[] } */
export function checkRows(body) {
  return http.post(`${BASE}/check`, body);
}

/** 3.2 일괄 가입 요청 — { grpMode, grpId? | grpNm·grpTypeCd·grpDesc·owner{ email|mobileNo }, rows[], reasonCn } */
export function registerRequests(body) {
  return http.post(BASE, body);
}

/** 3.10 그룹 정보·회원 — { group, members[] } */
export function getGroup(grpId, options = {}) {
  return http.get(`${BASE}/group`, { ...options, query: { grpId } });
}

/** 3.5 그룹 정보 수정 — { grpId, grpNm?, grpTypeCd?, grpDesc?, reasonCn } */
export function updateGroup(body) {
  return http.put(`${BASE}/group`, body);
}

/** 3.6 그룹 회원 제외 — { grpId, userIds[], reasonCn } */
export function removeGroupMembers(body) {
  return http.put(`${BASE}/group-member/remove`, body);
}
