// W_Dawon_DLV_REQ_DTL_030200 (배송 요청 상세·취소) — 이 화면의 API 호출만 둡니다. (2026-12-26, D-43)
// 거래별 MD: docs/Web/Dawon/W_Dawon_DLV_REQ_DTL_030200 (배송 요청 상세·취소).md §3
import { http } from './http.js';

const BASE = '/api/web/dawon/dlv/req/dtl/030200';
const forCompany = (companyId) => ({ headers: { 'X-Company-Id': companyId } });

/** 3.1 요청 상세 → { req, logs[], roleCd, canCancelYn, cancelBlockNm, canReturnYn } */
export function getDetail(companyId, dlvReqId) {
  return http.get(BASE, { query: { dlvReqId }, ...forCompany(companyId) });
}

/** 3.2 요청 취소 — { dlvReqId, versionNo, cancelReason, recoverMemo } */
export function putCancel(companyId, body) {
  return http.put(`${BASE}/cancel`, body, forCompany(companyId));
}
