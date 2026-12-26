// 공통 API 호출기 — 공간다원 Web (Web/Dawon) 공통 인프라
// 화면별 api 파일({FE_ID}.api.js)이 이 모듈만 써서 자기 API를 부릅니다. 업무 로직은 두지 않습니다.
// 응답 형식: { success, code, message, data } (PROJECT_GUIDE.md §7)
// 개인정보(이메일·휴대전화·비밀번호·인증번호)는 반드시 body 로만 보냅니다. query 에 넣지 않습니다.

const BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

/** 공통 응답 코드 */
export const API_CODE = {
  OK: '0000',
  BAD_REQUEST: '4000',
  UNAUTHORIZED: '4010',
  FORBIDDEN: '4030',
  NOT_FOUND: '4040',
  CONFLICT: '4090',
  SERVER_ERROR: '5000',
};

/** API 실패 (success=false 또는 네트워크·형식 오류) */
export class ApiError extends Error {
  constructor({ code, message, data, status }) {
    super(message || '요청을 처리하지 못했습니다.');
    this.name = 'ApiError';
    this.code = code || API_CODE.SERVER_ERROR;
    this.data = data ?? null;
    this.status = status ?? 0;
    // 상세 코드(예: SMS_DISABLED)는 data.detailCd 로 받습니다.
    this.detailCd = data && typeof data === 'object' ? data.detailCd ?? null : null;
  }
}

// Access 토큰 공급자 — 로그인 기능(router/useAuth.js)이 연결합니다. 토큰은 메모리에만 둡니다.
let accessTokenProvider = () => null;
export function setAccessTokenProvider(fn) {
  accessTokenProvider = typeof fn === 'function' ? fn : () => null;
}

// ---------------------------------------------------------------------
// 토큰 갱신 (2026-12-23, 로그인 W_Dawon_AUT_LGN_DTL_020000 MD §1 동작 규칙)
// 401(4010) 응답을 받으면 로그인 BE 의 /refresh 를 한 번 부르고(HttpOnly 쿠키), 성공하면 원래 요청을 다시 보냅니다.
// 갱신 결과는 router/useAuth.js 가 등록한 처리기로 넘깁니다.
// ---------------------------------------------------------------------
export const AUTH_REFRESH_PATH = '/api/web/dawon/aut/lgn/dtl/020000/refresh';
export const AUTH_LOGOUT_PATH = '/api/web/dawon/aut/lgn/dtl/020000/logout';
const AUTH_BASE_PATH = '/api/web/dawon/aut/lgn/dtl/020000';

let authHandlers = { onRefreshed: () => {}, onAuthLost: () => {} };
export function setAuthHandlers(handlers) {
  authHandlers = { ...authHandlers, ...handlers };
}

let refreshInFlight = null;
const wait = (ms) => new Promise((resolve) => { setTimeout(resolve, ms); });

/** Refresh 쿠키로 새 Access 토큰을 받습니다 (동시에 여러 번 불러도 요청은 1번). 실패하면 ApiError */
export function refreshSession() {
  if (!refreshInFlight) {
    refreshInFlight = (async () => {
      try {
        let data;
        try {
          data = await request('POST', AUTH_REFRESH_PATH, { body: {}, skipAuthRetry: true });
        } catch (err) {
          // 다른 탭이 방금 갱신한 경우: 새 쿠키로 한 번 더 시도
          if (err instanceof ApiError && err.detailCd === 'REFRESH_RACE') {
            await wait(400);
            data = await request('POST', AUTH_REFRESH_PATH, { body: {}, skipAuthRetry: true });
          } else {
            throw err;
          }
        }
        authHandlers.onRefreshed(data);
        return data;
      } catch (err) {
        if (err instanceof ApiError && err.code === API_CODE.UNAUTHORIZED) authHandlers.onAuthLost();
        throw err;
      } finally {
        refreshInFlight = null;
      }
    })();
  }
  return refreshInFlight;
}

function buildQuery(query) {
  if (!query) return '';
  const params = new URLSearchParams();
  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') params.append(key, String(value));
  });
  const text = params.toString();
  return text ? `?${text}` : '';
}

/**
 * 공통 요청
 * @param {'GET'|'POST'|'PUT'} method
 * @param {string} path  예: '/api/web/dawon/hom/plt/lst/010000'
 * @param {{ query?: object, body?: object|FormData, signal?: AbortSignal, responseType?: 'json'|'blob', headers?: object }} [options]
 *   headers 는 추가 요청 헤더입니다(예: 배송 화면의 X-Company-Id, 2026-12-26).
 *   body 가 FormData 면 multipart 로 보냅니다(파일 업로드, 2026-12-25).
 *   responseType 'blob' 이면 성공 응답을 Blob 으로 돌려줍니다(로그인이 필요한 이미지 미리보기, 2026-12-25).
 * @returns {Promise<any>} 성공 시 data (blob 이면 Blob)
 */
export async function request(method, path, { query, body, signal, skipAuthRetry = false, responseType = 'json', headers: extraHeaders } = {}) {
  const isForm = typeof FormData !== 'undefined' && body instanceof FormData;
  const headers = { ...extraHeaders, Accept: responseType === 'blob' ? '*/*' : 'application/json' };
  if (body !== undefined && !isForm) headers['Content-Type'] = 'application/json';
  const token = accessTokenProvider();
  if (token) headers.Authorization = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(`${BASE_URL}${path}${buildQuery(query)}`, {
      method,
      headers,
      body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
      credentials: 'include', // Refresh 토큰 HttpOnly 쿠키
      signal,
    });
  } catch (err) {
    if (err && err.name === 'AbortError') throw err;
    throw new ApiError({ code: API_CODE.SERVER_ERROR, message: '서버에 연결할 수 없습니다.' });
  }

  if (responseType === 'blob' && response.ok) return response.blob();

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    throw new ApiError({ code: API_CODE.SERVER_ERROR, message: '응답을 읽을 수 없습니다.', status: response.status });
  }

  if (!payload || payload.success !== true) {
    // 토큰을 보냈는데 401 이면 한 번 갱신 후 다시 요청 (로그인·갱신 API 자체는 제외)
    if (
      !skipAuthRetry &&
      token &&
      payload?.code === API_CODE.UNAUTHORIZED &&
      path !== AUTH_BASE_PATH &&
      path !== AUTH_REFRESH_PATH
    ) {
      await refreshSession();
      return request(method, path, { query, body, signal, skipAuthRetry: true, responseType, headers: extraHeaders });
    }
    throw new ApiError({
      code: payload?.code,
      message: payload?.message,
      data: payload?.data,
      status: response.status,
    });
  }
  return payload.data;
}

export const http = {
  get: (path, options) => request('GET', path, options),
  post: (path, body, options) => request('POST', path, { ...options, body }),
  put: (path, body, options) => request('PUT', path, { ...options, body }),
  /** 로그인이 필요한 파일(이미지 등)을 Blob 으로 받기 */
  blob: (path, options) => request('GET', path, { ...options, responseType: 'blob' }),
};
