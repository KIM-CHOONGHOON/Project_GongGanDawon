// W_Dawon_HOM_PLT_LST_510000 (홈페이지 플랫폼 노출 관리) — 이 화면의 API 호출만 둡니다.
// 거래별 MD: docs/Web/Dawon/W_Dawon_HOM_PLT_LST_510000 (홈페이지 플랫폼 노출 관리).md §3
import { http } from './http.js';

const BASE = '/api/web/admin/dawon/hom/plt/lst/510000';

/** 3.1 플랫폼 목록 — { dispYn, keyword, page, size } */
export const getPlatforms = (query, options = {}) => http.get(BASE, { ...options, query });
/** 3.2 등록 */
export const createPlatform = (body) => http.post(BASE, body);
/** 3.3 수정 */
export const updatePlatform = (body) => http.put(BASE, body);
/** 3.4 순서 — 플랫폼 전체를 표시 순서대로 */
export const sortPlatforms = (platformIds) => http.put(`${BASE}/sort`, { platformIds });
/** 3.5 삭제 */
export const deletePlatform = (platformId, modDt) => http.put(`${BASE}/delete`, { platformId, modDt });
/** 3.6 로고·QR 올리기 — kind: LOGO | QR */
export function uploadImage({ platformId, modDt, kind, file }) {
  const fd = new FormData();
  Object.entries({ platformId, modDt, kind }).forEach(([k, v]) => fd.append(k, v));
  fd.append('image', file);
  return http.put(`${BASE}/image`, fd);
}
/** 3.7 로고·QR 지우기 */
export const deleteImage = (body) => http.put(`${BASE}/image/delete`, body);
/** 3.8 미리보기 (숨긴 플랫폼 포함, 로그인 필요) → Blob */
export const getImage = (platformId, kind, options = {}) => http.blob(`${BASE}/image`, { ...options, query: { platformId, kind } });
