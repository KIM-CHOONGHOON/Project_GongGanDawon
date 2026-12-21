// 로그인 상태 조회 — 공통 인프라 (자리표시)
// 토큰 보관(Access 메모리, Refresh HttpOnly 쿠키)·pgmAuth[] 메뉴·auth:pgm-changed 수신은
// 로그인 화면(W_Dawon_AUT_LGN_DTL_020000) 작업 때 이 파일에서 구현합니다. 지금은 항상 로그인 전 상태입니다.
export function useAuth() {
  return { user: null, pgmAuth: [], isLoggedIn: false };
}
