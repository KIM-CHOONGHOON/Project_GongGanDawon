// W_Dawon_TSK_STS_REG_010200 (완료·지연·미완료 사유 및 증빙 등록) — 이 화면의 API 호출만 둡니다.
// 거래별 MD: docs/Web/Dawon/W_Dawon_TSK_STS_REG_010200 (완료·지연·미완료 사유 및 증빙 등록).md §3
import { http } from './http.js';

const BASE = '/api/web/dawon/tsk/sts/reg/010200';

/** 3.1 업무 정보·참석자·이력 */
export const getTask = (taskId, options = {}) => http.get(BASE, { ...options, query: { taskId } });
/** 3.2 상태·사유·증빙 등록 — files: File[] */
export function postStatus(taskId, { files, ...fields }) {
  const form = new FormData();
  Object.entries(fields).forEach(([k, v]) => { if (v) form.append(k, v); });
  files.forEach((f) => form.append('files', f));
  return http.post(BASE, form, { query: { taskId } });
}
/** 3.3 내 참석 확인 */
export const putConfirm = (taskId, confirmStsCd) => http.put(`${BASE}/confirm`, { taskId, confirmStsCd });
/** 3.4 증빙 파일 (Blob) */
export const getFile = (fileId, { thumb = false, signal } = {}) => http.blob(`${BASE}/file`, { query: { fileId, thumbYn: thumb ? 'Y' : undefined }, signal });
