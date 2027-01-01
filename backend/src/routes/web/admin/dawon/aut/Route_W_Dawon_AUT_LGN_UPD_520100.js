// Route_W_Dawon_AUT_LGN_UPD_520100 — 비밀번호 변경 이력 조회 (WEB 관리자, 조회만)
// 거래별 MD: docs/Web/Dawon/W_Dawon_AUT_LGN_UPD_520100 (비밀번호 변경 이력 조회).md §3 · 2027-01-01 작성 (D-66)
import { Router } from 'express';
import { ok } from '../../../../../common/response.js';
import { requireAdmin, requireAuth, requirePgmAuth } from '../../../../../common/auth.js';
import { readPaging, readPeriod, readPick, readUserId } from '../../../../../common/adminInput.js';
import * as service from '../../../../../services/web/admin/dawon/aut/Service_W_Dawon_AUT_LGN_UPD_520100.js';

export const basePath = '/api/web/admin/dawon/aut/lgn/upd/520100';
export const router = Router();
router.use(requireAuth, requireAdmin, requirePgmAuth('W_Dawon_AUT_LGN_UPD_520100'));
router.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });

const readCond = async (q) => ({
  ...(await readPeriod(q)), userId: await readUserId(q.userId, false), pwdChgTypeCd: await readPick(q.pwdChgTypeCd, ['JOIN', 'CHANGE', 'RESET', 'REHASH'], '유형'),
});

/** 3.1 GET / — 이력 */
router.get('/', async (req, res) => ok(res, await service.getList({ auth: req.auth, ...(await readCond(req.query)), ...(await readPaging(req.query)) })));

/** 3.2 GET /trend — 유형별 추이 */
router.get('/trend', async (req, res) => ok(res, await service.getTrend({ auth: req.auth, ...(await readCond(req.query)) })));
