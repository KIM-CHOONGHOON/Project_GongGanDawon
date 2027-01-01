// W_Dawon_AUT_LGN_UPD_520100 (비밀번호 변경 이력 조회) — 이 화면의 API 호출만 둡니다.
// 거래별 MD: docs/Web/Dawon/W_Dawon_AUT_LGN_UPD_520100 (비밀번호 변경 이력 조회).md §3
import { http } from './http.js';

const BASE = '/api/web/admin/dawon/aut/lgn/upd/520100';

/** 3.1 이력 — { userId, pwdChgTypeCd, fromDt, toDt, page, size } */
export const getPwdHists = (query, options = {}) => http.get(BASE, { ...options, query });
/** 3.2 유형별 추이 — { userId, pwdChgTypeCd, fromDt, toDt } */
export const getPwdTrend = (query, options = {}) => http.get(`${BASE}/trend`, { ...options, query });
