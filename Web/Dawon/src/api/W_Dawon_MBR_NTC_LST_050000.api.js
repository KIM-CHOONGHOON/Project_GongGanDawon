// W_Dawon_MBR_NTC_LST_050000 (알림함) — 이 화면의 API 호출만 둡니다.
// 거래별 MD: docs/Web/Dawon/W_Dawon_MBR_NTC_LST_050000 (알림함).md §3
import { http } from './http.js';

const BASE = '/api/web/dawon/mbr/ntc/lst/050000';

/** 3.1 알림 목록 — { unreadOnlyYn, noticeTypeCd, page, size } */
export const getNotices = (query, options = {}) => http.get(BASE, { ...options, query });
/** 3.3 한 건 읽음 → { unreadCnt } */
export const readNotice = (noticeId) => http.put(`${BASE}/read`, { noticeId });
/** 3.4 모두 읽음 → { unreadCnt } */
export const readAllNotices = () => http.put(`${BASE}/read-all`, {});
