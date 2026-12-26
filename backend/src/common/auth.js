// 인증 — 공통 인프라 (PROJECT_GUIDE.md §7, docs/Design/10_AUTH_MEMBER.md §7)
// 2026-12-23 작성: Access JWT 발급·Refresh 쿠키 설정.
// 2026-12-23 보강(로그인 W_Dawon_AUT_LGN_DTL_020000): requireAuth, Refresh 쿠키 읽기·지우기, JWT utp(회원 구분) 클레임.
// 2026-12-25 보강(직원 전용 홈 W_Dawon_HOM_STF_DSH_030000): requirePgmAuth (요청마다 DB 판정, pgmAuthVer 캐시는 추후).
// 2026-12-25 보강(관리자 화면 SYS_PGM_MNG·MBR_GRP_REG): requireAdmin.
// 2026-12-25 보강(대화방 CHT_ROM, 소켓 서버): verifyAccessToken — requireAuth 와 소켓 접속이 같은 판정을 씁니다.
// 2026-12-26 보강(배송업체 개설·설정 DLV_CMP_REG_070000, D-35): requireCompanyRole.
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
 * verifyAccessToken — Access JWT + 세션 ACTIVE + 회원 ACTIVE 확인
 * 성공하면 { userId, sessionId, userRoleCd, userTypeCd } (역할·구분은 DB 값), 실패하면 AppError(4010) throw
 */
export async function verifyAccessToken(token) {
  if (!token) throw new AppError(CODE.UNAUTHORIZED, '로그인이 필요합니다.', { detailCd: 'NO_TOKEN' });
  let payload;
  try {
    payload = jwt.verify(token, requireEnv('JWT_SECRET'), { algorithms: ['HS256'] });
  } catch (err) {
    const detailCd = err && err.name === 'TokenExpiredError' ? 'TOKEN_EXPIRED' : 'TOKEN_INVALID';
    throw new AppError(CODE.UNAUTHORIZED, '로그인이 필요합니다.', { detailCd });
  }
  const userId = typeof payload.sub === 'string' ? payload.sub : '';
  const sessionId = typeof payload.sid === 'string' ? payload.sid : '';
  if (!userId || !sessionId) throw new AppError(CODE.UNAUTHORIZED, '로그인이 필요합니다.', { detailCd: 'TOKEN_INVALID' });
  const rows = await query(SQL_ACTIVE_SESSION, [sessionId, userId]);
  if (!rows.length) {
    throw new AppError(CODE.UNAUTHORIZED, '로그인이 끝났습니다. 다시 로그인해 주세요.', { detailCd: 'SESSION_ENDED' });
  }
  return rows[0];
}

/**
 * requireAuth — JWT(Bearer) + 세션 ACTIVE + 회원 ACTIVE 확인
 * 통과하면 req.auth = { userId, sessionId, userRoleCd, userTypeCd } (역할·구분은 DB 값)
 */
export async function requireAuth(req, res, next) {
  const header = req.headers?.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  try {
    req.auth = await verifyAccessToken(token);
    return next();
  } catch (err) {
    return next(err);
  }
}

// 화면 권한 판정 SQL — 공통 인프라 전용 (로그인 화면 Query 와 공유하지 않음, 판정 규칙은 같음)
// 회원별 예외(기간 안) + 회원 구분 권한. DENY 가 하나라도 있으면 차단, ALLOW 가 있으면 허용, 행이 없으면 차단.
const SQL_PGM_AUTH = `
SELECT A.AUTH_EFFECT_CD  AS typeEffectCd,
       X.AUTH_EFFECT_CD  AS userEffectCd
  FROM TB_PGM_MGMT M
  LEFT JOIN TB_PGM_AUTH A
    ON A.PGM_ID = M.PGM_ID
   AND A.PGM_TYPE_CD = M.PGM_TYPE_CD
   AND A.USER_TYPE_CD = ?
   AND A.USE_YN = 'Y'
  LEFT JOIN TB_USER_PGM_AUTH X
    ON X.PGM_ID = M.PGM_ID
   AND X.PGM_TYPE_CD = M.PGM_TYPE_CD
   AND X.USER_ID = ?
   AND X.DEL_YN = 'N'
   AND (X.START_DT IS NULL OR X.START_DT <= NOW())
   AND (X.END_DT IS NULL OR X.END_DT > NOW())
 WHERE M.PGM_ID = ?
   AND M.PGM_TYPE_CD = 'FE'
   AND M.PGM_STS_CD = 'ACTIVE'
`;

