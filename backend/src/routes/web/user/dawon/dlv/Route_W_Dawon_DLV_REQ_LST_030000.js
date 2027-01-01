// Route_W_Dawon_DLV_REQ_LST_030000 — 배송 요청 통합 목록 (WEB 일반 사용자, 2026-12-26, D-40)
// 거래별 MD: docs/Web/Dawon/W_Dawon_DLV_REQ_LST_030000 (배송 요청 통합 목록).md §3
// 접근: requireAuth + requirePgmAuth, 업체 선택용 목록을 뺀 모든 API 는 requireCompanyRole(사장·관리자, 운영 중인 업체만).
import { Router } from 'express';
import { AppError, CODE, ok } from '../../../../../common/response.js';
import { requireAuth, requireCompanyRole, requirePgmAuth } from '../../../../../common/auth.js';
import * as service from '../../../../../services/web/user/dawon/dlv/Service_W_Dawon_DLV_REQ_LST_030000.js';

const PGM_ID = 'W_Dawon_DLV_REQ_LST_030000';
export const basePath = '/api/web/dawon/dlv/req/lst/030000';
export const router = Router();
router.use(requireAuth, requirePgmAuth(PGM_ID));
const manager = requireCompanyRole(['OWNER', 'MANAGER']);

const STS = ['WAIT_SELLER', 'REQUESTED', 'ACCEPTED', 'ASSIGNED', 'PICKED_UP', 'DELIVERED', 'CANCELED'];
const REQ_RE = /^D\d{11}$/;
const bad = (msg) => new AppError(CODE.BAD_REQUEST, msg);

/** 비우면 null, 허용 값이 아니면 4000 */
function pick(v, test, name) {
  if (v === undefined || v === '') return null;
  if (typeof v !== 'string' || !test(v)) throw bad(`${name} 값이 올바르지 않습니다.`);
  return v;
}
/** YYYY-MM-DD, 없는 날짜(2월 30일)는 4000 */
const dateOf = (v) => pick(v, (s) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(`${s}T00:00:00Z`)) && new Date(`${s}T00:00:00Z`).toISOString().slice(0, 10) === s, '배송일자');
const viewOf = (v) => pick(v, (s) => ['DATE', 'RETAIL', 'WHOLESALE'].includes(s), '보기 기준') ?? 'DATE';

/** 3.4 GET /companies — 업체 선택용 내 업체 목록 */
router.get('/companies', async (req, res) => {
  res.set('Cache-Control', 'no-store');
  return ok(res, await service.getCompanies({ auth: req.auth }));
});

/** 3.2 GET /summary — 현황 요약·거래처별 집계·지난 날짜 미접수 */
router.get('/summary', manager, async (req, res) => {
  res.set('Cache-Control', 'no-store');
  return ok(res, await service.getSummary({ company: req.company, dlvDt: dateOf(req.query.dlvDt), viewCd: viewOf(req.query.viewCd) }));
});

/** 3.5 GET /detail — 요청 상세·상태 이력 */
router.get('/detail', manager, async (req, res) => {
  const dlvReqId = pick(req.query.dlvReqId, (s) => REQ_RE.test(s), '배송 요청');
  if (!dlvReqId) throw bad('배송 요청을 골라 주세요.');
  res.set('Cache-Control', 'no-store');
  return ok(res, await service.getDetail({ auth: req.auth, company: req.company, dlvReqId }));
});

/** 3.1 GET / — 요청 목록 */
router.get('/', manager, async (req, res) => {
  const q = req.query;
  res.set('Cache-Control', 'no-store');
  return ok(res, await service.getList({
    company: req.company,
    dlvDt: dateOf(q.dlvDt),
    viewCd: viewOf(q.viewCd),
    partnerId: pick(q.partnerId, (s) => /^P\d{9}$/.test(s), '거래처'),
    dlvStsCd: pick(q.dlvStsCd, (s) => s.split(',').every((x) => STS.includes(x)), '상태'),
    dlvTypeCd: pick(q.dlvTypeCd, (s) => ['DELIVERY', 'PURCHASE', 'RETURN'].includes(s), '유형'),
    slipNo: pick(q.slipNo, (s) => /^\d{1,4}$/.test(s), '전표번호')?.padStart(4, '0') ?? null,
    page: Math.min(10000, Math.max(1, Number.parseInt(q.page, 10) || 1)),
    size: [20, 50, 100].includes(Number(q.size)) ? Number(q.size) : 50,
  }));
});

/** 3.3 PUT /accept — 선택 접수 */
router.put('/accept', manager, async (req, res) => {
  const items = req.body?.items;
  if (!Array.isArray(items) || !items.length) throw bad('접수할 요청을 골라 주세요.');
  if (items.length > 100) throw bad('한 번에 100건까지 접수할 수 있습니다.');
  if (items.some((i) => typeof i?.dlvReqId !== 'string' || !REQ_RE.test(i.dlvReqId) || !Number.isInteger(i.versionNo))) throw bad('접수할 요청 값이 올바르지 않습니다.');
  if (new Set(items.map((i) => i.dlvReqId)).size !== items.length) throw bad('같은 요청이 두 번 들어 있습니다.');
  return ok(res, await service.accept({ auth: req.auth, company: req.company, items: items.map(({ dlvReqId, versionNo }) => ({ dlvReqId, versionNo })) }));
});
