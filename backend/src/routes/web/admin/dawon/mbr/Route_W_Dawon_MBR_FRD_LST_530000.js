// Route_W_Dawon_MBR_FRD_LST_530000 — 친구 요청·신고 현황 (WEB 관리자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_MBR_FRD_LST_530000 (친구 요청·신고 현황).md §3 · 2027-01-01 작성 (D-68)
import { Router } from 'express';
import { ok } from '../../../../../common/response.js';
import { msg } from '../../../../../common/message.js';
import { requireAdmin, requireAuth, requirePgmAuth } from '../../../../../common/auth.js';
import { readPaging, readPeriod, readPick, readReason } from '../../../../../common/adminInput.js';
import * as service from '../../../../../services/web/admin/dawon/mbr/Service_W_Dawon_MBR_FRD_LST_530000.js';

export const basePath = '/api/web/admin/dawon/mbr/frd/lst/530000';
export const router = Router();
router.use(requireAuth, requireAdmin, requirePgmAuth('W_Dawon_MBR_FRD_LST_530000'));
router.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });

/** 3.1 GET /stats — 친구 요청 통계 */
router.get('/stats', async (req, res) => ok(res, await service.getStats({ auth: req.auth, ...(await readPeriod(req.query)) })));

/** 3.2 GET /reports — 신고 목록 */
router.get('/reports', async (req, res) => {
  const q = req.query;
  return ok(res, await service.getReports({
    auth: req.auth, reportStsCd: await readPick(q.reportStsCd, ['RECEIVED', 'REVIEWED', 'DISMISSED'], '처리 상태'), reportReasonCd: await readPick(q.reportReasonCd, /^[A-Z_]{1,30}$/, '신고 사유'), ...(await readPaging(q)),
  }));
});

/** 3.3 PUT /report — 신고 처리 */
router.put('/report', async (req, res) => {
  const b = req.body || {};
  const data = await service.process({ auth: req.auth, reportId: await readPick(b.reportId, /^RP\d{10}$/, '신고', true), reportStsCd: await readPick(b.reportStsCd, ['REVIEWED', 'DISMISSED'], '처리 결과', true), reasonCn: await readReason(b.reasonCn) });
  return ok(res, data, await msg('MBR_I_0027'));
});
