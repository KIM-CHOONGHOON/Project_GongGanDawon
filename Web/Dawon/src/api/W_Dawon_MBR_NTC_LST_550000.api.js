// W_Dawon_MBR_NTC_LST_550000 (알림 발송 현황) — 이 화면의 API 호출만 둡니다.
// 거래별 MD: docs/Web/Dawon/W_Dawon_MBR_NTC_LST_550000 (알림 발송 현황).md §3
import { http } from './http.js';

/** 3.1 발송 현황 — { fromDt, toDt, noticeTypeCd, readYn, page, size } */
export const getNoticeStats = (query, options = {}) => http.get('/api/web/admin/dawon/mbr/ntc/lst/550000', { ...options, query });
