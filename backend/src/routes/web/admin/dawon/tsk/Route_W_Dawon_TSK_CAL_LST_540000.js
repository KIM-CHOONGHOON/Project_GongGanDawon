// Route_W_Dawon_TSK_CAL_LST_540000 — 전체 팀 일정 현황 (WEB 관리자, 조회만)
// 거래별 MD: docs/Web/Dawon/W_Dawon_TSK_CAL_LST_540000 (전체 팀 일정 현황).md §3 · 2027-01-01 작성 (D-67)
import { Router } from 'express';
import { ok } from '../../../../../common/response.js';
import { requireAdmin, requireAuth, requirePgmAuth } from '../../../../../common/auth.js';
import { kstDay, readPaging, readPeriod, readPick, readText } from '../../../../../common/adminInput.js';
import * as service from '../../../../../services/web/admin/dawon/tsk/Service_W_Dawon_TSK_CAL_LST_540000.js';

export const basePath = '/api/web/admin/dawon/tsk/cal/lst/540000';
export const router = Router();
router.use(requireAuth, requireAdmin, requirePgmAuth('W_Dawon_TSK_CAL_LST_540000'));
router.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });

/** 기간 — 주지 않으면 오늘부터 7일, 최대 31일 */
const readRange = (q) => readPeriod({ fromDt: q.fromDt || kstDay(), toDt: q.toDt || kstDay(6) }, 7, 31);

/** 3.1 GET / — 팀별 집계 */
router.get('/', async (req, res) => ok(res, await service.getList({ auth: req.auth, ...(await readRange(req.query)), keyword: await readText(req.query.keyword, '검색어', 50, { required: false }), ...(await readPaging(req.query)) })));

/** 3.2 GET /tasks — 한 팀의 일정 */
router.get('/tasks', async (req, res) => ok(res, await service.getTasks({ auth: req.auth, teamId: await readPick(req.query.teamId, /^TM\d{8}$/, '팀', true), ...(await readRange(req.query)) })));
