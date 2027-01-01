// W_Dawon_HOM_TRM_LST_040000 (약관 조회) — 이 화면의 API 호출만 둡니다.
// 거래별 MD: docs/Web/Dawon/W_Dawon_HOM_TRM_LST_040000 (약관 조회).md §3
import { http } from './http.js';

const BASE = '/api/web/dawon/hom/trm/lst/040000';

/** 3.1 약관 종류와 버전 — { types[{ termsTypeCd, termsTypeNm, versions[{ termsVer, statusCd, effectDt }] }] } */
export const getTermsTypes = (options) => http.get(BASE, options);
/** 3.2 본문 — { termsVer, statusCd, effectDt, html } */
export const getTermsView = (query, options = {}) => http.get(`${BASE}/view`, { ...options, query });
/** 3.3 워드 원본 (Blob) */
export const getTermsFile = (query) => http.blob(`${BASE}/file`, { query });
