// 공통 응답 형식 — 공통 인프라 (PROJECT_GUIDE.md §7)
// 성공·실패 모두 { success, code, message, data } 로 응답합니다.
// 상세 코드(예: SMS_DISABLED)는 data.detailCd 로 내려 화면(api/http.js)이 구분합니다.

export const CODE = {
  OK: '0000',
  BAD_REQUEST: '4000',
  UNAUTHORIZED: '4010',
  FORBIDDEN: '4030',
  NOT_FOUND: '4040',
  CONFLICT: '4090',
  SERVER_ERROR: '5000',
};

const HTTP_STATUS = {
  [CODE.OK]: 200,
  [CODE.BAD_REQUEST]: 400,
  [CODE.UNAUTHORIZED]: 401,
  [CODE.FORBIDDEN]: 403,
  [CODE.NOT_FOUND]: 404,
  [CODE.CONFLICT]: 409,
  [CODE.SERVER_ERROR]: 500,
};

const DEFAULT_MESSAGE = {
  [CODE.BAD_REQUEST]: '입력값을 확인해 주세요.',
  [CODE.UNAUTHORIZED]: '로그인이 필요합니다.',
  [CODE.FORBIDDEN]: '권한이 없습니다.',
  [CODE.NOT_FOUND]: '데이터가 없습니다.',
  [CODE.CONFLICT]: '요청을 처리할 수 없는 상태입니다.',
  [CODE.SERVER_ERROR]: '서버 오류가 발생했습니다.',
};

/** 업무 오류 — Service·Route 에서 throw 하면 errorHandler 가 공통 형식으로 응답 */
export class AppError extends Error {
  constructor(code, message, { detailCd = null, data = null } = {}) {
    super(message || DEFAULT_MESSAGE[code] || DEFAULT_MESSAGE[CODE.SERVER_ERROR]);
    this.name = 'AppError';
    this.code = code;
    this.detailCd = detailCd;
    this.data = data;
  }
}

/** 성공 응답 */
export function ok(res, data = {}, message = '') {
  return res.status(200).json({ success: true, code: CODE.OK, message, data });
}

/** 실패 응답 */
export function fail(res, code, message, { detailCd = null, data = null } = {}) {
  const body = data && typeof data === 'object' ? { ...data } : {};
  if (detailCd) body.detailCd = detailCd;
  return res.status(HTTP_STATUS[code] || 500).json({
    success: false,
    code,
    message: message || DEFAULT_MESSAGE[code] || DEFAULT_MESSAGE[CODE.SERVER_ERROR],
    data: body,
  });
}

/** 없는 경로 */
export function notFoundHandler(req, res) {
  return fail(res, CODE.NOT_FOUND, '요청한 API가 없습니다.');
}

/** 마지막 오류 처리기 — 요청 본문·개인정보를 로그에 남기지 않습니다 */
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err); // 파일을 보내던 중이면 연결만 끊음
  if (err instanceof AppError) {
    return fail(res, err.code, err.message, { detailCd: err.detailCd, data: err.data });
  }
  // JSON 형식 오류, 잘못된 주소 글자(%zz) 등 express 가 던진 입력 오류 (400번대, 2027-01-01 D-69)
  if (err && err.status >= 400 && err.status < 500) {
    return fail(res, CODE.BAD_REQUEST, '요청 형식이 올바르지 않습니다.');
  }
  console.error(`[ERROR] ${req.method} ${req.path}`, err && err.stack ? err.stack : err);
  return fail(res, CODE.SERVER_ERROR);
}
