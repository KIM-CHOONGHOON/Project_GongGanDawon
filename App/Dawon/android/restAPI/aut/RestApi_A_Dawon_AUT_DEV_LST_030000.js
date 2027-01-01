// RestApi_A_Dawon_AUT_DEV_LST_030000 — 로그인 기기 관리 (안드로이드, 2027-01-01 D-72)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_AUT_DEV_LST_030000 (로그인 기기 관리).md §3
// 입력 확인과 응답 형식. 본인 세션만 다룹니다.
import { badInput, bodyOf, ok } from '../../backend/kit.js';
import * as service from '../../service/aut/Service_A_Dawon_AUT_DEV_LST_030000.js';

/** 3.1 로그인 기기·비밀번호 이력 */
export async function getDevices(req, res) {
  return ok(res, await service.getDevices(req.auth));
}

/** 3.2 다른 기기 로그아웃 */
export async function logoutDevices(req, res) {
  const b = bodyOf(req);
  const ids = Array.isArray(b.sessionIds) ? [...new Set(b.sessionIds)] : [];
  if (!ids.length || ids.length > 20 || ids.some((id) => typeof id !== 'string' || !/^SS\d{12}$/.test(id))) throw await badInput('AUT_E_0025');
  return ok(res, await service.logoutDevices({ ...req.auth, sessionIds: ids }));
}
