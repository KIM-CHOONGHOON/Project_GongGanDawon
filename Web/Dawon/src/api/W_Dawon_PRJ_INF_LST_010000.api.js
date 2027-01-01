// W_Dawon_PRJ_INF_LST_010000 (프로젝트 목록) — 이 화면의 API 호출만 둡니다. (2027-01-01, D-50)
// 거래별 MD: docs/Web/Dawon/W_Dawon_PRJ_INF_LST_010000 (프로젝트 목록).md §3
import { http } from './http.js';

const BASE = '/api/web/dawon/prj/inf/lst/010000';

/** 3.1 프로젝트 목록 — { keyword, prjTypeCd, prjStsCd, promptStsCd, page, size } → { list[], totalCnt, codes[] } */
export const getProjects = (query) => http.get(BASE, { query });
