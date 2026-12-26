// Route_W_Dawon_DLV_PRT_LST_010000 — 거래처 목록 (WEB 일반 사용자, 2026-12-26, D-38)
// 거래별 MD: docs/Web/Dawon/W_Dawon_DLV_PRT_LST_010000 (거래처 목록).md §3
// 접근: requireAuth + requirePgmAuth, 목록·권역은 requireCompanyRole(사장·관리자, 운영 중인 업체만).
import { Router } from 'express';
import { AppError, CODE, ok } from '../../../../../common/response.js';
import { requireAuth, requireCompanyRole, requirePgmAuth } from '../../../../../common/auth.js';
import * as service from '../../../../../services/web/user/dawon/dlv/Service_W_Dawon_DLV_PRT_LST_010000.js';

const PGM_ID = 'W_Dawon_DLV_PRT_LST_010000';
export const basePath = '/api/web/dawon/dlv/prt/lst/010000';
export const router = Router();
router.use(requireAuth, requirePgmAuth(PGM_ID));
const manager = requireCompanyRole(['OWNER', 'MANAGER']);

const bad = (msg) => new AppError(CODE.BAD_REQUEST, msg);
/** 비우면 null, 허용 값이 아니면 4000 */
function pick(v, allow, name) {
  if (v === undefined || v === '') return null;
  if (!allow.includes(v)) throw bad(`${name} 값이 올바르지 않습니다.`);
  return v;
}

/** 3.4 GET /companies — 업체 선택용 내 업체 목록 */
router.get('/companies', async (req, res) => {
  res.set('Cache-Control', 'no-store');
  return ok(res, await service.getCompanies({ auth: req.auth }));
});

/** 3.2 GET /zones — 권역 목록 */
router.get('/zones', manager, async (req, res) => {
  res.set('Cache-Control', 'no-store');
  return ok(res, await service.getZones({ company: req.company }));
});

/** 3.1 GET / — 거래처 목록 */
router.get('/', manager, async (req, res) => {
  const q = req.query;
  const zoneId = q.zoneId || null;
  if (zoneId && (typeof zoneId !== 'string' || !/^(Z\d{9}|NONE)$/.test(zoneId))) throw bad('권역 값이 올바르지 않습니다.');
  const word = typeof q.keyword === 'string' ? q.keyword.trim().slice(0, 100) : '';
  res.set('Cache-Control', 'no-store');
  return ok(res, await service.getList({
    company: req.company,
    partnerTypeCd: pick(q.partnerTypeCd, ['RETAIL', 'WHOLESALE'], '거래처 유형'),
    useYn: q.useYn === undefined ? 'Y' : pick(q.useYn, ['Y', 'N'], '사용 여부'),
    noGeoYn: pick(q.noGeoYn, ['Y', 'N'], '위치 미확인') ?? 'N',
    zoneId,
    keyword: word || null,
    page: Math.min(10000, Math.max(1, Number.parseInt(q.page, 10) || 1)),
    size: [20, 50, 100].includes(Number(q.size)) ? Number(q.size) : 20,
  }));
});
