// Route_W_Dawon_DLV_CMP_REG_570000 — 배송업체 승인·정지 관리 (WEB 관리자 전용, 2026-12-26, D-36)
// 거래별 MD: docs/Web/Dawon/W_Dawon_DLV_CMP_REG_570000 (배송업체 승인·정지 관리).md §3
// 접근: requireAuth + requireAdmin(ADMIN·STAFF) + requirePgmAuth.
import { Router } from 'express';
import { AppError, CODE, ok } from '../../../../../common/response.js';
import { requireAdmin, requireAuth, requirePgmAuth } from '../../../../../common/auth.js';
import * as service from '../../../../../services/web/admin/dawon/dlv/Service_W_Dawon_DLV_CMP_REG_570000.js';

const PGM_ID = 'W_Dawon_DLV_CMP_REG_570000';
export const basePath = '/api/web/admin/dawon/dlv/cmp/reg/570000';
export const router = Router();
router.use(requireAuth, requireAdmin, requirePgmAuth(PGM_ID));

const bad = (msg) => new AppError(CODE.BAD_REQUEST, msg);
const STS = ['PENDING', 'ACTIVE', 'SUSPENDED'];
function companyIdOf(v) {
  if (typeof v !== 'string' || !/^B\d{9}$/.test(v)) throw bad('배송업체를 선택해 주세요.');
  return v;
}

/** 3.1 GET / — 업체 목록 */
router.get('/', async (req, res) => {
  const q = req.query;
  if (q.companyStsCd && !STS.includes(q.companyStsCd)) throw bad('업체 상태가 올바르지 않습니다.');
  const keyword = typeof q.keyword === 'string' ? q.keyword.trim().slice(0, 100) : '';
  const page = Math.min(10000, Math.max(1, Number.parseInt(q.page, 10) || 1));
  const size = [20, 50, 100].includes(Number(q.size)) ? Number(q.size) : 20;
  res.set('Cache-Control', 'no-store');
  return ok(res, await service.getList({ companyStsCd: q.companyStsCd || null, keyword: keyword || null, page, size }));
});

/** 3.2 GET /detail?companyId= — 업체 상세·구성원 */
router.get('/detail', async (req, res) => {
  res.set('Cache-Control', 'no-store');
  return ok(res, await service.getDetail({ auth: req.auth, companyId: companyIdOf(req.query.companyId) }));
});

/** 3.3 PUT /status — 승인·보완 요청·정지·재개 */
router.put('/status', async (req, res) => {
  const b = req.body || {};
  if (typeof b.actionCd !== 'string' || !Object.hasOwn(service.ACTIONS, b.actionCd)) throw bad('처리할 작업을 골라 주세요.');
  const reason = typeof b.reasonCn === 'string' ? b.reasonCn.trim() : '';
  if ([...reason].length < 10 || [...reason].length > 500) throw bad('변경 사유는 10~500자로 입력해 주세요.');
  const data = await service.changeStatus({ auth: req.auth, companyId: companyIdOf(b.companyId), actionCd: b.actionCd, reasonCn: reason });
  return ok(res, data, `${service.ACTIONS[b.actionCd].nm} 처리했습니다.`);
});