/**
 * requirePgmAuth(pgmId) — 화면 권한 확인 (requireAuth 뒤에 둡니다, D-24)
 * 판정: DENY 우선 → ALLOW 있으면 통과 → 행이 없으면 4030
 */
export function requirePgmAuth(pgmId) {
  return async function pgmAuthMiddleware(req, res, next) {
    if (!req.auth) return next(new AppError(CODE.UNAUTHORIZED, '로그인이 필요합니다.', { detailCd: 'NO_TOKEN' }));
    try {
      const rows = await query(SQL_PGM_AUTH, [req.auth.userTypeCd, req.auth.userId, pgmId]);
      const effects = rows.flatMap((r) => [r.typeEffectCd, r.userEffectCd]).filter(Boolean);
      if (!effects.length || effects.includes('DENY') || !effects.includes('ALLOW')) {
        return next(new AppError(CODE.FORBIDDEN, '이 화면을 사용할 권한이 없습니다.', { detailCd: 'PGM_FORBIDDEN' }));
      }
      return next();
    } catch (err) {
      return next(err);
    }
  };
}

// 업체 역할 판정 SQL — 공통 인프라 전용 (본인이 수락한 활동 구성원만, D-21)
const SQL_COMPANY_ROLE = `
SELECT M.COMPANY_ID      AS companyId,
       M.COMPANY_ROLE_CD AS companyRoleCd,
       C.COMPANY_STS_CD  AS companyStsCd
  FROM TB_DLV_COMPANY_MBR M
  JOIN TB_DLV_COMPANY C
    ON C.COMPANY_ID = M.COMPANY_ID
   AND C.DEL_YN = 'N'
 WHERE M.COMPANY_ID = ?
   AND M.USER_ID = ?
   AND M.ACTIVE_YN = 'Y'
   AND M.JOIN_STS_CD = 'ACCEPTED'
`;

/**
 * requireCompanyRole(roles, { allowSts }) — 배송업체 역할 확인 (requireAuth 뒤에 둡니다, docs/Design/02_DOMAIN_ROLE.md §5)
 * 헤더 X-Company-Id 의 업체에서 역할이 roles 안에 있어야 통과하고, req.company = { companyId, companyRoleCd, companyStsCd } 를 남깁니다.
 * 업체 상태는 기본 ACTIVE 만 허용하고, 승인 대기 중에도 써야 하는 화면(업체 설정)만 allowSts 로 넓힙니다(D-35).
 */
export function requireCompanyRole(roles, { allowSts = ['ACTIVE'] } = {}) {
  return async function companyRoleMiddleware(req, res, next) {
    if (!req.auth) return next(new AppError(CODE.UNAUTHORIZED, '로그인이 필요합니다.', { detailCd: 'NO_TOKEN' }));
    const companyId = String(req.headers['x-company-id'] || '').trim();
    if (!/^B\d{9}$/.test(companyId)) return next(new AppError(CODE.BAD_REQUEST, '배송업체를 선택해 주세요.', { detailCd: 'NO_COMPANY' }));
    try {
      const [row] = await query(SQL_COMPANY_ROLE, [companyId, req.auth.userId]);
      if (!row || !roles.includes(row.companyRoleCd)) {
        return next(new AppError(CODE.FORBIDDEN, '이 배송업체에서 할 수 없는 작업입니다.', { detailCd: 'COMPANY_FORBIDDEN' }));
      }
      if (!allowSts.includes(row.companyStsCd)) {
        const msg = row.companyStsCd === 'PENDING' ? '승인 대기 중인 배송업체입니다.' : '정지된 배송업체입니다.';
        return next(new AppError(CODE.FORBIDDEN, msg, { detailCd: `COMPANY_${row.companyStsCd}` }));
      }
      req.company = row;
      return next();
    } catch (err) {
      return next(err);
    }
  };
}

/**
 * requireAdmin — 관리자 화면 API 전용 (requireAuth 뒤에 둡니다, docs/Web/README.md §5)
 * 공간다원 직원 관리자만: DB 값 USER_ROLE_CD='ADMIN' 그리고 USER_TYPE_CD='STAFF' (requireAuth 가 DB에서 읽은 값)
 */
export function requireAdmin(req, res, next) {
  if (!req.auth) return next(new AppError(CODE.UNAUTHORIZED, '로그인이 필요합니다.', { detailCd: 'NO_TOKEN' }));
  if (req.auth.userRoleCd !== 'ADMIN' || req.auth.userTypeCd !== 'STAFF') {
    return next(new AppError(CODE.FORBIDDEN, '공간다원 직원 관리자만 사용할 수 있습니다.', { detailCd: 'ADMIN_ONLY' }));
  }
  return next();
}
