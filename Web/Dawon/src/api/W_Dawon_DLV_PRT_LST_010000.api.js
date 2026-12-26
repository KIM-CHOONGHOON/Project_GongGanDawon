// W_Dawon_DLV_PRT_LST_010000 (거래처 목록) — 이 화면의 API 호출만 둡니다. (2026-12-26, D-38)
// 거래별 MD: docs/Web/Dawon/W_Dawon_DLV_PRT_LST_010000 (거래처 목록).md §3
import { http } from './http.js';

const BASE = '/api/web/dawon/dlv/prt/lst/010000';
const forCompany = (companyId) => ({ headers: { 'X-Company-Id': companyId } });

/** 3.4 내가 사장·관리자인 업체 → { list[] } */
export function getCompanies() {
  return http.get(`${BASE}/companies`);
}

/** 3.1 거래처 목록 — { partnerTypeCd, zoneId(또는 'NONE'), keyword, noGeoYn, useYn('Y'|'N'|''), page, size } → { list[], totalCnt } */
export function getPartners(companyId, query) {
  return http.get(BASE, { query, ...forCompany(companyId) });
}

/** 3.2 권역 목록 (필터용) → { list[] } */
export function getZones(companyId) {
  return http.get(`${BASE}/zones`, forCompany(companyId));
}
