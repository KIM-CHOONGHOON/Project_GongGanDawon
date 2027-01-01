// I_Dawon_TSK_SHR_REG_010000 (일정·약속·업무 공유 등록) — 이 화면의 API
import { http } from './http';

const BASE = '/tsk/shr/reg/010000';
export type Role = 'ATTENDEE' | 'ASSIGNEE';
export type TaskInput = { taskTypeCd: string; taskTitle: string; taskCn: string | null; placeNm: string | null; startDt: string | null; dueDt: string; allDayYn: 'Y' | 'N'; teamId: string | null; members: { userId: string; taskMbrRoleCd: Role }[] };
export type TaskForm = {
  roomId: string; roomNm: string; taskTypes: { dtlCd: string; dtlNm: string }[]; mbrRoles: { dtlCd: Role; dtlNm: string }[]; members: { userId: string; dispNm: string; meYn: 'Y' | 'N' }[];
  teams: { teamId: string; teamNm: string; userIds: string[] }[]; task: (TaskInput & { taskId: string }) | null;
};
export const fetchForm = (q: { roomId?: string; taskId?: string }) => http.get<TaskForm>(BASE, q);
export const createTask = (roomId: string, b: TaskInput) => http.post<{ taskId: string }>(BASE, { roomId, ...b });
export const updateTask = (taskId: string, b: TaskInput) => http.put<object>(BASE, { taskId, ...b });
export const cancelTask = (taskId: string) => http.put<object>(`${BASE}/cancel`, { taskId });
