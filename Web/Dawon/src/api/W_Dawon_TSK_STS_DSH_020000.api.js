// W_Dawon_TSK_STS_DSH_020000 (대화방 실시간 현황 대시보드) — 이 화면의 API 호출만 둡니다.
// 거래별 MD: docs/Web/Dawon/W_Dawon_TSK_STS_DSH_020000 (대화방 실시간 현황 대시보드).md §3
import { http } from './http.js';

/** 3.1 현황 집계 — query: { roomId, taskTypeCd, teamId } */
export const getDashboard = (query, options = {}) => http.get('/api/web/dawon/tsk/sts/dsh/020000', { ...options, query });
