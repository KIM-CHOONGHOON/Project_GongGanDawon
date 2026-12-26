// W_Dawon_DLV_WRK_LST_060000 (기사 배차 목록) — 이 화면의 API 호출만 둡니다. (2026-12-26, D-42)
// 거래별 MD: docs/Web/Dawon/W_Dawon_DLV_WRK_LST_060000 (기사 배차 목록).md §3
import { http } from './http.js';

const BASE = '/api/web/dawon/dlv/wrk/lst/060000';
const forCompany = (companyId) => ({ headers: { 'X-Company-Id': companyId } });

/** 3.3 내가 속한 업체와 역할 → { list[] } */
export function getCompanies() {
  return http.get(`${BASE}/companies`);
}

/** 3.1 배차 목록 — { dlvDt('' = 오늘), driverUserId } → { dlvDt, today, canConfirmYn, drivers[], driverUserId, requests[], past[] } */
export function getWorks(companyId, query) {
  return http.get(BASE, { query, ...forCompany(companyId) });
}
