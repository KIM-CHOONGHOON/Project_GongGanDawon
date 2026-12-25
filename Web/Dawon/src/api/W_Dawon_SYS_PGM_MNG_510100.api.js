// W_Dawon_SYS_PGM_MNG_510100 (회원별 권한 예외 관리) — 이 화면의 API 호출만 둡니다.
// 거래별 MD: docs/Web/Dawon/W_Dawon_SYS_PGM_MNG_510100 (회원별 권한 예외 관리).md §3
// 이메일·휴대전화는 요청 본문으로만 보냅니다(URL 금지).
import { http } from './http.js';

const BASE = '/api/web/admin/dawon/sys/pgm/mng/510100';

/** 3.1 회원 검색 — { keyword, email, mobile, userTypeCd, userStsCd, page, size } */
export function searchUsers(body, options = {}) {
  return http.post(`${BASE}/users/search`, body, options);
}

/** 3.2 회원 실제 적용 권한 — { user, effective[], exceptions[] } */
export function getUserAuth(userId, options = {}) {
  return http.get(BASE, { ...options, query: { userId } });
}

/** 3.3 예외 지정 — { userId, pgmId, authEffectCd, startDt?, endDt?, reasonCn } */
export function setException(body) {
  return http.put(BASE, body);
}

/** 3.4 예외 해제 — { userId, pgmIds[], reasonCn } */
export function removeExceptions(body) {
  return http.put(`${BASE}/remove`, body);
}
