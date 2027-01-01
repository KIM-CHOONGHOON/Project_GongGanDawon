// W_Dawon_PRJ_INF_REG_010150 (프로젝트 기본정보 등록) — 이 화면의 API 호출만 둡니다. (2027-01-01, D-50)
// 거래별 MD: docs/Web/Dawon/W_Dawon_PRJ_INF_REG_010150 (프로젝트 기본정보 등록).md §3
import { http } from './http.js';

const BASE = '/api/web/dawon/prj/inf/reg/010150';

/** 3.1 초기 정보 → { codes[], platforms[], staffs[], project|null } */
export const getInit = (prjId) => http.get(`${BASE}/init`, { query: { prjId } });
/** 3.2 등록 → { prjId } */
export const postProject = (body) => http.post(BASE, body);
/** 3.3 수정 → { prjId, versionNo } */
export const putProject = (body) => http.put(BASE, body);
