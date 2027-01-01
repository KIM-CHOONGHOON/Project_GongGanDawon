// W_Dawon_TSK_CAL_LST_040000 (팀 일정 달력) — 이 화면의 API 호출만 둡니다.
// 거래별 MD: docs/Web/Dawon/W_Dawon_TSK_CAL_LST_040000 (팀 일정 달력).md §3
import { http } from './http.js';

/** 3.1 달력 조회 — query: { roomId, viewCd, baseDt, teamId, myYn, taskStsCd } */
export const getCalendar = (query, options = {}) => http.get('/api/web/dawon/tsk/cal/lst/040000', { ...options, query });
