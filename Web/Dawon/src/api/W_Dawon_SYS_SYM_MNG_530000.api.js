// W_Dawon_SYS_SYM_MNG_530000 (공간톡 심볼 관리) — 이 화면의 API 호출만 둡니다.
// 거래별 MD: docs/Web/Dawon/W_Dawon_SYS_SYM_MNG_530000 (공간톡 심볼 관리).md §3
import { http } from './http.js';

const BASE = '/api/web/admin/dawon/sys/sym/mng/530000';

/** 3.1 심볼 목록 → { list[] } */
export function getSymbols(options = {}) {
  return http.get(BASE, options);
}

/** 3.2 미리보기 이미지 (로그인 필요) → Blob */
export function getSymbolImage(symbolId, imgVer, options = {}) {
  return http.blob(`${BASE}/image`, { ...options, query: { symbolId, v: imgVer } });
}

function toForm(fields, file) {
  const fd = new FormData();
  Object.entries(fields).forEach(([k, v]) => { if (v !== undefined && v !== null) fd.append(k, String(v)); });
  if (file) fd.append('image', file);
  return fd;
}

/** 3.3 심볼 등록 (이미지 필수) — fields: symbolCd·symbolNm·…·reasonCn */
export function createSymbol(fields, file) {
  return http.post(BASE, toForm(fields, file));
}

/** 3.4 심볼 정보 수정 */
export function updateSymbol(body) {
  return http.put(BASE, body);
}

/** 3.5 이미지 교체 */
export function replaceSymbolImage(symbolId, reasonCn, file) {
  return http.put(`${BASE}/image`, toForm({ symbolId, reasonCn }, file));
}

/** 3.6 심볼 삭제 */
export function deleteSymbol(symbolId, reasonCn) {
  return http.put(`${BASE}/delete`, { symbolId, reasonCn });
}
