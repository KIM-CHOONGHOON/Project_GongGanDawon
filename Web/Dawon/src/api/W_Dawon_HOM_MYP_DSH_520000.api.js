// W_Dawon_HOM_MYP_DSH_520000 (홈페이지 공지 관리) — 이 화면의 API 호출만 둡니다.
// 거래별 MD: docs/Web/Dawon/W_Dawon_HOM_MYP_DSH_520000 (홈페이지 공지 관리).md §3
import { http } from './http.js';

const BASE = '/api/web/admin/dawon/hom/myp/dsh/520000';

/** 3.1 공지 목록 — { noticeTargetCd, postStsCd, keyword, page, size } */
export const getNotices = (query, options = {}) => http.get(BASE, { ...options, query });
/** 3.2 등록 */
export const createNotice = (body) => http.post(BASE, body);
/** 3.3 수정 */
export const updateNotice = (body) => http.put(BASE, body);
/** 3.4 삭제 */
export const deleteNotice = (homNoticeId, modDt) => http.put(`${BASE}/delete`, { homNoticeId, modDt });
