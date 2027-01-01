// 소켓 클라이언트 — 공통 인프라 (PROJECT_GUIDE.md §8, .claude/rules/02 §1) · 2026-12-25 작성 (대화방 CHT_ROM)
// - 앱 전체에서 연결 하나만 씁니다. 화면은 useEffect 안에서 이벤트를 구독하고 정리할 때 해제합니다.
// - 접속 인증은 메모리의 Access 토큰(router/useAuth.js)으로 하고, 만료·세션 종료면 /refresh 후 다시 붙습니다.
// - 로그아웃하면 연결을 끊습니다(다음 로그인 회원에게 이전 회원의 이벤트가 가지 않게).
import { useSyncExternalStore } from 'react';
import { io } from 'socket.io-client';
import { refreshSession } from '../api/http.js';
import { getAccessToken, onSignedOut } from '../router/useAuth.js';

const SOCKET_PATH = '/api/socket.io';
const ACK_TIMEOUT_MS = 8000;

let socket = null;
let status = 'idle'; // idle | connecting | connected | disconnected
const statusListeners = new Set();
let refreshing = false;
let pgmTimer = null;

function setStatus(next) {
  if (status === next) return;
  status = next;
  statusListeners.forEach((fn) => fn());
}

async function refreshAndReconnect() {
  if (refreshing || !socket) return;
  refreshing = true;
  try {
    await refreshSession();
    if (socket && getAccessToken()) socket.connect();
  } catch {
    setStatus('disconnected'); // 로그인이 끝남 — useAuth 가 로그인 전 상태로 돌립니다
  } finally {
    refreshing = false;
  }
}

function create() {
  const s = io({
    path: SOCKET_PATH,
    autoConnect: false,
    transports: ['websocket', 'polling'],
    // 접속·재접속 때마다 지금 토큰을 읽습니다
    auth: (cb) => cb({ token: getAccessToken() || '', channel: 'WEB' }),
  });
  s.on('connect', () => setStatus('connected'));
  s.on('disconnect', (reason) => {
    setStatus('disconnected');
    // 서버가 끊은 경우(세션 재확인 실패)는 자동 재접속이 없으므로 토큰을 새로 받아 다시 붙습니다
    if (reason === 'io server disconnect' && getAccessToken()) refreshAndReconnect();
  });
  s.on('connect_error', (err) => {
    setStatus('disconnected');
    const detailCd = err?.data?.detailCd;
    if (['TOKEN_EXPIRED', 'TOKEN_INVALID', 'NO_TOKEN', 'SESSION_ENDED'].includes(detailCd)) refreshAndReconnect();
  });
  // 화면 권한·회원 구분이 바뀜 → 토큰을 갱신해 메뉴를 새로 받음 (2027-01-01, D-60)
  // 같은 구분의 회원이 한꺼번에 받으므로 2초 안에서 나눠 부릅니다
  s.on('auth:pgm-changed', () => {
    clearTimeout(pgmTimer);
    pgmTimer = setTimeout(() => { if (getAccessToken()) refreshSession().catch(() => {}); }, Math.random() * 2000);
  });
  // 비밀번호 변경·다른 기기에서 로그아웃 (2027-01-01, D-62) → 갱신을 시도해 세션이 끝난 것을 확인하고 바로 로그인 전 상태로
  s.on('auth:logout', () => { refreshSession().catch(() => {}); });
  s.io.on('reconnect_attempt', () => setStatus('connecting'));
  return s;
}

/** 소켓 연결 가져오기 — 로그인 상태에서만 연결합니다 */
export function getSocket() {
  if (!socket) socket = create();
  if (!socket.connected && !socket.active && getAccessToken()) {
    setStatus('connecting');
    socket.connect();
  }
  return socket;
}

/** 이벤트를 보내고 응답(ack)을 받습니다 — { ok, data } 또는 { ok:false, error, reason, message } */
export function emitWithAck(event, payload) {
  const s = getSocket();
  return new Promise((resolve) => {
    if (!s.connected) {
      resolve({ ok: false, error: 'OFFLINE', reason: null, message: '연결이 끊겨 보내지 못했습니다.' });
      return;
    }
    s.timeout(ACK_TIMEOUT_MS).emit(event, payload, (err, res) => {
      if (err) resolve({ ok: false, error: 'TIMEOUT', reason: null, message: '응답이 없어 보내지 못했습니다.' });
      else resolve(res ?? { ok: false, error: '5000', reason: null, message: '응답 형식이 올바르지 않습니다.' });
    });
  });
}

/** 연결 끊기 (로그아웃) */
export function disconnectSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
  setStatus('idle');
}

onSignedOut(disconnectSocket);

/** 연결 상태 — 'idle' | 'connecting' | 'connected' | 'disconnected' */
export function useSocketStatus() {
  return useSyncExternalStore(
    (fn) => { statusListeners.add(fn); return () => statusListeners.delete(fn); },
    () => status,
    () => status,
  );
}
