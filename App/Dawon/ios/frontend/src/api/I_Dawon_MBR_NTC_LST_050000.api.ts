// I_Dawon_MBR_NTC_LST_050000 (알림함) — 이 화면의 API
import { http } from './http';

const BASE = '/mbr/ntc/lst/050000';
export type Notice = { noticeId: string; noticeTypeCd: string; noticeTypeNm: string; noticeTitle: string; noticeCn: string | null; linkPgmId: string | null; taskId: string | null; readYn: 'Y' | 'N'; regDt: string };
export type NoticeList = { totalCnt: number; unreadCnt: number; types: { dtlCd: string; dtlNm: string }[]; list: Notice[] };
export const fetchNotices = (unreadOnly: boolean, noticeTypeCd: string, page: number, size: 20 | 50 | 100) => http.get<NoticeList>(BASE, { unreadOnlyYn: unreadOnly ? 'Y' : 'N', noticeTypeCd, page, size });
export const readNotice = (noticeId: string) => http.put<{ unreadCnt: number }>(`${BASE}/read`, { noticeId });
export const readAllNotices = () => http.put<{ unreadCnt: number }>(`${BASE}/read-all`);
