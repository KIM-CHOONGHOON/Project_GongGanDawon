// W_Dawon_MBR_INV_LST_020100 (받은 초대·소속 수락) — 이 화면의 API 호출만 둡니다.
// 거래별 MD: docs/Web/Dawon/W_Dawon_MBR_INV_LST_020100 (받은 초대·소속 수락).md §3
import { http } from './http.js';

const BASE = '/api/web/dawon/mbr/inv/lst/020100';

/** 3.1 받은 요청 목록 — tabCd: PENDING | DONE → { tabCd, list[] } */
export function getInvites(tabCd, options = {}) {
  return http.get(BASE, { ...options, query: { tabCd } });
}

/** 3.2 수락 대기 건수 — { pendingCnt } */
export function getPendingCount(options = {}) {
  return http.get(`${BASE}/count`, options);
}

/** 3.3 수락·거절 — { refTypeCd, refId, actionCd: ACCEPT|REJECT } → { joinStsCd, roomId, refNm, roleCd } */
export function decideInvite(body) {
  return http.put(BASE, body);
}
