// W_Dawon_TSK_SHR_REG_010000 (일정·약속·업무 공유 등록) — 이 화면의 API 호출만 둡니다.
// 거래별 MD: docs/Web/Dawon/W_Dawon_TSK_SHR_REG_010000 (일정·약속·업무 공유 등록).md §3
import { http } from './http.js';

const BASE = '/api/web/dawon/tsk/shr/reg/010000';

/** 3.1 등록 화면 정보 — { roomId, roomNm, taskTypes[], mbrRoles[], members[], teams[], task } */
export const getForm = ({ roomId, taskId, signal }) => http.get(BASE, { query: { roomId, taskId }, signal });
/** 3.2 등록 */
export const postTask = (body) => http.post(BASE, body);
/** 3.3 수정 */
export const putTask = (body) => http.put(BASE, body);
/** 3.4 취소 */
export const cancelTask = (taskId) => http.put(`${BASE}/cancel`, { taskId });
