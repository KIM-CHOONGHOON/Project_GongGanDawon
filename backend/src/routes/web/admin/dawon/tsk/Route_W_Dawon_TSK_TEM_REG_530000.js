// Route_W_Dawon_TSK_TEM_REG_530000 — 전체 팀 관리 (WEB 관리자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_TSK_TEM_REG_530000 (전체 팀 관리).md §3 · 2027-01-01 작성 (D-67)
import { Router } from 'express';
import { ok } from '../../../../../common/response.js';
import { msg } from '../../../../../common/message.js';
import { requireAdmin, requireAuth, requirePgmAuth } from '../../../../../common/auth.js';
import { readPaging, readPick, readReason, readText } from '../../../../../common/adminInput.js';
import * as service from '../../../../../services/web/admin/dawon/tsk/Service_W_Dawon_TSK_TEM_REG_530000.js';

export const basePath = '/api/web/admin/dawon/tsk/tem/reg/530000';
export const router = Router();
router.use(requireAuth, requireAdmin, requirePgmAuth('W_Dawon_TSK_TEM_REG_530000'));
router.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });

const readTeamId = (v) => readPick(v, /^TM\d{8}$/, '팀', true);

/** 3.1 GET / — 팀 목록 */
router.get('/', async (req, res) => ok(res, await service.getList({ auth: req.auth, keyword: await readText(req.query.keyword, '검색어', 50, { required: false }), ...(await readPaging(req.query)) })));

/** 3.2 GET /members — 팀원 */
router.get('/members', async (req, res) => ok(res, await service.getMembers({ auth: req.auth, teamId: await readTeamId(req.query.teamId) })));

/** 3.3 PUT /delete — 팀 정리 */
router.put('/delete', async (req, res) => {
  const b = req.body || {};
  return ok(res, await service.remove({ auth: req.auth, teamId: await readTeamId(b.teamId), reasonCn: await readReason(b.reasonCn) }), await msg('TSK_I_0021'));
});
