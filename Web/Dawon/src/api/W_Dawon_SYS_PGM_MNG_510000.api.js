// W_Dawon_SYS_PGM_MNG_510000 (회원 구분별 화면 권한 관리) — 이 화면의 API 호출만 둡니다.
// 거래별 MD: docs/Web/Dawon/W_Dawon_SYS_PGM_MNG_510000 (회원 구분별 화면 권한 관리).md §3
import { http } from './http.js';

const BASE = '/api/web/admin/dawon/sys/pgm/mng/510000';

/** 3.1 화면 권한 목록 — { page, size, totalCnt, unassignedCnt, list[{ pgmId, pgmNm, channelCd, pgmAreaCd, pgmStsCd, auth{GENERAL,STAFF,PLATFORM_PARTNER} }] } */
export function getPgmAuthList(params, options = {}) {
  const query = Object.fromEntries(Object.entries(params).filter(([, v]) => v !== '' && v !== null && v !== undefined));
  return http.get(BASE, { ...options, query });
}

/** 3.2 구분별 권한 일괄 변경 — { userTypeCd, items[{ pgmId, authEffectCd, useYn }], reasonCn } → { changedCnt } */
export function updatePgmAuth(body) {
  return http.put(BASE, body);
}
