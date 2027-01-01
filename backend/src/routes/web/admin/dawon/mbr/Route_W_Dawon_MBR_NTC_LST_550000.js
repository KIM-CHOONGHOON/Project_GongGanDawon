// Route_W_Dawon_MBR_NTC_LST_550000 — 알림 발송 현황 (WEB 관리자, 조회만)
// 거래별 MD: docs/Web/Dawon/W_Dawon_MBR_NTC_LST_550000 (알림 발송 현황).md §3 · 2027-01-01 작성 (D-66)
import { Router } from 'express';
import { ok } from '../../../../../common/response.js';
import { requireAdmin, requireAuth, requirePgmAuth } from '../../../../../common/auth.js';
import { readPaging, readPeriod, readPick } from '../../../../../common/adminInput.js';
import * as service from '../../../../../services/web/admin/dawon/mbr/Service_W_Dawon_MBR_NTC_LST_550000.js';

export const basePath = '/api/web/admin/dawon/mbr/ntc/lst/550000';
export const router = Router();
router.use(requireAuth, requireAdmin, requirePgmAuth('W_Dawon_MBR_NTC_LST_550000'));
router.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });

/** 3.1 GET / — 발송 현황 */
router.get('/', async (req, res) => {
  const q = req.query;
  return ok(res, await service.getList({
    auth: req.auth, ...(await readPeriod(q, 7)), noticeTypeCd: await readPick(q.noticeTypeCd, /^[A-Z][A-Z0-9_]{1,29}$/, '유형'), readYn: await readPick(q.readYn, ['Y', 'N'], '읽음 여부'), ...(await readPaging(q)),
  }));
});
