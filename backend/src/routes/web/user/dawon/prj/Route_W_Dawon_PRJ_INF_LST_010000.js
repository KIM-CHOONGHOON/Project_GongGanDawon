// Route_W_Dawon_PRJ_INF_LST_010000 — 프로젝트 목록 (WEB 직원 전용, PRJ, 2027-01-01)
// 거래별 MD: docs/Web/Dawon/W_Dawon_PRJ_INF_LST_010000 (프로젝트 목록).md §3
// 접근: requireAuth + requirePgmAuth(STAFF) + Service 직원 재확인
import { Router } from 'express';
import { ok } from '../../../../../common/response.js';
import { requireAuth, requirePgmAuth } from '../../../../../common/auth.js';
import { badInput } from '../../../../../common/message.js';
import * as service from '../../../../../services/web/user/dawon/prj/Service_W_Dawon_PRJ_INF_LST_010000.js';

export const basePath = '/api/web/dawon/prj/inf/lst/010000';
export const router = Router();
router.use(requireAuth, requirePgmAuth('W_Dawon_PRJ_INF_LST_010000'));

const opt = (v) => (typeof v === 'string' && v.trim() ? v.trim() : null);

/** 3.1 GET / — 프로젝트 목록 */
router.get('/', async (req, res) => {
  const q = req.query;
  const keyword = opt(q.keyword);
  if (keyword && keyword.length > 100) throw await badInput('COM_E_0002', '검색어', 100);
  const page = Number(q.page ?? 1);
  const size = Number(q.size ?? 20);
  if (!Number.isInteger(page) || page < 1 || page > 100000 || ![20, 50, 100].includes(size)) throw await badInput('COM_E_0003', '페이지');
  const data = await service.getList({
    auth: req.auth, keyword, prjTypeCd: opt(q.prjTypeCd), prjStsCd: opt(q.prjStsCd), promptStsCd: opt(q.promptStsCd), page, size,
  });
  res.set('Cache-Control', 'no-store');
  return ok(res, data);
});
