// Route_W_Dawon_DLV_REQ_REG_030100 — 배송·반품 요청 등록 (WEB 일반 사용자, 2026-12-26, D-39)
// 거래별 MD: docs/Web/Dawon/W_Dawon_DLV_REQ_REG_030100 (배송·반품 요청 등록).md §3
// 접근: requireAuth + requirePgmAuth. 업체는 헤더 X-Company-Id 로 받고, 그 업체의 사장·관리자인지
// 또는 그 업체 거래처의 소속(수락·활동)·확인된 사업자 회원인지는 Service(companyContext)가 DB 로 확인합니다.
import { Router } from 'express';
import { AppError, CODE, ok } from '../../../../../common/response.js';
import { requireAuth, requirePgmAuth } from '../../../../../common/auth.js';
import * as service from '../../../../../services/web/user/dawon/dlv/Service_W_Dawon_DLV_REQ_REG_030100.js';

const PGM_ID = 'W_Dawon_DLV_REQ_REG_030100';
export const basePath = '/api/web/dawon/dlv/req/reg/030100';
export const router = Router();
router.use(requireAuth, requirePgmAuth(PGM_ID));

const bad = (msg, detailCd) => new AppError(CODE.BAD_REQUEST, msg, detailCd ? { detailCd } : undefined);
function companyIdOf(req) {
  const id = String(req.headers['x-company-id'] || '').trim();
  if (!/^B\d{9}$/.test(id)) throw bad('배송업체를 선택해 주세요.', 'NO_COMPANY');
  return id;
}
/** 형식이 맞는 ID, 비우면 null */
function idOf(v, re, name) {
  if (v === undefined || v === null || v === '') return null;
  if (typeof v !== 'string' || !re.test(v)) throw bad(`${name} 값이 올바르지 않습니다.`);
  return v;
}
const PARTNER_RE = /^P\d{9}$/;
const LOG_RE = /^X\d{11}$/;

/** 3.5 GET /companies — 요청할 수 있는 업체 */
router.get('/companies', async (req, res) => {
  res.set('Cache-Control', 'no-store');
  return ok(res, await service.getCompanies({ auth: req.auth }));
});

/** 3.1 GET /init — 초기 정보 */
router.get('/init', async (req, res) => {
  res.set('Cache-Control', 'no-store');
  return ok(res, await service.getInit({ auth: req.auth, companyId: companyIdOf(req) }));
});

/** 3.6 GET /recent — 내가 최근 등록한 5건 */
router.get('/recent', async (req, res) => {
  res.set('Cache-Control', 'no-store');
  return ok(res, await service.getRecent({ auth: req.auth, companyId: companyIdOf(req) }));
});

/** 3.9 GET /waiting — 판매점이 확인할 매입 요청 (D-45) */
router.get('/waiting', async (req, res) => {
  res.set('Cache-Control', 'no-store');
  return ok(res, await service.getWaiting({ auth: req.auth, companyId: companyIdOf(req) }));
});

/** 3.8 GET /inquiry — 그날 등록한 배송·매입·반품 (D-45) */
router.get('/inquiry', async (req, res) => {
  const day = idOf(req.query.inquiryDt, /^\d{4}-\d{2}-\d{2}$/, '조회 날짜');
  const at = day ? Date.parse(`${day}T00:00:00Z`) : 0;
  if (day && (Number.isNaN(at) || new Date(at).toISOString().slice(0, 10) !== day)) throw bad('조회 날짜 값이 올바르지 않습니다.');
  res.set('Cache-Control', 'no-store');
  return ok(res, await service.getInquiry({
    auth: req.auth, companyId: companyIdOf(req), inquiryDt: day, dlvTypeCd: idOf(req.query.dlvTypeCd, /^(DELIVERY|PURCHASE|RETURN)$/, '유형'),
  }));
});

/** 3.2 POST /parse — 약속어 분석 */
router.post('/parse', async (req, res) => {
  const b = req.body ?? {};
  const rawText = typeof b.rawText === 'string' ? b.rawText.trim() : '';
  if (!rawText) throw bad('배송 내용을 입력해 주세요.');
  if ([...rawText].length > 2000) throw bad('배송 내용은 2,000자까지 입력할 수 있습니다.');
  if (rawText.split(/\r?\n/).filter((l) => l.trim()).length > 10) throw bad('한 번에 10줄까지 읽을 수 있습니다.', 'TOO_MANY_LINES');
  return ok(res, await service.parse({
    auth: req.auth, companyId: companyIdOf(req), rawText, senderPartnerId: idOf(b.senderPartnerId, PARTNER_RE, '요청 거래처'),
  }));
});

/** 3.4 PUT /parse/reject — 확인 카드 제외 */
router.put('/parse/reject', async (req, res) => {
  const parseLogId = idOf(req.body?.parseLogId, LOG_RE, '확인 카드');
  if (!parseLogId) throw bad('확인 카드를 골라 주세요.');
  return ok(res, await service.rejectCard({ auth: req.auth, companyId: companyIdOf(req), parseLogId }));
});

/** 3.3 POST / — 요청 1건 등록 (같은 구간이 있으면 같은 건 확인 또는 추가 요청) */
router.post('/', async (req, res) => {
  const b = req.body ?? {};
  const dupActionCd = b.dupActionCd || null;
  if (dupActionCd && !['SAME', 'ADD'].includes(dupActionCd)) throw bad('중복 요청 처리 값이 올바르지 않습니다.');
  return ok(res, await service.register({
    auth: req.auth,
    companyId: companyIdOf(req),
    parseLogId: idOf(b.parseLogId, LOG_RE, '확인 카드'),
    final: {
      dlvTypeCd: b.dlvTypeCd,
      dlvModeCd: b.dlvModeCd,
      hopeDt: b.hopeDt,
      fromPartnerId: idOf(b.fromPartnerId, PARTNER_RE, '출발 거래처'),
      toPartnerId: idOf(b.toPartnerId, PARTNER_RE, '도착 거래처'),
      items: b.items,
      products: b.products,
      memo: b.memo,
    },
    orgDlvReqId: idOf(b.orgDlvReqId, /^D\d{11}$/, '원 배송'),
    learnYn: b.learnYn === 'Y' ? 'Y' : 'N',
    dupActionCd,
    dupDlvReqId: idOf(b.dupDlvReqId, /^D\d{11}$/, '배송 요청'),
    dupReason: typeof b.dupReason === 'string' ? b.dupReason.trim() : '',
  }));
});
