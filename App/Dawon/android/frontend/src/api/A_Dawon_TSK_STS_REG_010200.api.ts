// A_Dawon_TSK_STS_REG_010200 (완료·지연·미완료 사유 및 증빙 등록) — 이 화면의 API
import { http } from './http';
import type { StsCd } from '../components/TaskParts';

const BASE = '/tsk/sts/reg/010200';
export type TaskInfo = { taskId: string; roomId: string; taskTypeNm: string; taskTitle: string; taskCn: string | null; placeNm: string | null; startDt: string | null; dueDt: string; changedDueDt: string | null; allDayYn: string; teamNm: string | null; taskStsCd: StsCd };
export type TaskMember = { userId: string; dispNm: string; taskMbrRoleNm: string; confirmStsCd: string; confirmStsNm: string; taskStsCd: StsCd; leftYn: 'Y' | 'N'; meYn: 'Y' | 'N' };
export type TaskFile = { fileId: string; fileTypeCd: string; orgFileNm: string; fileSize: number; fileStsCd: string; leftDays: number };
export type TaskLog = { stsLogId: string; afterStsCd: StsCd; reasonNm: string | null; reasonCn: string | null; changedDueDt: string | null; regDispNm: string; regDt: string; files: TaskFile[] };
export type TaskDetail = { task: TaskInfo; members: TaskMember[]; myRow: { confirmStsCd: string; taskStsCd: StsCd } | null; lockText: string | null; canEditYn: 'Y' | 'N'; reasons: { dtlCd: string; dtlNm: string }[]; logs: TaskLog[] };

export const fetchTask = (taskId: string) => http.get<TaskDetail>(BASE, { taskId });
export const saveConfirm = (taskId: string, confirmStsCd: 'ACCEPT' | 'DECLINE') => http.put<object>(`${BASE}/confirm`, { taskId, confirmStsCd });
export const saveStatus = (taskId: string, form: FormData) => http.upload<object>(BASE, { taskId }, form);
export const fileSource = (fileId: string, thumb = false) => http.fileSource(`${BASE}/file`, { fileId, thumbYn: thumb ? 'Y' : undefined });
