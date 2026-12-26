// W_Dawon_DLV_REQ_LST_030000 (배송 요청 통합 목록) — 이 화면의 API 호출만 둡니다. (2026-12-26, D-40)
// 거래별 MD: docs/Web/Dawon/W_Dawon_DLV_REQ_LST_030000 (배송 요청 통합 목록).md §3
import { http } from './http.js';

const BASE = '/api/web/dawon/dlv/req/lst/030000';
const forCompany = (companyId) => ({ headers: { 'X-Company-Id': companyId } });

/** 3.4 내가 사장·관리자인 업체 → { list[] } */
export function getCompanies() {
  return http.get(`${BASE}/companies`);
}

/** 3.1 요청 목록 — { dlvDt('' = 오늘), viewCd, partnerId, dlvStsCd, dlvTypeCd, slipNo, page, size } → { dlvDt, list[], totalCnt } */
export function getRequests(companyId, query) {
  return http.get(BASE, { query, ...forCompany(companyId) });
}

/** 3.2 현황 요약·거래처별 집계 — { dlvDt, viewCd } → { today, stats, partners[], past[] } */
export function getSummary(companyId, query) {
  return http.get(`${BASE}/summary`, { query, ...forCompany(companyId) });
}

/** 3.5 요청 상세 → { req, logs[] } */
export function getDetail(companyId, dlvReqId) {
  return http.get(`${BASE}/detail`, { query: { dlvReqId }, ...forCompany(companyId) });
}

/** 3.3 선택 접수 — items [{ dlvReqId, versionNo }] → { results[], okCnt } */
export function putAccept(companyId, items) {
  return http.put(`${BASE}/accept`, { items }, forCompany(companyId));
}
