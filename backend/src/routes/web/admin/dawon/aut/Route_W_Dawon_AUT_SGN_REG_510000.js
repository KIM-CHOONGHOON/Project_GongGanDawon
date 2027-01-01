// Route_W_Dawon_AUT_SGN_REG_510000 — 가입·인증 현황 (WEB 관리자, 조회만)
// 거래별 MD: docs/Web/Dawon/W_Dawon_AUT_SGN_REG_510000 (가입·인증 현황).md §3 · 2027-01-01 작성 (D-66)
import { Router } from 'express';
import { ok } from '../../../../../common/response.js';
import { requireAdmin, requireAuth, requirePgmAuth } from '../../../../../common/auth.js';
import { readPaging, readPeriod } from '../../../../../common/adminInput.js';
import * as service from '../../../../../services/web/admin/dawon/aut/Service_W_Dawon_AUT_SGN_REG_510000.js';

export const basePath = '/api/web/admin/dawon/aut/sgn/reg/510000';
export const router = Router();
router.use(requireAuth, requireAdmin, requirePgmAuth('W_Dawon_AUT_SGN_REG_510000'));
router.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });

/** 3.1 GET / — 통계 */
router.get('/', async (req, res) => ok(res, await service.getStats({ auth: req.auth, ...(await readPeriod(req.query)) })));

/** 3.2 GET /releases — 번호 해제 이력 */
router.get('/releases', async (req, res) => ok(res, await service.getReleases({ auth: req.auth, ...(await readPeriod(req.query)), ...(await readPaging(req.query)) })));
