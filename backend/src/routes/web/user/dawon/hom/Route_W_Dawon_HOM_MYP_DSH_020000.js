// Route_W_Dawon_HOM_MYP_DSH_020000 — 회원 홈 (WEB 일반 사용자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_HOM_MYP_DSH_020000 (회원 홈).md §3 · 2027-01-01 작성 (D-65)
import { Router } from 'express';
import { ok } from '../../../../../common/response.js';
import { requireAuth, requirePgmAuth } from '../../../../../common/auth.js';
import * as service from '../../../../../services/web/user/dawon/hom/Service_W_Dawon_HOM_MYP_DSH_020000.js';

export const basePath = '/api/web/dawon/hom/myp/dsh/020000';
export const router = Router();

/** 3.1 GET / — 회원 홈 */
router.get('/', requireAuth, requirePgmAuth('W_Dawon_HOM_MYP_DSH_020000'), async (req, res) => {
  res.set('Cache-Control', 'no-store');
  return ok(res, await service.getMemberHome({ auth: req.auth }));
});
