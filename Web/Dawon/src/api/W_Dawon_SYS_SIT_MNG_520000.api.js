// W_Dawon_SYS_SIT_MNG_520000 (사이트·키 관리) — 이 화면의 API 호출만 둡니다.
// 거래별 MD: docs/Web/Dawon/W_Dawon_SYS_SIT_MNG_520000 (사이트·키 관리).md §3
// 비밀값과 비밀번호는 본문으로만 보냅니다.
import { http } from './http.js';

const BASE = '/api/web/admin/dawon/sys/sit/mng/520000';

/** 3.1 사이트 목록 — { siteOwnerCd, siteTypeCd, platformNm, keyword, page, size } */
export const getSites = (query, options = {}) => http.get(BASE, { ...options, query });
/** 3.2 사이트 상세·키 목록 */
export const getSite = (siteId, options = {}) => http.get(`${BASE}/detail`, { ...options, query: { siteId } });
/** 3.3 등록 · 3.4 수정 · 3.5 삭제 */
export const createSite = (body) => http.post(BASE, body);
export const updateSite = (body) => http.put(BASE, body);
export const deleteSite = (body) => http.put(`${BASE}/delete`, body);
/** 3.6 키 등록 · 3.7 수정·교체 · 3.8 폐기 */
export const createKey = (body) => http.post(`${BASE}/keys`, body);
export const updateKey = (body) => http.put(`${BASE}/keys`, body);
export const revokeKey = (body) => http.put(`${BASE}/keys/delete`, body);
/** 3.9 원문 보기·복사 — { siteKeyId, pwd, logTypeCd: VIEW|COPY, reasonCn } */
export const revealKey = (body) => http.post(`${BASE}/keys/reveal`, body);
/** 3.10 이력 — { siteId, siteKeyId, logTypeCd, fromDt, toDt, page, size } */
export const getSiteLogs = (query, options = {}) => http.get(`${BASE}/logs`, { ...options, query });
