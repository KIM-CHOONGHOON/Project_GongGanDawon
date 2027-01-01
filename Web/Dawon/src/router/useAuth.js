// 로그인 상태 — 공통 인프라 (2026-12-23 구현, 로그인 W_Dawon_AUT_LGN_DTL_020000)
// - Access 토큰은 이 모듈 메모리에만 둡니다(localStorage·sessionStorage 저장 금지). Refresh 토큰은 HttpOnly 쿠키(서버가 관리).
// - 앱을 처음 열면 /refresh 로 로그인 상태를 복원합니다(쿠키가 없으면 로그인 전 상태).
// - 401 이면 api/http.js 가 갱신을 시도하고, 실패하면 로그인 전 상태로 돌립니다.
// - auth:pgm-changed(소켓)를 받으면 socket/socketClient.js 가 refreshSession() 을 불러 메뉴를 새로 받습니다 (2027-01-01, D-60).
// - 2026-12-25(대화방): 소켓 클라이언트가 토큰을 읽는 getAccessToken, 로그아웃 때 연결을 끊는 onSignedOut 추가.
import { useEffect, useSyncExternalStore } from 'react';
import { AUTH_LOGOUT_PATH, http, refreshSession, setAccessTokenProvider, setAuthHandlers } from '../api/http.js';

const LOGGED_OUT = Object.freeze({
  ready: false,
  isLoggedIn: false,
  user: null,
  pgmAuth: [],
  pgmAuthVer: 0,
  mobileVerifyRequiredYn: 'N',
});

let accessToken = null;
let state = LOGGED_OUT;
const listeners = new Set();

function setState(next) {
  state = next;
  listeners.forEach((fn) => fn());
}

function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/** 로그인·가입·갱신 응답을 보관 — data: { accessToken, user, pgmAuth, pgmAuthVer, mobileVerifyRequiredYn } */
export function signIn(data) {
  accessToken = data?.accessToken || null;
  setState({
    ready: true,
    isLoggedIn: !!accessToken,
    user: data?.user ?? null,
    pgmAuth: Array.isArray(data?.pgmAuth) ? data.pgmAuth : [],
    pgmAuthVer: Number(data?.pgmAuthVer) || 0,
    mobileVerifyRequiredYn: data?.mobileVerifyRequiredYn === 'Y' ? 'Y' : 'N',
  });
}

const signedOutListeners = new Set();

/** 로그아웃(로그인 전 상태로 돌아감) 알림 받기 — 소켓 연결 끊기 등. 해제 함수를 돌려줍니다 */
export function onSignedOut(fn) {
  signedOutListeners.add(fn);
  return () => signedOutListeners.delete(fn);
}

/** 지금 Access 토큰 (메모리, 소켓 접속 인증용) */
export function getAccessToken() {
  return accessToken;
}

/** 로그인 전 상태로 (서버 호출 없음) */
function clearSession() {
  const wasLoggedIn = !!accessToken;
  accessToken = null;
  setState({ ...LOGGED_OUT, ready: true });
  if (wasLoggedIn) {
    signedOutListeners.forEach((fn) => {
      try { fn(); } catch { /* 알림 처리기 오류는 무시 */ }
    });
  }
}

/** 로그아웃 — 서버 세션 종료 + 쿠키 삭제. 서버 호출이 실패해도 화면은 로그인 전 상태로 돌립니다 */
export async function signOut() {
  try {
    if (accessToken) await http.post(AUTH_LOGOUT_PATH, {});
  } catch {
    // 이미 끝난 세션 등 — 무시
  } finally {
    clearSession();
  }
}

setAccessTokenProvider(() => accessToken);
setAuthHandlers({
  onRefreshed: (data) => signIn(data),
  onAuthLost: () => clearSession(),
});

// 처음 한 번만 로그인 상태 복원
let restoreStarted = false;
function restoreOnce() {
  if (restoreStarted) return;
  restoreStarted = true;
  refreshSession().catch(() => clearSession());
}

/** 로그인 상태 조회 — { ready, isLoggedIn, user, pgmAuth, pgmAuthVer, mobileVerifyRequiredYn } */
export function useAuth() {
  const snapshot = useSyncExternalStore(subscribe, () => state, () => state);
  useEffect(() => {
    restoreOnce();
  }, []);
  return snapshot;
}
