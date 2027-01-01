// Route_W_Dawon_AUT_LGN_DTL_020000 — 로그인 (WEB 일반 사용자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_AUT_LGN_DTL_020000 (로그인).md §3
// 공개(로그인 전) API + 요청 한도. 로그아웃만 requireAuth. 화면 권한(requirePgmAuth)은 AUT 공개 API라 적용하지 않습니다.
// 이메일·비밀번호는 요청 본문으로만 받고, Refresh 토큰은 HttpOnly 쿠키로만 주고받습니다(WEB, 기기 유형 PC 고정).
// 문구는 TB_MESSAGE_MASTER 에서 읽고, 화면이 구분에 쓰는 detailCd 는 그대로 둡니다(2027-01-01, D-62).
// 2026-12-23 작성: 3.1 POST /, 3.2 POST /refresh, 3.3 POST /logout.
import { Router } from 'express';
import { AppError, CODE, ok } from '../../../../../common/response.js';
import { badInput, msg } from '../../../../../common/message.js';
import { rateLimit } from '../../../../../common/rateLimit.js';
import {
  clearRefreshCookie,
  readRefreshCookie,
  requireAuth,
  setRefreshCookie,
} from '../../../../../common/auth.js';
import * as service from '../../../../../services/web/user/dawon/aut/Service_W_Dawon_AUT_LGN_DTL_020000.js';

export const basePath = '/api/web/dawon/aut/lgn/dtl/020000';
export const router = Router();

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DEVICE_UUID_RE = /^[A-Za-z0-9-]{8,64}$/;
const SESSION_ID_RE = /^SS\d{12}$/;
const REFRESH_TOKEN_RE = /^[A-Za-z0-9_-]{20,100}$/;

function readBody(req) {
  return req.body && typeof req.body === 'object' ? req.body : {};
}

function shortText(value, max) {
  return typeof value === 'string' && value.trim() ? value.trim().slice(0, max) : null;
}

/** 로그인 응답 본문 (Refresh 원문은 쿠키로만) */
function toResponse(result) {
  return {
    accessToken: result.accessToken,
    user: result.user,
    mobileVerifyRequiredYn: result.mobileVerifyRequiredYn,
    pgmAuth: result.pgmAuth,
    pgmAuthVer: result.pgmAuthVer,
  };
}

/** 3.1 POST / — 로그인 (IP당 분당 10회·하루 100회) */
router.post(
  '/',
  rateLimit({ name: 'LGN_LOGIN_MIN', limit: 10, windowMs: 60 * 1000 }),
  rateLimit({ name: 'LGN_LOGIN_DAY', limit: 100, windowMs: 24 * 60 * 60 * 1000 }),
  async (req, res) => {
    const body = readBody(req);
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';
    if (!email || email.length > 100 || !EMAIL_RE.test(email) || !password || password.length > 128) {
      throw await badInput('AUT_E_0027');
    }

    const revokeSessionId = typeof body.revokeSessionId === 'string' && body.revokeSessionId
      ? body.revokeSessionId
      : null;
    if (revokeSessionId && !SESSION_ID_RE.test(revokeSessionId)) {
      throw new AppError(CODE.BAD_REQUEST, await msg('AUT_E_0025'), { detailCd: 'REVOKE_SESSION_INVALID' });
    }

    // WEB 은 기기 유형을 서버가 PC 로 고정합니다
    const d = body.device && typeof body.device === 'object' ? body.device : {};
    const deviceUuid = typeof d.deviceUuid === 'string' && DEVICE_UUID_RE.test(d.deviceUuid) ? d.deviceUuid : null;
    if (!deviceUuid) throw await badInput('COM_E_0003', '기기 정보');
    const device = {
      deviceTypeCd: 'PC',
      deviceUuid,
      deviceNm: shortText(d.deviceNm, 100),
      osNm: shortText(d.osNm, 50),
      appVer: shortText(d.appVer, 20),
      pushToken: shortText(d.pushToken, 512),
    };

    const result = await service.login({ email, password, device, revokeSessionId, ip: req.ip });
    setRefreshCookie(res, result.refreshToken);
    res.set('Cache-Control', 'no-store');
    return ok(res, toResponse(result));
  },
);

/** 3.2 POST /refresh — 토큰 갱신 (쿠키의 Refresh, IP당 분당 60회) */
router.post(
  '/refresh',
  rateLimit({ name: 'LGN_REFRESH', limit: 60, windowMs: 60 * 1000 }),
  async (req, res) => {
    res.set('Cache-Control', 'no-store');
    const refreshToken = readRefreshCookie(req);
    if (!refreshToken || !REFRESH_TOKEN_RE.test(refreshToken)) {
      throw new AppError(CODE.UNAUTHORIZED, await msg('AUT_E_0033'), { detailCd: 'NO_REFRESH' });
    }
    const pushToken = shortText(readBody(req).pushToken, 512);
    try {
      const result = await service.refresh({ refreshToken, pushToken, ip: req.ip });
      setRefreshCookie(res, result.refreshToken);
      return ok(res, toResponse(result));
    } catch (err) {
      // 끝난 세션의 쿠키는 지웁니다 (탭 동시 갱신은 그대로 둠)
      if (err instanceof AppError && err.code === CODE.UNAUTHORIZED && err.detailCd !== 'REFRESH_RACE') {
        clearRefreshCookie(res);
      }
      throw err;
    }
  },
);

/** 3.3 POST /logout — 로그아웃 (requireAuth) */
router.post('/logout', requireAuth, async (req, res) => {
  await service.logout({ userId: req.auth.userId, sessionId: req.auth.sessionId });
  clearRefreshCookie(res);
  res.set('Cache-Control', 'no-store');
  return ok(res, {});
});
