// W_Dawon_HOM_STF_DSH_030000 (직원 전용 홈) — 이 화면의 API 호출만 둡니다.
// 거래별 MD: docs/Web/Dawon/W_Dawon_HOM_STF_DSH_030000 (직원 전용 홈).md §3
import { http } from './http.js';

const BASE = '/api/web/dawon/hom/stf/dsh/030000';

/**
 * 3.1 직원 전용 홈 — { baseDt, serverDt, members{ byType[], todayJoinCnt }, sms{ days[] },
 *   keys{ expire30Cnt, expire7Cnt, expiredCnt }, unassignedPgmCnt, notices[] }
 */
export function getStaffHome({ baseDt } = {}, options = {}) {
  return http.get(BASE, { ...options, query: baseDt ? { baseDt } : undefined });
}
