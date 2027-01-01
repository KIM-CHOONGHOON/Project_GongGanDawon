// W_Dawon_HOM_STF_DSH_530000 (앱 링크 문자 발송 현황) — 이 화면의 API 호출만 둡니다.
// 거래별 MD: docs/Web/Dawon/W_Dawon_HOM_STF_DSH_530000 (앱 링크 문자 발송 현황).md §3
import { http } from './http.js';

const BASE = '/api/web/admin/dawon/hom/stf/dsh/530000';

/** 3.1 집계 — { fromDt, toDt, platformId, channelCd } */
export const getSmsStats = (query, options = {}) => http.get(BASE, { ...options, query });
/** 3.2 발송 목록 — 위 조건 + { sendStsCd, page, size } */
export const getSmsLogs = (query, options = {}) => http.get(`${BASE}/logs`, { ...options, query });
