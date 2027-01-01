// 공통 소켓 — 연결 하나. 로그인하면 잇고 로그아웃하면 끊습니다 (경로 /api/socket.io, 채널 ANDROID)
// 화면은 useSocketEvent 로 듣고, 보낼 때는 emitWithAck 로 답을 받습니다.
import { useEffect, useRef, useSyncExternalStore } from 'react';
import { io, type Socket } from 'socket.io-client';
import { API_URL, CHANNEL } from '../lib/config';
import { ApiError, API_CODE, dropSession, getAccessToken, refreshSession } from '../api/http';

const ACK_MS = 8000;
let socket: Socket | null = null;
let connected = false;
const watchers = new Set<() => void>();
const handlers = new Map<string, Set<(p: any) => void>>(); // 연결이 바뀌어도 화면의 구독은 그대로
const setConnected = (v: boolean) => { if (connected !== v) { connected = v; watchers.forEach((f) => f()); } };

/** 토큰을 새로 받아 다시 이음. 세션이 끝났으면 갱신이 로그아웃으로 처리 */
function renew(s: Socket) {
  refreshSession().then(() => { if (socket === s) s.connect(); }).catch((e) => {
    if (e instanceof ApiError && e.code === API_CODE.UNAUTHORIZED) return;
    setTimeout(() => { if (socket === s) renew(s); }, 5000);
  });
}

export function openSocket(onForcedLogout: (reasonCd: string) => void): void {
  if (socket) { if (!socket.connected && !socket.active) socket.connect(); return; }
  const s = io(API_URL, { path: '/api/socket.io', transports: ['websocket'], auth: (cb) => cb({ token: getAccessToken(), channel: CHANNEL }), reconnectionDelayMax: 15000 });
  s.on('connect', () => setConnected(true));
  s.on('disconnect', (reason) => { setConnected(false); if (reason === 'io server disconnect' && socket === s) renew(s); });
  s.on('connect_error', () => { setConnected(false); if (!s.active && socket === s) renew(s); }); // 통신 문제(active)면 알아서 다시 이음
  s.on('auth:logout', (p?: { reasonCd?: string }) => { void dropSession(); onForcedLogout(p?.reasonCd ?? ''); });
  s.on('auth:pgm-changed', () => { setTimeout(() => { refreshSession().catch(() => {}); }, Math.random() * 2000); });
  s.onAny((event: string, p: unknown) => handlers.get(event)?.forEach((f) => f(p)));
  socket = s;
}
export function closeSocket(): void {
  socket?.removeAllListeners();
  socket?.disconnect();
  socket = null;
  setConnected(false);
}

export type Ack<T> = { ok: true; data: T } | { ok: false; error: string; reason: string | null; message: string };
/** 보내고 답 받기 — 끊겼거나 8초 안에 답이 없으면 ok:false */
export function emitWithAck<T>(event: string, payload: unknown): Promise<Ack<T>> {
  const s = socket;
  if (!s?.connected) return Promise.resolve({ ok: false, error: 'OFFLINE', reason: null, message: '연결이 끊겨 보내지 못했습니다' });
  return new Promise((resolve) => {
    s.timeout(ACK_MS).emit(event, payload, (err: unknown, res?: Ack<T>) => resolve(err || !res ? { ok: false, error: 'TIMEOUT', reason: null, message: '답이 없어 보내지 못했습니다' } : res));
  });
}
export const emitOnly = (event: string, payload: unknown) => { if (socket?.connected) socket.emit(event, payload); };

/** 이벤트 듣기 — 화면이 사라지면 저절로 해제 */
export function useSocketEvent<T = any>(events: string | string[], fn: (p: T) => void): void {
  const ref = useRef(fn);
  ref.current = fn;
  const key = Array.isArray(events) ? events.join(',') : events;
  useEffect(() => {
    const run = (p: T) => ref.current(p);
    const names = key.split(',');
    names.forEach((n) => { if (!handlers.has(n)) handlers.set(n, new Set()); handlers.get(n)?.add(run); });
    return () => names.forEach((n) => handlers.get(n)?.delete(run));
  }, [key]);
}
export const useSocketConnected = () => useSyncExternalStore((f) => { watchers.add(f); return () => watchers.delete(f); }, () => connected, () => connected);
