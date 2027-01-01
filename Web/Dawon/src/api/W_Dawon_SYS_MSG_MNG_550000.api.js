// W_Dawon_SYS_MSG_MNG_550000 (공통 메시지 관리) — 이 화면의 API 호출만 둡니다.
// 거래별 MD: docs/Web/Dawon/W_Dawon_SYS_MSG_MNG_550000 (공통 메시지 관리).md §3
import { http } from './http.js';

const BASE = '/api/web/admin/dawon/sys/msg/mng/550000';

/** 3.1 메시지 목록 — { lrgCd, msgLvlCd, keyword, page, size } */
export const getMessages = (query, options = {}) => http.get(BASE, { ...options, query });
/** 3.2 문구 수정 */
export const updateMessage = (body) => http.put(BASE, body);
