// W_Dawon_AUT_SGN_REG_510000 (가입·인증 현황) — 이 화면의 API 호출만 둡니다.
// 거래별 MD: docs/Web/Dawon/W_Dawon_AUT_SGN_REG_510000 (가입·인증 현황).md §3
import { http } from './http.js';

const BASE = '/api/web/admin/dawon/aut/sgn/reg/510000';

/** 3.1 통계 — { fromDt, toDt } */
export const getJoinStats = (query, options = {}) => http.get(BASE, { ...options, query });
/** 3.2 번호 해제 이력 — { fromDt, toDt, page, size } */
export const getReleases = (query, options = {}) => http.get(`${BASE}/releases`, { ...options, query });
