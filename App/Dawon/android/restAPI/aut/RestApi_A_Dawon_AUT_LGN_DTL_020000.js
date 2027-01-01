// RestApi_A_Dawon_AUT_LGN_DTL_020000 — 로그인 (안드로이드, 2027-01-01 D-72)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_AUT_LGN_DTL_020000 (로그인).md §3
// 입력 확인과 응답 형식. 이메일·비밀번호·토큰은 요청 본문으로만 받고 로그에 남기지 않습니다. 갱신 토큰은 앱이 Keystore 에 보관합니다.
import { AppError, badInput, bodyOf, CODE, msg, ok, readAppDevice, textOf } from '../../backend/kit.js';
import * as service from '../../service/aut/Service_A_Dawon_AUT_LGN_DTL_020000.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const view = (r) => ({ accessToken: r.accessToken, refreshToken: r.refreshToken, user: r.user, mobileVerifyRequiredYn: r.mobileVerifyRequiredYn, pgmAuth: r.pgmAuth, pgmAuthVer: r.pgmAuthVer });

/** 3.1 로그인 */
export async function login(req, res) {
  const b = bodyOf(req);
  const email = typeof b.email === 'string' ? b.email.trim().toLowerCase() : '';
  const password = typeof b.password === 'string' ? b.password : '';
  if (!email || email.length > 100 || !EMAIL_RE.test(email) || !password || password.length > 128) throw await badInput('AUT_E_0027');
  const revokeSessionId = b.revokeSessionId || null;
  if (revokeSessionId !== null && (typeof revokeSessionId !== 'string' || !/^SS\d{12}$/.test(revokeSessionId))) {
    throw new AppError(CODE.BAD_REQUEST, await msg('AUT_E_0025'), { detailCd: 'REVOKE_SESSION_INVALID' });
  }
  const device = readAppDevice(b.device);
  if (!device) throw await badInput('COM_E_0003', '기기 정보');
  return ok(res, view(await service.login({ email, password, device, revokeSessionId, ip: req.ip })));
}

/** 3.2 토큰 갱신 */
export async function refresh(req, res) {
  const b = bodyOf(req);
  if (typeof b.refreshToken !== 'string' || !/^[A-Za-z0-9_-]{20,100}$/.test(b.refreshToken)) {
    throw new AppError(CODE.UNAUTHORIZED, await msg('AUT_E_0033'), { detailCd: 'NO_REFRESH' });
  }
  return ok(res, view(await service.refresh({ refreshToken: b.refreshToken, pushToken: textOf(b.pushToken, 512), ip: req.ip })));
}

/** 3.3 로그아웃 */
export async function logout(req, res) {
  await service.logout(req.auth);
  return ok(res, {});
}
