// I_Dawon_HOM_MYP_DSH_020000 (회원 홈) — 이 화면의 API
import { http } from './http';
import type { HomeNotice } from '../components/HomeNotices';
import type { PlatformItem } from '../components/Platform';

export type MyHome = {
  user: { userNm: string; nickNm: string | null; userTypeCd: string; userTypeNm: string };
  summary: { todayTaskCnt: number; todayDoneCnt: number; unreadRoomCnt: number; friendReqCnt: number; joinReqCnt: number };
  platforms: PlatformItem[]; notices: HomeNotice[];
};
export const fetchMyHome = () => http.get<MyHome>('/hom/myp/dsh/020000');
