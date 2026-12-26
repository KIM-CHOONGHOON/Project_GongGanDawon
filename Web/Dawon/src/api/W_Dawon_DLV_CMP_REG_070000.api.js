// W_Dawon_DLV_CMP_REG_070000 (배송업체 개설·설정) — 이 화면의 API 호출만 둡니다. (2026-12-26, D-35)
// 거래별 MD: docs/Web/Dawon/W_Dawon_DLV_CMP_REG_070000 (배송업체 개설·설정).md §3
// 업체를 고른 뒤의 API 는 헤더 X-Company-Id 로 업체를 알리고, 서버가 역할을 확인합니다.
import { http } from './http.js';

const BASE = '/api/web/dawon/dlv/cmp/reg/070000';
const forCompany = (companyId) => ({ headers: { 'X-Company-Id': companyId } });

/** 3.1 내 업체 목록·개설 자격 (+ companyId 상세) → { myCompanies[], open, company } */
export function getCompanyInfo(companyId) {
  return http.get(BASE, { query: { companyId } });
}

/** 3.3 업체 개설 — { companyNm, telNo, addr } → { companyId, companyStsCd, roomId } */
export function postCompany(body) {
  return http.post(BASE, body);
}

/** 3.4 업체 정보·설정 수정 (보낸 항목만) → { company } */
export function putSetting(companyId, body) {
  return http.put(`${BASE}/setting`, body, forCompany(companyId));
}

/** 3.13 업체 공지방 만들기 → { roomId } */
export function postRoom(companyId) {
  return http.post(`${BASE}/room`, {}, forCompany(companyId));
}

/** 3.5 사장·관리자 목록 → { list[] } */
export function getMembers(companyId) {
  return http.get(`${BASE}/members`, forCompany(companyId));
}

/** 3.6 사장·관리자 초대 — { mobileNo, companyRoleCd } → { joinedYn } */
export function postMember(companyId, body) {
  return http.post(`${BASE}/members`, body, forCompany(companyId));
}

/** 3.7 역할 변경({ userId, companyRoleCd }) 또는 활동 해제·초대 취소({ userId, activeYn: 'N' }) → { resultCd } */
export function putMember(companyId, body) {
  return http.put(`${BASE}/members`, body, forCompany(companyId));
}

/** 3.8 권역 목록 → { list[] } */
export function getZones(companyId) {
  return http.get(`${BASE}/zones`, forCompany(companyId));
}

/** 3.9 권역 추가 — { zoneNm, centerAddr, radiusM, sortOrd } → { zoneId } */
export function postZone(companyId, body) {
  return http.post(`${BASE}/zones`, body, forCompany(companyId));
}

/** 3.10 권역 수정 — { zoneId, zoneNm, centerAddr, radiusM, sortOrd } */
export function putZone(companyId, body) {
  return http.put(`${BASE}/zones`, body, forCompany(companyId));
}

/** 3.11 권역 사용 중지 */
export function putZoneDisable(companyId, zoneId) {
  return http.put(`${BASE}/zones/disable`, { zoneId }, forCompany(companyId));
}
