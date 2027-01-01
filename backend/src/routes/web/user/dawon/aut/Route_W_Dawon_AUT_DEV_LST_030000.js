// Route_W_Dawon_AUT_DEV_LST_030000 — 로그인 기기 관리 (WEB 일반 사용자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_AUT_DEV_LST_030000 (로그인 기기 관리).md §3 · 2027-01-01 작성 (D-62)
// 본인 계정 보호 기능이라 requireAuth 만 적용하고 화면 권한(requirePgmAuth)으로 막지 않습니다. 본인 세션만 다룹니다.
import { Router } from 'express';
import { ok } from '../../../../../common/response.js';
import { badInput } from '../../../../../common/message.js';
import { requireAuth } from '../../../../../common/auth.js';
import * as service from '../../../../../services/web/user/dawon/aut/Service_W_Dawon_AUT_DEV_LST_030000.js';

export const basePath = '/api/web/dawon/aut/dev/lst/030000';
export const router = Router();

router.use(requireAuth);

/** 3.1 GET / — 로그인 기기·비밀번호 이력 */
router.get('/', async (req, res) => {
  res.set('Cache-Control', 'no-store');
  return ok(res, await service.getDevices(req.auth));
});

/** 3.2 PUT /logout — 다른 기기 로그아웃 */
router.put('/logout', async (req, res) => {
  const ids = Array.isArray(req.body?.sessionIds) ? [...new Set(req.body.sessionIds)] : [];
  if (!ids.length || ids.length > 20 || ids.some((id) => typeof id !== 'string' || !/^SS\d{12}$/.test(id))) throw await badInput('AUT_E_0025');
  return ok(res, await service.logoutDevices({ ...req.auth, sessionIds: ids }));
});
