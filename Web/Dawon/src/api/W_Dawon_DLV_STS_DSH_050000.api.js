// W_Dawon_DLV_STS_DSH_050000 (당일 실시간 배송 현황) — 이 화면의 API 호출만 둡니다. (2026-12-26, D-44)
// 거래별 MD: docs/Web/Dawon/W_Dawon_DLV_STS_DSH_050000 (당일 실시간 배송 현황).md §3
import { http } from './http.js';

const BASE = '/api/web/dawon/dlv/sts/dsh/050000';
const forCompany = (companyId) => ({ headers: { 'X-Company-Id': companyId } });

/** 3.2 내가 사장·관리자인 업체 → { list[] } */
export function getCompanies() {
  return http.get(`${BASE}/companies`);
}

/** 3.1 현황 — dlvDt('' = 오늘) → { requestCnt, unassignedCnt, pickup, delivered, byDriver[], hourly[], unassigned[] } */
export function getStatus(companyId, dlvDt) {
  return http.get(BASE, { query: { dlvDt }, ...forCompany(companyId) });
}
