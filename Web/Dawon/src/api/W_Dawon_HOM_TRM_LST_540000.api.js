// W_Dawon_HOM_TRM_LST_540000 (약관 등록·게시 관리) — 이 화면의 API 호출만 둡니다.
// 거래별 MD: docs/Web/Dawon/W_Dawon_HOM_TRM_LST_540000 (약관 등록·게시 관리).md §3
import { http } from './http.js';

const BASE = '/api/web/admin/dawon/hom/trm/lst/540000';
const form = (o) => { const f = new FormData(); Object.entries(o).forEach(([k, v]) => f.append(k, v)); return f; };

/** 3.1 종류별 버전 */
export const getTerms = (options = {}) => http.get(BASE, options);
/** 3.2 본문과 게시 조건 */
export const getTermsView = (termsId, options = {}) => http.get(`${BASE}/view`, { ...options, query: { termsId } });
/** 3.3 워드 원본 → Blob */
export const getTermsFile = (termsId) => http.blob(`${BASE}/file`, { query: { termsId } });
/** 3.4 새 버전 올리기 — { termsTypeCd, termsVer, reasonCn, file } */
export const createTerms = (o) => http.post(BASE, form(o));
/** 3.5 초안 파일 바꾸기 — { termsId, modDt, reasonCn, file } */
export const replaceTermsFile = (o) => http.put(`${BASE}/file`, form(o));
/** 3.6 게시 — { termsId, modDt, effectDt, majorYn, reasonCn } */
export const publishTerms = (body) => http.put(`${BASE}/publish`, body);
