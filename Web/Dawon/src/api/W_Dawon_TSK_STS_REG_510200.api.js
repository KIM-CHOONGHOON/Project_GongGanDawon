// W_Dawon_TSK_STS_REG_510200 (업무 상태 이력·증빙 관리) — 이 화면의 API 호출만 둡니다.
// 거래별 MD: docs/Web/Dawon/W_Dawon_TSK_STS_REG_510200 (업무 상태 이력·증빙 관리).md §3
import { http } from './http.js';

const BASE = '/api/web/admin/dawon/tsk/sts/reg/510200';
/** 3.1 업무 목록 */
export const getTasks = (query, options = {}) => http.get(BASE, { ...options, query });
/** 3.2 상세·이력·증빙 */
export const getTask = (taskId, options = {}) => http.get(`${BASE}/detail`, { ...options, query: { taskId } });
/** 3.3 증빙 삭제 — { taskId, fileIds, reasonCn, noticeInRoomYn } */
export const deleteFiles = (body) => http.put(`${BASE}/file-delete`, body);
/** 3.5 증빙 열기 (Blob) */
export const getFile = (fileId) => http.blob(`${BASE}/file`, { query: { fileId } });
