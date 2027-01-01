// Route_W_Dawon_DLV_REQ_DTL_030200 — 배송 요청 상세·취소 (WEB 일반 사용자, 2026-12-26, D-43)
// 거래별 MD: docs/Web/Dawon/W_Dawon_DLV_REQ_DTL_030200 (배송 요청 상세·취소).md §3
// 접근: requireAuth + requirePgmAuth. 업체는 헤더 X-Company-Id, 요청별 권한은 Service(viewerOf)가 DB 로 확인합니다.
import { Router } from 'express';
import { AppError, CODE, ok } from '../../../../../common/response.js';
import { requireAuth, requirePgmAuth } from '../../../../../common/auth.js';
import * as service from '../../../../../services/web/user/dawon/dlv/Service_W_Dawon_DLV_REQ_DTL_030200.js';

const PGM_ID = 'W_Dawon_DLV_REQ_DTL_030200';
export const basePath = '/api/web/dawon/dlv/req/dtl/030200';
export const router = Router();
router.use(requireAuth, requirePgmAuth(PGM_ID));
const bad = (msg) => new AppError(CODE.BAD_REQUEST, msg);

function companyIdOf(req) {
  const id = String(req.headers['x-company-id'] || '').trim();
  if (!/^B\d{9}$/.test(id)) throw bad('배송업체를 선택해 주세요.');
  return id;
}
function reqIdOf(v) {
  if (typeof v !== 'string' || !/^D\d{11}$/.test(v)) throw bad('배송 요청을 골라 주세요.');
  return v;
}

/** 3.1 GET / — 요청 상세 */
router.get('/', async (req, res) => {
  res.set('Cache-Control', 'no-store');
  return ok(res, await service.getDetail({ auth: req.auth, companyId: companyIdOf(req), dlvReqId: reqIdOf(req.query.dlvReqId) }));
});

/** 3.2 PUT /cancel — 요청 취소 */
router.put('/cancel', async (req, res) => {
  const b = req.body ?? {};
  const reason = typeof b.cancelReason === 'string' ? b.cancelReason.trim() : '';
  const memo = typeof b.recoverMemo === 'string' ? b.recoverMemo.trim() : '';
  if (!Number.isInteger(b.versionNo) || b.versionNo < 1) throw bad('버전 값이 올바르지 않습니다.');
  if ([...reason].length < 10 || [...reason].length > 500) throw bad('취소 사유를 10~500자로 입력해 주세요.');
  if (memo && ([...memo].length < 2 || [...memo].length > 200)) throw bad('회수 메모는 2~200자로 입력해 주세요.');
  return ok(res, await service.cancel({ auth: req.auth, companyId: companyIdOf(req), dlvReqId: reqIdOf(b.dlvReqId), versionNo: b.versionNo, cancelReason: reason, recoverMemo: memo || null }));
});

/** 3.5 PUT /confirm — 매입 요청 판매점 확인 (D-45) */
router.put('/confirm', async (req, res) => {
  const b = req.body ?? {};
  if (!Number.isInteger(b.versionNo) || b.versionNo < 1) throw bad('버전 값이 올바르지 않습니다.');
  return ok(res, await service.confirmPurchase({ auth: req.auth, companyId: companyIdOf(req), dlvReqId: reqIdOf(b.dlvReqId), versionNo: b.versionNo }));
});

/** 3.6 GET /file — 증빙 사진 (D-47) */
router.get('/file', async (req, res, next) => {
  const { dlvFileId } = req.query;
  if (typeof dlvFileId !== 'string' || !/^E\d{11}$/.test(dlvFileId)) throw bad('사진을 골라 주세요.');
  const file = await service.getFile({ auth: req.auth, companyId: companyIdOf(req), dlvReqId: reqIdOf(req.query.dlvReqId), dlvFileId });
  res.set({ 'Cache-Control': 'private, no-store', 'Content-Type': file.contentType, 'X-Content-Type-Options': 'nosniff' });
  return res.sendFile(file.absPath, (err) => { if (err && !res.headersSent) next(err); });
});
