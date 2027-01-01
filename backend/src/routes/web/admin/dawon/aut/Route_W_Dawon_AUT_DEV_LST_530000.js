// Route_W_Dawon_AUT_DEV_LST_530000 — 회원 기기 조회·강제 로그아웃 (WEB 관리자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_AUT_DEV_LST_530000 (회원 기기 조회·강제 로그아웃).md §3 · 2027-01-01 작성 (D-66)
import { Router } from 'express';
import { ok } from '../../../../../common/response.js';
import { badInput, msg } from '../../../../../common/message.js';
import { requireAdmin, requireAuth, requirePgmAuth } from '../../../../../common/auth.js';
import { readReason, readUserId, readUserSearch } from '../../../../../common/adminInput.js';
import * as service from '../../../../../services/web/admin/dawon/aut/Service_W_Dawon_AUT_DEV_LST_530000.js';

export const basePath = '/api/web/admin/dawon/aut/dev/lst/530000';
export const router = Router();
router.use(requireAuth, requireAdmin, requirePgmAuth('W_Dawon_AUT_DEV_LST_530000'));
router.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });

/** 3.1 POST /users/search — 회원 검색 (이메일·휴대전화는 본문으로만) */
router.post('/users/search', async (req, res) => ok(res, await service.searchUsers({ auth: req.auth, ...(await readUserSearch(req.body || {})) })));

/** 3.2 GET /sessions — 회원 기기 목록 */
router.get('/sessions', async (req, res) => ok(res, await service.getSessions({ auth: req.auth, userId: await readUserId(req.query.userId) })));

/** 3.3 PUT /logout — 강제 로그아웃 */
router.put('/logout', async (req, res) => {
  const b = req.body || {};
  const ids = b.sessionIds;
  if (!Array.isArray(ids) || !ids.length || ids.length > 20 || new Set(ids).size !== ids.length || ids.some((v) => !/^SS\d{12}$/.test(String(v)))) throw await badInput('AUT_E_0025');
  const data = await service.logout({ auth: req.auth, userId: await readUserId(b.userId), sessionIds: ids, reasonCn: await readReason(b.reasonCn) });
  return ok(res, data, await msg('AUT_I_0012', data.revokedCnt));
});
