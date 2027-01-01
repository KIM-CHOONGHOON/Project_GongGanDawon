// 공통 API 호출기 — 공통 인프라 (응답 { success, code, message, data }, 토큰 첨부·갱신)
// 개인정보(이메일·번호·비밀번호·인증번호)와 토큰은 body 로만 보내고 로그에 남기지 않습니다.
import { API_ROOT, API_URL } from '../lib/config';
import { readSecure, removeSecure, writeSecure } from '../lib/secure';

export const API_CODE = { OK: '0000', BAD_REQUEST: '4000', UNAUTHORIZED: '4010', FORBIDDEN: '4030', NOT_FOUND: '4040', CONFLICT: '4090', SERVER_ERROR: '5000', NETWORK: 'NETWORK' } as const;

export class ApiError extends Error {
  code: string;
  data: Record<string, any> | null;
  detailCd: string | null;
  constructor(code: string, message: string, data: Record<string, any> | null = null) {
    super(message || '요청을 처리하지 못했습니다.');
    this.name = 'ApiError';
    this.code = code;
    this.data = data;
    this.detailCd = data?.detailCd ?? null;
  }
}
/** 화면에 보일 오류 글 */
export const errorText = (e: unknown) => (e instanceof ApiError ? e.message : '잠시 후 다시 시도해 주세요.');

export type User = { userNm: string; userRoleCd: string; userTypeCd: string };
export type Session = { accessToken: string; refreshToken: string; user: User; mobileVerifyRequiredYn: 'Y' | 'N'; pgmAuth: string[] };

const REFRESH_KEY = 'dawon.refreshToken';
const AUTH = `${API_ROOT}/aut/lgn/dtl/020000`;
const TIMEOUT_MS = 15000;
const UPLOAD_MS = 180000; // 파일 올리기

let accessToken: string | null = null; // 접근 토큰은 메모리에만
let listeners: { onSession: (s: Session) => void; onLost: () => void; onOnline: (ok: boolean) => void } = { onSession: () => {}, onLost: () => {}, onOnline: () => {} };
export const setAuthListeners = (l: typeof listeners) => { listeners = l; };
export const getAccessToken = () => accessToken;

/** 로그인·가입·갱신 결과 보관 — 갱신 토큰을 먼저 저장한 뒤 화면에 알립니다 */
export async function keepSession(s: Session): Promise<void> {
  await writeSecure(REFRESH_KEY, s.refreshToken);
  accessToken = s.accessToken;
  listeners.onSession(s);
}
export async function dropSession(): Promise<void> {
  accessToken = null;
  await removeSecure(REFRESH_KEY);
  listeners.onLost();
}
/** 가입 직후 — 받은 갱신 토큰으로 로그인 상태와 허용 화면을 바로 받음 */
export async function adoptRefreshToken(refreshToken: string): Promise<Session> {
  await writeSecure(REFRESH_KEY, refreshToken);
  return refreshSession();
}
export const hasSavedSession = async () => Boolean(await readSecure(REFRESH_KEY));

let refreshing: Promise<Session> | null = null;
/** 토큰 갱신 — 동시에 여러 번 불러도 요청은 한 번. 통신 오류로는 로그아웃하지 않습니다 */
export function refreshSession(): Promise<Session> {
  refreshing ??= (async () => {
    const saved = await readSecure(REFRESH_KEY);
    if (!saved) {
      await dropSession();
      throw new ApiError(API_CODE.UNAUTHORIZED, '로그인이 필요합니다.');
    }
    const ask = () => send<Session>('POST', `${AUTH}/refresh`, { refreshToken: saved }, null);
    try {
      // 응답만 못 받은 경우 서버가 2분 안에는 같은 토큰으로 다시 발급합니다
      const s = await ask().catch((e) => { if (e instanceof ApiError && e.code === API_CODE.NETWORK) return ask(); throw e; });
      await keepSession(s);
      return s;
    } catch (e) {
      if (e instanceof ApiError && e.code === API_CODE.UNAUTHORIZED) await dropSession();
      throw e;
    }
  })().finally(() => { refreshing = null; });
  return refreshing;
}

/** 파일 올리기 — Expo 의 fetch 는 파일을 모두 메모리에 올리므로, 디스크에서 바로 보내는 XHR 을 씀 */
function sendForm(url: string, form: FormData, token: string | null): Promise<any> {
  return new Promise((resolve, reject) => {
    const x = new XMLHttpRequest();
    x.open('POST', url);
    x.timeout = UPLOAD_MS;
    x.setRequestHeader('Accept', 'application/json');
    if (token) x.setRequestHeader('Authorization', `Bearer ${token}`);
    x.onload = () => { try { resolve(JSON.parse(x.responseText)); } catch (e) { reject(e); } };
    x.onerror = reject;
    x.ontimeout = reject;
    x.send(form);
  });
}

async function send<T>(method: string, path: string, body: unknown, token: string | null): Promise<T> {
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), TIMEOUT_MS);
  let payload: any;
  try {
    const res = body instanceof FormData ? { json: () => sendForm(API_URL + path, body, token) } : await fetch(API_URL + path, {
      method,
      headers: { Accept: 'application/json', ...(body === undefined ? {} : { 'Content-Type': 'application/json' }), ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: ac.signal,
    });
    payload = await res.json();
  } catch {
    listeners.onOnline(false);
    throw new ApiError(API_CODE.NETWORK, '인터넷 연결을 확인해 주세요.');
  } finally {
    clearTimeout(timer);
  }
  listeners.onOnline(true);
  if (payload?.success !== true) throw new ApiError(payload?.code ?? API_CODE.SERVER_ERROR, payload?.message ?? '', payload?.data ?? null);
  return payload.data as T;
}

type Query = Record<string, string | number | null | undefined>;
const withQuery = (path: string, q?: Query) => {
  const s = Object.entries(q ?? {}).filter(([, v]) => v !== undefined && v !== null && v !== '').map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`).join('&');
  return s ? `${path}?${s}` : path;
};

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const token = accessToken;
  try {
    return await send<T>(method, path, body, token);
  } catch (e) {
    if (!token || path === AUTH || !(e instanceof ApiError) || e.code !== API_CODE.UNAUTHORIZED) throw e;
    const s = await refreshSession();
    return send<T>(method, path, body, s.accessToken);
  }
}

export const http = {
  get: <T>(path: string, query?: Query) => request<T>('GET', withQuery(API_ROOT + path, query)),
  post: <T>(path: string, body: unknown = {}) => request<T>('POST', API_ROOT + path, body),
  put: <T>(path: string, body: unknown = {}) => request<T>('PUT', API_ROOT + path, body),
  /** 파일 올리기 (multipart) */
  upload: <T>(path: string, query: Query, form: FormData) => request<T>('POST', withQuery(API_ROOT + path, query), form),
  /** 로그인해야 볼 수 있는 파일의 주소와 머리글 — 토큰은 주소에 넣지 않습니다 */
  fileSource: (path: string, query: Query) => ({ uri: API_URL + withQuery(API_ROOT + path, query), headers: { Authorization: `Bearer ${accessToken ?? ''}` } }),
};
