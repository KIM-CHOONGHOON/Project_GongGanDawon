// Route_W_Dawon_AUT_LGN_DTL_520000 — 로그인 이력 조회·잠금 해제 (WEB 관리자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_AUT_LGN_DTL_520000 (로그인 이력 조회·잠금 해제).md §3 · 2027-01-01 작성 (D-66)
import { Router } from 'express';
import { ok } from '../../../../../common/response.js';
import { msg } from '../../../../../common/message.js';
import { requireAdmin, requireAuth, requirePgmAuth } from '../../../../../common/auth.js';
import { readPick, readReason, readUserId, readUserSearch } from '../../../../../common/adminInput.js';
import * as service from '../../../../../services/web/admin/dawon/aut/Service_W_Dawon_AUT_LGN_DTL_520000.js';

export const basePath = '/api/web/admin/dawon/aut/lgn/dtl/520000';
export const router = Router();
router.use(requireAuth, requireAdmin, requirePgmAuth('W_Dawon_AUT_LGN_DTL_520000'));
router.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });

/** 3.1 POST /users/search — 회원 검색 (이메일·휴대전화는 본문으로만) */
router.post('/users/search', async (req, res) => {
  const b = req.body || {};
  return ok(res, await service.searchUsers({ auth: req.auth, ...(await readUserSearch(b)), lockYn: (await readPick(b.lockYn, ['Y', 'N'], '잠금 여부')) ?? 'N' }));
});

/** 3.2 GET /sessions — 로그인 이력 */
router.get('/sessions', async (req, res) => ok(res, await service.getSessions({ auth: req.auth, userId: await readUserId(req.query.userId) })));

/** 3.3 PUT /unlock — 잠금 해제 */
router.put('/unlock', async (req, res) => {
  const b = req.body || {};
  return ok(res, await service.unlock({ auth: req.auth, userId: await readUserId(b.userId), reasonCn: await readReason(b.reasonCn) }), await msg('AUT_I_0011'));
});
