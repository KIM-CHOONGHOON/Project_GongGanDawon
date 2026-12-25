// Route_W_Dawon_MBR_PRF_UPD_540000 — 사업자 정보 확인 (WEB 관리자 전용, D-34)
// 거래별 MD: docs/Web/Dawon/W_Dawon_MBR_PRF_UPD_540000 (사업자 정보 확인).md §3
// 접근: requireAuth + requireAdmin(ADMIN·STAFF) + requirePgmAuth.
import { Router } from 'express';
import { AppError, CODE, ok } from '../../../../../common/response.js';
import { requireAdmin, requireAuth, requirePgmAuth } from '../../../../../common/auth.js';
import * as service from '../../../../../services/web/admin/dawon/mbr/Service_W_Dawon_MBR_PRF_UPD_540000.js';

const PGM_ID = 'W_Dawon_MBR_PRF_UPD_540000';
export const basePath = '/api/web/admin/dawon/mbr/prf/upd/540000';
export const router = Router();
router.use(requireAuth, requireAdmin, requirePgmAuth(PGM_ID));

const bad = (msg) => new AppError(CODE.BAD_REQUEST, msg);
const USER_ID_RE = /^\d{15}$/;
const STS = ['WAIT', 'VERIFIED', 'REJECTED'];
const TYPES = ['SELLER', 'BUYER', 'CARRIER'];
function userIdOf(v) {
  if (typeof v !== 'string' || !USER_ID_RE.test(v)) throw bad('회원을 선택해 주세요.');
  return v;
}

/** 3.1 GET / — 사업자 회원 목록 */
router.get('/', async (req, res) => {
  const q = req.query;
  if (q.bizVerifyStsCd && !STS.includes(q.bizVerifyStsCd)) throw bad('확인 상태가 올바르지 않습니다.');
  if (q.userBizTypeCd && !TYPES.includes(q.userBizTypeCd)) throw bad('회원상세구분이 올바르지 않습니다.');
  const keyword = typeof q.keyword === 'string' ? q.keyword.trim().slice(0, 50) : '';
  const page = Math.max(1, Number.parseInt(q.page, 10) || 1);
  const size = [20, 50, 100].includes(Number(q.size)) ? Number(q.size) : 20;
  res.set('Cache-Control', 'no-store');
  return ok(res, await service.getList({ bizVerifyStsCd: q.bizVerifyStsCd || null, userBizTypeCd: q.userBizTypeCd || null, keyword: keyword.replace(/-/g, '') || null, page, size }));
});

/** 3.2 GET /file?userId= — 사업자등록증 보기 */
router.get('/file', async (req, res) => {
  const file = await service.getBizFile({ userId: userIdOf(req.query.userId) });
  if (!file) throw new AppError(CODE.NOT_FOUND, '올린 사업자등록증이 없습니다.');
  res.set('Content-Type', file.contentType);
  res.set('Cache-Control', 'private, no-store');
  res.set('X-Content-Type-Options', 'nosniff');
  return res.sendFile(file.absPath);
});

/** 3.3 PUT /verify — 확인·반려 */
router.put('/verify', async (req, res) => {
  const b = req.body || {};
  if (!['VERIFIED', 'REJECTED'].includes(b.actionCd)) throw bad('확인 또는 반려를 골라 주세요.');
  const reason = typeof b.reasonCn === 'string' ? b.reasonCn.trim() : '';
  if ([...reason].length < 10 || [...reason].length > 500) throw bad('변경 사유는 10~500자로 입력해 주세요.');
  const data = await service.verify({ auth: req.auth, userId: userIdOf(b.userId), actionCd: b.actionCd, reasonCn: reason });
  return ok(res, data, b.actionCd === 'VERIFIED' ? '사업자 정보를 확인했습니다.' : '사업자 정보를 반려했습니다.');
});
