// W_Dawon_AUT_LGN_DTL_020000 (로그인) — 이 화면의 API 호출만 둡니다.
// 거래별 MD: docs/Web/Dawon/W_Dawon_AUT_LGN_DTL_020000 (로그인).md §3
// 이메일·비밀번호는 요청 본문으로만 보냅니다(URL·로그 금지). Refresh 토큰은 HttpOnly 쿠키로만 오가므로 화면이 다루지 않습니다.
// 토큰 갱신(/refresh)·로그아웃(/logout)은 공통 인프라(api/http.js·router/useAuth.js)가 부릅니다.
import { http } from './http.js';

const BASE = '/api/web/dawon/aut/lgn/dtl/020000';

/**
 * 3.1 로그인 — { accessToken, user{ userNm, userRoleCd, userTypeCd }, mobileVerifyRequiredYn, pgmAuth[], pgmAuthVer }
 * 기기 한도 초과면 ApiError(code 4090, detailCd DEVICE_LIMIT, data.deviceLimit{ deviceTypeCd, limitCnt, sessions[] })
 */
export function login({ email, password, device, revokeSessionId = null }) {
  return http.post(BASE, { email, password, device, revokeSessionId });
}
