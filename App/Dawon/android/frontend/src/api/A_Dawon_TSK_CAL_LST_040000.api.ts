// A_Dawon_TSK_CAL_LST_040000 (팀 일정 달력) — 이 화면의 API
import { http } from './http';
import type { StsCd } from '../components/TaskParts';

export type CalTask = { taskId: string; roomId: string; roomNm: string; teamNm: string | null; taskTypeCd: string; taskTitle: string; startDt: string | null; dueDt: string; changedDueDt: string | null; allDayYn: string; taskStsCd: StsCd; mbrCnt: number; acceptCnt: number; waitCnt: number; doneCnt: number; myConfirmStsCd: string | null };
export type Calendar = { rooms: { roomId: string; roomNm: string }[]; teams: { teamId: string; teamNm: string }[]; statuses: { dtlCd: string; dtlNm: string }[]; tasks: CalTask[]; overYn: 'Y' | 'N' };
export type CalFilter = { roomId: string; teamId: string; taskStsCd: string; myYn: '' | 'Y' };

export const fetchCalendar = (viewCd: 'MONTH' | 'WEEK', baseDt: string, f: CalFilter) => http.get<Calendar>('/tsk/cal/lst/040000', { viewCd, baseDt, ...f });
