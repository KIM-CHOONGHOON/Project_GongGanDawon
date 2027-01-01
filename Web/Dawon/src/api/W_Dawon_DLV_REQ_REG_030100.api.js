// W_Dawon_DLV_REQ_REG_030100 (배송·반품 요청 등록) — 이 화면의 API 호출만 둡니다. (2026-12-26, D-39)
// 거래별 MD: docs/Web/Dawon/W_Dawon_DLV_REQ_REG_030100 (배송·반품 요청 등록).md §3
import { http } from './http.js';

const BASE = '/api/web/dawon/dlv/req/reg/030100';
const forCompany = (companyId) => ({ headers: { 'X-Company-Id': companyId } });

/** 3.5 요청할 수 있는 업체 → { list[{ companyId, companyNm, companyStsCd, managerYn }] } */
export function getCompanies() {
  return http.get(`${BASE}/companies`);
}

/** 3.1 초기 정보 → { company, managerYn, myPartners[], partners[], today, lateYn } */
export function getInit(companyId) {
  return http.get(`${BASE}/init`, forCompany(companyId));
}

/** 3.6 내가 최근 등록한 5건 → { list[] } */
export function getRecent(companyId) {
  return http.get(`${BASE}/recent`, forCompany(companyId));
}

/** 3.2 약속어 분석 — { rawText, senderPartnerId } → { detectedYn, cards[] } */
export function postParse(companyId, body) {
  return http.post(`${BASE}/parse`, body, forCompany(companyId));
}

/** 3.3 요청 1건 등록 → { dlvReqId, slipDispNo, dlvStsCd, lateYn, sameYn, roomCnt } */
export function postRequest(companyId, body) {
  return http.post(BASE, body, forCompany(companyId));
}

/** 3.4 확인 카드 제외 */
export function putReject(companyId, parseLogId) {
  return http.put(`${BASE}/parse/reject`, { parseLogId }, forCompany(companyId));
}

/** 3.8 날짜로 조회 (2026-12-27, D-45) → { inquiryDt, dlvTypeCd, list[], sums[] } */
export function getInquiry(companyId, { inquiryDt, dlvTypeCd }) {
  return http.get(`${BASE}/inquiry`, { query: { inquiryDt, dlvTypeCd: dlvTypeCd || undefined }, ...forCompany(companyId) });
}

/** 3.9 판매점이 확인할 오늘 매입 요청 (2026-12-27, D-45) → { list[] } */
export function getWaiting(companyId) {
  return http.get(`${BASE}/waiting`, forCompany(companyId));
}
