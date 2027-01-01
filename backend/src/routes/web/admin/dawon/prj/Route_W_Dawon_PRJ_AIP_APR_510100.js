// Route_W_Dawon_PRJ_AIP_APR_510100 — 프롬프트 승인·반려 (WEB 관리자, PRJ, 2027-01-01)
// 거래별 MD: docs/Web/Dawon/W_Dawon_PRJ_AIP_APR_510100 (프롬프트 승인·반려).md §3
// 접근: requireAuth + requireAdmin(ADMIN·STAFF) + requirePgmAuth + Service 직원 재확인
import { Router } from 'express';
import { ok } from '../../../../../common/response.js';
import { requireAdmin, requireAuth, requirePgmAuth } from '../../../../../common/auth.js';
import { badInput, msg } from '../../../../../common/message.js';
import * as service from '../../../../../services/web/admin/dawon/prj/Service_W_Dawon_PRJ_AIP_APR_510100.js';

export const basePath = '/api/web/admin/dawon/prj/aip/apr/510100';
export const router = Router();
router.use(requireAuth, requireAdmin, requirePgmAuth('W_Dawon_PRJ_AIP_APR_510100'));

async function readPromptId(v) {
  if (typeof v !== 'string' || !/^PP\d{10}$/.test(v)) throw await badInput('COM_E_0003', '프롬프트 버전');
  return v;
}

/** 3.1 GET / — 승인 목록 */
router.get('/', async (req, res) => {
  const q = req.query;
  const promptStsCd = q.promptStsCd || null;
  if (promptStsCd && !['READY', 'LOCKED', 'REJECTED'].includes(promptStsCd)) throw await badInput('COM_E_0003', '상태');
  const keyword = typeof q.keyword === 'string' && q.keyword.trim() ? q.keyword.trim() : null;
  if (keyword && keyword.length > 100) throw await badInput('COM_E_0002', '검색어', 100);
  const page = Number(q.page ?? 1);
  const size = Number(q.size ?? 20);
  if (!Number.isInteger(page) || page < 1 || page > 100000 || ![20, 50, 100].includes(size)) throw await badInput('COM_E_0003', '페이지');
  res.set('Cache-Control', 'no-store');
  return ok(res, await service.getList({ auth: req.auth, promptStsCd, keyword, page, size }));
});

/** 3.2 GET /detail?promptId= — 상세 */
router.get('/detail', async (req, res) => {
  const promptId = await readPromptId(req.query.promptId);
  res.set('Cache-Control', 'no-store');
  return ok(res, await service.getDetail({ auth: req.auth, promptId }));
});

/** 3.3 PUT /decide — 승인·반려 (사유 필수) */
router.put('/decide', async (req, res) => {
  const b = req.body || {};
  const promptId = await readPromptId(b.promptId);
  if (!['APPROVE', 'REJECT'].includes(b.apprActCd)) throw await badInput('COM_E_0003', '처리');
  const reasonCn = typeof b.reasonCn === 'string' ? b.reasonCn.trim() : '';
  if (reasonCn.length < 10 || reasonCn.length > 500) throw await badInput('COM_E_0004');
  const data = await service.decide({ auth: req.auth, promptId, apprActCd: b.apprActCd, reasonCn });
  return ok(res, data, await msg(b.apprActCd === 'APPROVE' ? 'PRJ_I_0006' : 'PRJ_I_0007'));
});
