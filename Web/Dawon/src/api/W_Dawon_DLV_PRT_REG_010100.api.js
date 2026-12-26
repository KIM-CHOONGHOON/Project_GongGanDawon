// W_Dawon_DLV_PRT_REG_010100 (거래처 등록) — 이 화면의 API 호출만 둡니다. (2026-12-26, D-38)
// 거래별 MD: docs/Web/Dawon/W_Dawon_DLV_PRT_REG_010100 (거래처 등록).md §3
import { http } from './http.js';

const BASE = '/api/web/dawon/dlv/prt/reg/010100';
const forCompany = (companyId) => ({ headers: { 'X-Company-Id': companyId } });

/** 3.2 거래처 상세 → { partner, aliases[], members[] } */
export function getPartner(companyId, partnerId) {
  return http.get(BASE, { query: { partnerId }, ...forCompany(companyId) });
}

/** 3.3 고를 수 있는 권역 → { list[] } */
export function getZones(companyId) {
  return http.get(`${BASE}/zones`, forCompany(companyId));
}

/** 3.4 거래처 등록 → { partnerId, roomId, overlaps[] } */
export function postPartner(companyId, body) {
  return http.post(BASE, body, forCompany(companyId));
}

/** 3.5 거래처 수정({ partnerId, …항목, addAliases, removeAliasIds }) · 사용 여부({ partnerId, useYn }) → { overlaps[] } */
export function putPartner(companyId, body) {
  return http.put(BASE, body, forCompany(companyId));
}

/** 3.6 직원 초대({ partnerId, mobileNo, partnerRoleCd }) · 다시 초대({ partnerId, userId }) → { joinedYn, userNmMasked } */
export function postMember(companyId, body) {
  return http.post(`${BASE}/members`, body, forCompany(companyId));
}

/** 3.7 소속 해제·초대 취소 — { partnerId, userId } → { resultCd } */
export function putMemberRemove(companyId, body) {
  return http.put(`${BASE}/members/remove`, body, forCompany(companyId));
}

/** 3.8 거래처 방 만들기·참여하기 → { resultCd, roomId } */
export function postRoom(companyId, partnerId) {
  return http.post(`${BASE}/room`, { partnerId }, forCompany(companyId));
}
