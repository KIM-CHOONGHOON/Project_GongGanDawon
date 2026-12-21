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
 * @param {{ query?: object, body?: object, signal?: AbortSignal }} [options]
 * @returns {Promise<any>} 성공 시 data
 */
export async function request(method, path, { query, body, signal } = {}) {
  const headers = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const token = accessTokenProvider();
  if (token) headers.Authorization = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(`${BASE_URL}${path}${buildQuery(query)}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      credentials: 'include', // Refresh 토큰 HttpOnly 쿠키
      signal,
    });
  } catch (err) {
    if (err && err.name === 'AbortError') throw err;
    throw new ApiError({ code: API_CODE.SERVER_ERROR, message: '서버에 연결할 수 없습니다.' });
  }

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    throw new ApiError({ code: API_CODE.SERVER_ERROR, message: '응답을 읽을 수 없습니다.', status: response.status });
  }

  if (!payload || payload.success !== true) {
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
};
