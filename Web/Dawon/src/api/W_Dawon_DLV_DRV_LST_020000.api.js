// W_Dawon_DLV_DRV_LST_020000 (기사 목록) — 이 화면의 API 호출만 둡니다. (2026-12-26, D-37)
// 거래별 MD: docs/Web/Dawon/W_Dawon_DLV_DRV_LST_020000 (기사 목록).md §3
import { http } from './http.js';

const BASE = '/api/web/dawon/dlv/drv/lst/020000';

/** 3.3 내가 사장·관리자인 업체 → { list[] } */
export function getCompanies() {
  return http.get(`${BASE}/companies`);
}

/** 3.1 기사 목록 — { dlvDt, activeYn('Y'|'N'|''), keyword } → { dlvDt, list[] } */
export function getDrivers(companyId, query) {
  return http.get(BASE, { query, headers: { 'X-Company-Id': companyId } });
}
