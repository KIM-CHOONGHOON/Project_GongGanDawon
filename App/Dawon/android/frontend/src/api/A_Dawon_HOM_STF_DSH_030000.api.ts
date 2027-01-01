// A_Dawon_HOM_STF_DSH_030000 (직원 전용 홈) — 이 화면의 API
import { http } from './http';
import type { HomeNotice } from '../components/HomeNotices';

export type SmsDay = { dt: string; sentCnt: number; failedCnt: number; blockedCnt: number };
export type StaffHome = {
  serverDt: string; members: { byType: { userTypeCd: string; userTypeNm: string; cnt: number }[]; todayJoinCnt: number }; sms: { days: SmsDay[] };
  keys: { expire30Cnt: number; expire7Cnt: number; expiredCnt: number }; unassignedPgmCnt: number; notices: HomeNotice[];
};
export const fetchStaffHome = () => http.get<StaffHome>('/hom/stf/dsh/030000');
