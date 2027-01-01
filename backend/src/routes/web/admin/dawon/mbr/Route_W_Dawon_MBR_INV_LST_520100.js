// Route_W_Dawon_MBR_INV_LST_520100 — 소속 수락 현황 (WEB 관리자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_MBR_INV_LST_520100 (소속 수락 현황).md §3 · 2027-01-01 작성 (D-68)
import { Router } from 'express';
import { ok } from '../../../../../common/response.js';
import { msg } from '../../../../../common/message.js';
import { requireAdmin, requireAuth, requirePgmAuth } from '../../../../../common/auth.js';
import { readPaging, readPeriod, readPick, readReason, readText } from '../../../../../common/adminInput.js';
import * as service from '../../../../../services/web/admin/dawon/mbr/Service_W_Dawon_MBR_INV_LST_520100.js';

export const basePath = '/api/web/admin/dawon/mbr/inv/lst/520100';
export const router = Router();
router.use(requireAuth, requireAdmin, requirePgmAuth('W_Dawon_MBR_INV_LST_520100'));
router.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });

/** 3.1 GET /stats — 통계 */
router.get('/stats', async (req, res) => ok(res, await service.getStats({ auth: req.auth, ...(await readPeriod(req.query)) })));

/** 3.2 GET / — 수락 대기 목록 */
router.get('/', async (req, res) => {
  const q = req.query;
  return ok(res, await service.getList({
    auth: req.auth, overDays: Number((await readPick(q.overDays, ['0', '7', '30', '60', '90'], '기다린 기간')) ?? 0), keyword: await readText(q.keyword, '그룹 이름', 50, { required: false }), ...(await readPaging(q)),
  }));
});

/** 3.3 PUT /cancel — 오래 기다린 요청 일괄 취소 (30일 이상) */
router.put('/cancel', async (req, res) => {
  const b = req.body || {};
  const data = await service.cancelOld({ auth: req.auth, overDays: Number(await readPick(String(b.overDays ?? ''), ['30', '60', '90'], '기다린 기간', true)), reasonCn: await readReason(b.reasonCn) });
  return ok(res, data, await msg('MBR_I_0026', data.canceledCnt));
});
