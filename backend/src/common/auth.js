// 인증 — 공통 인프라 (PROJECT_GUIDE.md §7, docs/Design/10_AUTH_MEMBER.md §7)
// 2026-12-23 작성: Access JWT 발급·Refresh 쿠키 설정.
// 2026-12-23 보강(로그인 W_Dawon_AUT_LGN_DTL_020000): requireAuth, Refresh 쿠키 읽기·지우기, JWT utp(회원 구분) 클레임.
// requireAdmin·requirePgmAuth 는 관리자·권한 화면 작업 때 추가합니다.
import jwt from 'jsonwebtoken';
import { requireEnv } from './env.js';
import { query } from './db.js';
import { AppError, CODE } from './response.js';

export const ACCESS_EXPIRE_SEC = 30 * 60; // Access 30분
export const REFRESH_EXPIRE_DAYS = 90; // Refresh 90일 (사용 시 연장)
export const REFRESH_COOKIE_NM = 'dw_rt';
const REFRESH_COOKIE_PATH = '/api';

/** Access JWT 발급 — 담는 값: USER_ID, SESSION_ID, USER_ROLE_CD, USER_TYPE_CD (개인정보 금지) */
export function signAccessToken({ userId, sessionId, userRoleCd, userTypeCd = 'GENERAL' }) {
  return jwt.sign({ sid: sessionId, role: userRoleCd, utp: userTypeCd }, requireEnv('JWT_SECRET'), {
    subject: userId,
    expiresIn: ACCESS_EXPIRE_SEC,
    algorithm: 'HS256',
  });
}

/** Refresh 토큰 쿠키 (WEB) — HttpOnly·SameSite=Strict, 운영(HTTPS)에서는 Secure */
export function setRefreshCookie(res, refreshToken) {
  res.cookie(REFRESH_COOKIE_NM, refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: REFRESH_COOKIE_PATH,
    maxAge: REFRESH_EXPIRE_DAYS * 24 * 60 * 60 * 1000,
  });
}

/** Refresh 토큰 쿠키 삭제 (로그아웃·재사용 감지) */
export function clearRefreshCookie(res) {
  res.clearCookie(REFRESH_COOKIE_NM, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: REFRESH_COOKIE_PATH,
  });
}

/** 요청 쿠키에서 Refresh 토큰 읽기 (cookie-parser 없이 직접 파싱) */
export function readRefreshCookie(req) {
  const header = req.headers?.cookie;
  if (!header) return null;
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx < 0) continue;
    if (part.slice(0, idx).trim() === REFRESH_COOKIE_NM) {
      const value = part.slice(idx + 1).trim();
      try {
        return decodeURIComponent(value) || null;
      } catch {
        return null;
      }
    }
  }
  return null;
}

// 세션·회원 상태 확인 SQL — 공통 인프라 전용 (화면 Query 와 공유하지 않음)
const SQL_ACTIVE_SESSION = `
SELECT S.SESSION_ID     AS sessionId,
       U.USER_ID        AS userId,
       U.USER_ROLE_CD   AS userRoleCd,
       U.USER_TYPE_CD   AS userTypeCd
  FROM TB_USER_SESSION S
  JOIN TB_USER U
    ON U.USER_ID = S.USER_ID
 WHERE S.SESSION_ID = ?
   AND S.USER_ID = ?
   AND S.SESSION_STS_CD = 'ACTIVE'
   AND S.REFRESH_EXPIRE_DT > NOW()
   AND U.USER_STS_CD = 'ACTIVE'
   AND U.DEL_YN = 'N'
`;

/**
 * requireAuth — JWT(Bearer) + 세션 ACTIVE + 회원 ACTIVE 확인
 * 통과하면 req.auth = { userId, sessionId, userRoleCd, userTypeCd } (역할·구분은 DB 값)
 */
export async function requireAuth(req, res, next) {
  const header = req.headers?.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  if (!token) return next(new AppError(CODE.UNAUTHORIZED, '로그인이 필요합니다.', { detailCd: 'NO_TOKEN' }));

  let payload;
  try {
    payload = jwt.verify(token, requireEnv('JWT_SECRET'), { algorithms: ['HS256'] });
  } catch (err) {
    const detailCd = err && err.name === 'TokenExpiredError' ? 'TOKEN_EXPIRED' : 'TOKEN_INVALID';
    return next(new AppError(CODE.UNAUTHORIZED, '로그인이 필요합니다.', { detailCd }));
  }

  const userId = typeof payload.sub === 'string' ? payload.sub : '';
  const sessionId = typeof payload.sid === 'string' ? payload.sid : '';
  if (!userId || !sessionId) return next(new AppError(CODE.UNAUTHORIZED, '로그인이 필요합니다.', { detailCd: 'TOKEN_INVALID' }));

  try {
    const rows = await query(SQL_ACTIVE_SESSION, [sessionId, userId]);
    if (!rows.length) {
      return next(new AppError(CODE.UNAUTHORIZED, '로그인이 끝났습니다. 다시 로그인해 주세요.', { detailCd: 'SESSION_ENDED' }));
    }
    req.auth = rows[0];
    return next();
  } catch (err) {
    return next(err);
  }
}
