// W_Dawon_DLV_CMP_REG_570000 (배송업체 승인·정지 관리) — 이 화면의 API 호출만 둡니다. (2026-12-26, D-36)
// 거래별 MD: docs/Web/Dawon/W_Dawon_DLV_CMP_REG_570000 (배송업체 승인·정지 관리).md §3
import { http } from './http.js';

const BASE = '/api/web/admin/dawon/dlv/cmp/reg/570000';

/** 3.1 업체 목록 — { companyStsCd, keyword, page, size } → { list[], totalCnt, pendingCnt } */
export function getCompanies(query) {
  return http.get(BASE, { query });
}

/** 3.2 업체 상세 → { company, members[] } */
export function getCompanyDetail(companyId) {
  return http.get(`${BASE}/detail`, { query: { companyId } });
}

/** 3.3 상태 처리 — { companyId, actionCd: APPROVE|SUPPLEMENT|SUSPEND|RESUME, reasonCn } */
export function putCompanyStatus(body) {
  return http.put(`${BASE}/status`, body);
}
