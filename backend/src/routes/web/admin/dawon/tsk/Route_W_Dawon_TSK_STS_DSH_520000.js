// Route_W_Dawon_TSK_STS_DSH_520000 — 전체 업무 현황 대시보드 (WEB 관리자, 조회만)
// 거래별 MD: docs/Web/Dawon/W_Dawon_TSK_STS_DSH_520000 (전체 업무 현황 대시보드).md §3 · 2027-01-01 작성 (D-67)
import { Router } from 'express';
import { ok } from '../../../../../common/response.js';
import { requireAdmin, requireAuth, requirePgmAuth } from '../../../../../common/auth.js';
import { readPaging, readPeriod, readPick } from '../../../../../common/adminInput.js';
import * as service from '../../../../../services/web/admin/dawon/tsk/Service_W_Dawon_TSK_STS_DSH_520000.js';

export const basePath = '/api/web/admin/dawon/tsk/sts/dsh/520000';
export const router = Router();
router.use(requireAuth, requireAdmin, requirePgmAuth('W_Dawon_TSK_STS_DSH_520000'));
router.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });

const readCond = async (q) => ({ ...(await readPeriod(q, 30, 366)), taskTypeCd: await readPick(q.taskTypeCd, ['SCHEDULE', 'APPOINTMENT', 'WORK'], '유형') });

/** 3.1 GET / — 집계 */
router.get('/', async (req, res) => ok(res, await service.getStats({ auth: req.auth, ...(await readCond(req.query)) })));

/** 3.2 GET /alerts — 지연·미완료 목록 */
router.get('/alerts', async (req, res) => ok(res, await service.getAlerts({ auth: req.auth, ...(await readCond(req.query)), taskStsCd: await readPick(req.query.taskStsCd, ['DELAYED', 'INCOMPLETE'], '상태'), ...(await readPaging(req.query)) })));
