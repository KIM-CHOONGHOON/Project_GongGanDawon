// Route_W_Dawon_DLV_STS_DSH_050000 — 당일 실시간 배송 현황 (WEB 일반 사용자, 2026-12-26, D-44)
// 거래별 MD: docs/Web/Dawon/W_Dawon_DLV_STS_DSH_050000 (당일 실시간 배송 현황).md §3
// 접근: requireAuth + requirePgmAuth, 현황은 requireCompanyRole(사장·관리자, 운영 중인 업체만).
import { Router } from 'express';
import { AppError, CODE, ok } from '../../../../../common/response.js';
import { requireAuth, requireCompanyRole, requirePgmAuth } from '../../../../../common/auth.js';
import * as service from '../../../../../services/web/user/dawon/dlv/Service_W_Dawon_DLV_STS_DSH_050000.js';

const PGM_ID = 'W_Dawon_DLV_STS_DSH_050000';
export const basePath = '/api/web/dawon/dlv/sts/dsh/050000';
export const router = Router();
router.use(requireAuth, requirePgmAuth(PGM_ID));

/** YYYY-MM-DD, 없는 날짜는 4000. 비우면 null(오늘) */
function dateOf(v) {
  if (v === undefined || v === '') return null;
  const okDate = typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(`${v}T00:00:00Z`)) && new Date(`${v}T00:00:00Z`).toISOString().slice(0, 10) === v;
  if (!okDate) throw new AppError(CODE.BAD_REQUEST, '배송일자 값이 올바르지 않습니다.');
  return v;
}

/** 3.2 GET /companies — 업체 선택용 내 업체 목록 */
router.get('/companies', async (req, res) => {
  res.set('Cache-Control', 'no-store');
  return ok(res, await service.getCompanies({ auth: req.auth }));
});

/** 3.1 GET / — 현황 조회 */
router.get('/', requireCompanyRole(['OWNER', 'MANAGER']), async (req, res) => {
  res.set('Cache-Control', 'no-store');
  return ok(res, await service.getStatus({ company: req.company, dlvDt: dateOf(req.query.dlvDt) }));
});
