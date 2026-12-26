// W_Dawon_DLV_WRK_REG_060100 (수거·배송 확인 등록) — 이 화면의 API 호출만 둡니다. (2026-12-26, D-42)
// 거래별 MD: docs/Web/Dawon/W_Dawon_DLV_WRK_REG_060100 (수거·배송 확인 등록).md §3
import { http } from './http.js';

const BASE = '/api/web/dawon/dlv/wrk/reg/060100';
const forCompany = (companyId) => ({ headers: { 'X-Company-Id': companyId } });

/** 3.2 수거·배송 확인 — { actionCd: PICKUP|DELIVER, items[{ dlvReqId, versionNo }], memo } → { results[], okCnt } */
export function postConfirm(companyId, body) {
  return http.post(`${BASE}/confirm`, body, forCompany(companyId));
}

/** 3.3 확인 되돌리기 (5분 이내) → { dlvReqId, slipDispNo, dlvStsCd } */
export function putUndo(companyId, dlvStsLogId) {
  return http.put(`${BASE}/undo`, { dlvStsLogId }, forCompany(companyId));
}
