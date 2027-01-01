// W_Dawon_PRJ_AIP_WIZ_010100 (AI 프롬프트 생성 마법사) — 이 화면의 API 호출만 둡니다. (2027-01-01, D-50)
// 거래별 MD: docs/Web/Dawon/W_Dawon_PRJ_AIP_WIZ_010100 (AI 프롬프트 생성 마법사).md §3
import { http } from './http.js';

const BASE = '/api/web/dawon/prj/aip/wiz/010100';

/** 3.1 프로젝트 선택 목록·코드 → { projects[], codes[], approverCnt } */
export const getInit = () => http.get(`${BASE}/init`);
/** 3.2 프로젝트 한 건 → { project, domains[], gates[], versions[], changedYn, promptCn, folder, missing[] } */
export const getProject = (prjId) => http.get(BASE, { query: { prjId } });
/** 3.3 미리보기 (저장 안 함) → { promptCn, folder, missing[], findings[] } */
export const postPreview = (draft, signal) => http.post(`${BASE}/preview`, draft, { signal });
/** 3.4 초안 저장 → { versionNo, verNo } */
export const putDraft = (body) => http.put(BASE, body);
/** 3.5 승인 요청 → { verNo, approverCnt } */
export const putRequest = (body) => http.put(`${BASE}/request`, body);
/** 3.6 승인 요청 취소 */
export const putCancel = (body) => http.put(`${BASE}/request/cancel`, body);
/** 3.7 시험 결과 기록 → { gates[] } */
export const putGate = (body) => http.put(`${BASE}/gate`, body);
/** 3.8 저장된 버전 본문 → { verNo, promptStsCd, promptCn } */
export const getVersion = (promptId) => http.get(`${BASE}/version`, { query: { promptId } });
