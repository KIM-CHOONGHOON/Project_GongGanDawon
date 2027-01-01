// W_Dawon_PRJ_AIP_APR_510100 (프롬프트 승인·반려) — 이 화면의 API 호출만 둡니다. (2027-01-01, D-50)
// 거래별 MD: docs/Web/Dawon/W_Dawon_PRJ_AIP_APR_510100 (프롬프트 승인·반려).md §3
import { http } from './http.js';

const BASE = '/api/web/admin/dawon/prj/aip/apr/510100';

/** 3.1 승인 목록 — { promptStsCd, keyword, page, size } → { list[], totalCnt, readyCnt } */
export const getRequests = (query) => http.get(BASE, { query });
/** 3.2 상세 → { detail, history[], prev|null } */
export const getRequestDetail = (promptId) => http.get(`${BASE}/detail`, { query: { promptId } });
/** 3.3 승인·반려 — { promptId, apprActCd: APPROVE|REJECT, reasonCn } */
export const putDecision = (body) => http.put(`${BASE}/decide`, body);
