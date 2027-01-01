// A_Dawon_TSK_STS_DSH_020000 (대화방 실시간 현황 대시보드) — 이 화면의 API
import { http } from './http';
import type { StsCd } from '../components/TaskParts';

export type Counts = { doneCnt: number; delayedCnt: number; incompleteCnt: number; pendingCnt: number };
export type Dashboard = {
  roomNm: string; types: { dtlCd: string; dtlNm: string }[]; teams: { teamId: string; teamNm: string }[]; summary: Counts & { totalCnt: number; doneRate: number }; byMember: (Counts & { userId: string; dispNm: string })[];
  alertTasks: { taskId: string; taskTitle: string; taskStsCd: StsCd; assigneeDispNm: string | null; dueDt: string; changedDueDt: string | null; reasonNm: string | null; reasonCn: string | null }[];
  dueSoonTasks: { taskId: string; taskTitle: string; assigneeDispNm: string | null; dueDt: string; overYn: 'Y' | 'N' }[];
  confirmPending: { taskId: string; taskTitle: string; dueDt: string; waitCnt: number; declineCnt: number }[];
};
export const fetchDashboard = (roomId: string, taskTypeCd: string, teamId: string) => http.get<Dashboard>('/tsk/sts/dsh/020000', { roomId, taskTypeCd, teamId });
