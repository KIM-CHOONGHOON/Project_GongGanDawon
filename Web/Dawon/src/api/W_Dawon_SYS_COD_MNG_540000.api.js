// W_Dawon_SYS_COD_MNG_540000 (공통 코드 관리) — 이 화면의 API 호출만 둡니다.
// 거래별 MD: docs/Web/Dawon/W_Dawon_SYS_COD_MNG_540000 (공통 코드 관리).md §3
import { http } from './http.js';

const BASE = '/api/web/admin/dawon/sys/cod/mng/540000';

/** 3.1 코드 그룹 목록 */
export const getCodeGroups = (keyword, options = {}) => http.get(BASE, { ...options, query: { keyword } });
/** 3.2 그룹의 항목 */
export const getCodeDetail = (grpCd, options = {}) => http.get(`${BASE}/detail`, { ...options, query: { grpCd } });
/** 3.3 항목 수정 */
export const updateCode = (body) => http.put(BASE, body);
/** 3.4 항목 추가 */
export const addCode = (body) => http.post(BASE, body);
