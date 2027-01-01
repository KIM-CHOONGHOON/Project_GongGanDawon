// Route_W_Dawon_MBR_INV_REG_520000 — 초대 현황 (WEB 관리자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_MBR_INV_REG_520000 (초대 현황).md §3 · 2027-01-01 작성 (D-68)
import { Router } from 'express';
import { ok } from '../../../../../common/response.js';
import { msg } from '../../../../../common/message.js';
import { requireAdmin, requireAuth, requirePgmAuth } from '../../../../../common/auth.js';
import { readPaging, readPeriod, readPick, readReason, readText, readUserId } from '../../../../../common/adminInput.js';
import * as service from '../../../../../services/web/admin/dawon/mbr/Service_W_Dawon_MBR_INV_REG_520000.js';

export const basePath = '/api/web/admin/dawon/mbr/inv/reg/520000';
export const router = Router();
router.use(requireAuth, requireAdmin, requirePgmAuth('W_Dawon_MBR_INV_REG_520000'));
router.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });

/** 3.1 GET /stats — 통계 */
router.get('/stats', async (req, res) => ok(res, await service.getStats({ auth: req.auth, ...(await readPeriod(req.query)) })));

/** 3.2 GET / — 초대 목록 */
router.get('/', async (req, res) => {
  const q = req.query;
  return ok(res, await service.getList({
    auth: req.auth, ...(await readPeriod(q)), inviteTypeCd: await readPick(q.inviteTypeCd, ['FRIEND', 'GROUP'], '유형'), inviteStsCd: await readPick(q.inviteStsCd, ['ISSUED', 'JOINED', 'EXPIRED', 'CANCELED'], '상태'),
    keyword: await readText(q.keyword, '초대한 회원', 50, { required: false }), ...(await readPaging(q)),
  }));
});

/** 3.3 PUT /cancel — 유효한 초대 모두 취소 */
router.put('/cancel', async (req, res) => {
  const b = req.body || {};
  const data = await service.cancelAll({ auth: req.auth, inviterUserId: await readUserId(b.inviterUserId), reasonCn: await readReason(b.reasonCn) });
  return ok(res, data, await msg('MBR_I_0025', data.canceledCnt));
});
