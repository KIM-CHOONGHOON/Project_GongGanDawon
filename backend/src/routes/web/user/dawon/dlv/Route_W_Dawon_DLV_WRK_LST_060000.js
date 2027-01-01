// Route_W_Dawon_DLV_WRK_LST_060000 — 기사 배차 목록 (WEB 일반 사용자, 2026-12-26, D-42)
// 거래별 MD: docs/Web/Dawon/W_Dawon_DLV_WRK_LST_060000 (기사 배차 목록).md §3
// 접근: requireAuth + requirePgmAuth, 목록은 requireCompanyRole(기사 본인, 사장·관리자는 조회만).
import { Router } from 'express';
import { AppError, CODE, ok } from '../../../../../common/response.js';
import { requireAuth, requireCompanyRole, requirePgmAuth } from '../../../../../common/auth.js';
import * as service from '../../../../../services/web/user/dawon/dlv/Service_W_Dawon_DLV_WRK_LST_060000.js';

const PGM_ID = 'W_Dawon_DLV_WRK_LST_060000';
export const basePath = '/api/web/dawon/dlv/wrk/lst/060000';
export const router = Router();
router.use(requireAuth, requirePgmAuth(PGM_ID));

/** YYYY-MM-DD, 없는 날짜는 4000. 비우면 null(오늘) */
function dateOf(v) {
  if (v === undefined || v === '') return null;
  const okDate = typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(`${v}T00:00:00Z`)) && new Date(`${v}T00:00:00Z`).toISOString().slice(0, 10) === v;
  if (!okDate) throw new AppError(CODE.BAD_REQUEST, '배송일자 값이 올바르지 않습니다.');
  return v;
}

/** 3.3 GET /companies — 업체 선택용 내 업체 목록 */
router.get('/companies', async (req, res) => {
  res.set('Cache-Control', 'no-store');
  return ok(res, await service.getCompanies({ auth: req.auth }));
});

/** 3.1 GET / — 배차 목록 */
router.get('/', requireCompanyRole(['DRIVER', 'OWNER', 'MANAGER']), async (req, res) => {
  const { driverUserId } = req.query;
  if (driverUserId && (typeof driverUserId !== 'string' || !/^\d{15}$/.test(driverUserId))) throw new AppError(CODE.BAD_REQUEST, '기사 값이 올바르지 않습니다.');
  res.set('Cache-Control', 'no-store');
  return ok(res, await service.getList({ auth: req.auth, company: req.company, dlvDt: dateOf(req.query.dlvDt), driverUserId: driverUserId || null }));
});

/** 3.4 GET /push — 이 기기의 배송 알림 상태 (D-49) */
router.get('/push', async (req, res) => {
  res.set('Cache-Control', 'no-store');
  return ok(res, await service.getPush({ auth: req.auth }));
});

/** 3.5 PUT /push — 배송 알림 받기·끄기 (D-49) */
router.put('/push', async (req, res) => {
  const { subscription } = req.body ?? {};
  if (subscription !== null && (typeof subscription !== 'object' || typeof subscription?.endpoint !== 'string')) throw new AppError(CODE.BAD_REQUEST, '구독 값이 올바르지 않습니다.');
  return ok(res, await service.savePush({ auth: req.auth, subscription }));
});
