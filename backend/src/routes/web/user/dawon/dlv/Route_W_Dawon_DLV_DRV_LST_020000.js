// Route_W_Dawon_DLV_DRV_LST_020000 — 기사 목록 (WEB 일반 사용자, 2026-12-26, D-37)
// 거래별 MD: docs/Web/Dawon/W_Dawon_DLV_DRV_LST_020000 (기사 목록).md §3
// 접근: requireAuth + requirePgmAuth, 목록은 requireCompanyRole(사장·관리자, 운영 중인 업체만).
import { Router } from 'express';
import { AppError, CODE, ok } from '../../../../../common/response.js';
import { requireAuth, requireCompanyRole, requirePgmAuth } from '../../../../../common/auth.js';
import * as service from '../../../../../services/web/user/dawon/dlv/Service_W_Dawon_DLV_DRV_LST_020000.js';

const PGM_ID = 'W_Dawon_DLV_DRV_LST_020000';
export const basePath = '/api/web/dawon/dlv/drv/lst/020000';
export const router = Router();
router.use(requireAuth, requirePgmAuth(PGM_ID));

const bad = (msg) => new AppError(CODE.BAD_REQUEST, msg);

/** YYYY-MM-DD 이고 실제로 있는 날짜인지 */
function dateOf(v) {
  if (v === undefined || v === '') return null;
  const d = typeof v === 'string' && /^20\d{2}-\d{2}-\d{2}$/.test(v) ? new Date(`${v}T00:00:00Z`) : null;
  if (!d || Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== v) throw bad('일자가 올바르지 않습니다.');
  return v;
}

/** 3.3 GET /companies — 업체 선택용 내 업체 목록 */
router.get('/companies', async (req, res) => {
  res.set('Cache-Control', 'no-store');
  return ok(res, await service.getCompanies({ auth: req.auth }));
});

/** 3.1 GET / — 기사 목록 */
router.get('/', requireCompanyRole(['OWNER', 'MANAGER']), async (req, res) => {
  const { dlvDt, activeYn, keyword } = req.query;
  if (activeYn !== undefined && !['Y', 'N', ''].includes(activeYn)) throw bad('활동 여부가 올바르지 않습니다.');
  const word = typeof keyword === 'string' ? keyword.trim().slice(0, 50) : '';
  res.set('Cache-Control', 'no-store');
  return ok(res, await service.getList({
    company: req.company, dlvDt: dateOf(dlvDt), activeYn: activeYn === undefined ? 'Y' : activeYn || null, keyword: word || null,
  }));
});
