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
