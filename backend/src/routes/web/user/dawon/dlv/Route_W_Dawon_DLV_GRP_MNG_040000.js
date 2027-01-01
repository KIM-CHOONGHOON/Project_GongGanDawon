// Route_W_Dawon_DLV_GRP_MNG_040000 — 배송 묶음 조정·기사 배정 (WEB 일반 사용자, 2026-12-26, D-41)
// 거래별 MD: docs/Web/Dawon/W_Dawon_DLV_GRP_MNG_040000 (배송 묶음 조정·기사 배정).md §3
// 접근: requireAuth + requirePgmAuth, 업체 선택용 목록을 뺀 모든 API 는 requireCompanyRole(사장·관리자, 운영 중인 업체만).
import { Router } from 'express';
import { AppError, CODE, ok } from '../../../../../common/response.js';
import { requireAuth, requireCompanyRole, requirePgmAuth } from '../../../../../common/auth.js';
import { rateLimit } from '../../../../../common/rateLimit.js';
import * as service from '../../../../../services/web/user/dawon/dlv/Service_W_Dawon_DLV_GRP_MNG_040000.js';

const PGM_ID = 'W_Dawon_DLV_GRP_MNG_040000';
export const basePath = '/api/web/dawon/dlv/grp/mng/040000';
export const router = Router();
router.use(requireAuth, requirePgmAuth(PGM_ID));
const manager = requireCompanyRole(['OWNER', 'MANAGER']);

const GROUP_RE = /^K\d{11}$/;
const REQ_RE = /^D\d{11}$/;
const bad = (msg) => new AppError(CODE.BAD_REQUEST, msg);
function idOf(v, re, name, optional = false) {
  if (optional && (v === undefined || v === null || v === '')) return null;
  if (typeof v !== 'string' || !re.test(v)) throw bad(`${name} 값이 올바르지 않습니다.`);
  return v;
}
function versionOf(v) {
  if (!Number.isInteger(v) || v < 1) throw bad('버전 값이 올바르지 않습니다.');
  return v;
}
/** YYYY-MM-DD, 없는 날짜는 4000. 비우면 null */
function dateOf(v, optional = false) {
  if (optional && (v === undefined || v === '')) return null;
  const okDate = typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(`${v}T00:00:00Z`)) && new Date(`${v}T00:00:00Z`).toISOString().slice(0, 10) === v;
  if (!okDate) throw bad('배송일자 값이 올바르지 않습니다.');
  return v;
}
function nameOf(v) {
  const s = typeof v === 'string' ? v.trim() : '';
  if (!s || [...s].length > 30 || /[\p{Cc}\p{Cf}]/u.test(s)) throw bad('묶음 이름은 1~30자로 입력해 주세요.');
  return s;
}

/** 3.11 GET /companies — 업체 선택용 내 업체 목록 */
router.get('/companies', async (req, res) => {
  res.set('Cache-Control', 'no-store');
  return ok(res, await service.getCompanies({ auth: req.auth }));
});

/** 3.1 GET / — 묶음 보드 */
router.get('/', manager, async (req, res) => {
  res.set('Cache-Control', 'no-store');
  return ok(res, await service.getBoard({ company: req.company, dlvDt: dateOf(req.query.dlvDt, true) }));
});

/** 3.2 POST /auto — 자동 묶음 */
router.post('/auto', manager, async (req, res) => ok(res, await service.autoGroup({ auth: req.auth, company: req.company, dlvDt: dateOf(req.body?.dlvDt) })));

/** 3.3 POST /group — 새 묶음 */
router.post('/group', manager, async (req, res) => {
  const b = req.body ?? {};
  return ok(res, await service.createGroup({
    auth: req.auth, company: req.company, dlvDt: dateOf(b.dlvDt), groupNm: nameOf(b.groupNm), zoneId: idOf(b.zoneId, /^Z\d{9}$/, '권역', true),
  }));
});

/** 3.4 PUT /group — 묶음 이름 변경 */
router.put('/group', manager, async (req, res) => {
  const b = req.body ?? {};
  return ok(res, await service.renameGroup({
    auth: req.auth, company: req.company, dlvGroupId: idOf(b.dlvGroupId, GROUP_RE, '묶음'), versionNo: versionOf(b.versionNo), groupNm: nameOf(b.groupNm),
  }));
});

/** 3.5 PUT /group/delete — 빈 묶음 삭제 */
router.put('/group/delete', manager, async (req, res) => {
  const b = req.body ?? {};
  return ok(res, await service.deleteGroup({ auth: req.auth, company: req.company, dlvGroupId: idOf(b.dlvGroupId, GROUP_RE, '묶음'), versionNo: versionOf(b.versionNo) }));
});

/** 3.6 PUT /move — 요청 이동·배차 해제 */
router.put('/move', manager, async (req, res) => {
  const b = req.body ?? {};
  if (!Array.isArray(b.items) || !b.items.length) throw bad('옮길 요청을 골라 주세요.');
  if (b.items.length > 200) throw bad('한 번에 200건까지 옮길 수 있습니다.');
  const items = b.items.map((i) => ({ dlvReqId: idOf(i?.dlvReqId, REQ_RE, '배송 요청'), versionNo: versionOf(i?.versionNo) }));
  if (new Set(items.map((i) => i.dlvReqId)).size !== items.length) throw bad('같은 요청이 두 번 들어 있습니다.');
  const toGroupId = idOf(b.toGroupId, GROUP_RE, '묶음', true);
  return ok(res, await service.moveRequests({
    auth: req.auth, company: req.company, items, toGroupId,
    toGroupVersionNo: toGroupId ? versionOf(b.toGroupVersionNo) : undefined,
    applyZoneYn: b.applyZoneYn === 'Y' ? 'Y' : 'N',
  }));
});

/** 3.7 PUT /dispatch — 배차 확정·기사 변경 */
router.put('/dispatch', manager, async (req, res) => {
  const b = req.body ?? {};
  return ok(res, await service.dispatch({
    auth: req.auth, company: req.company, dlvGroupId: idOf(b.dlvGroupId, GROUP_RE, '묶음'), versionNo: versionOf(b.versionNo),
    driverUserId: idOf(b.driverUserId, /^\d{15}$/, '기사'),
  }));
});

/** 3.8 POST /noti — 배송 정보 다시 보내기 (D-49) */
router.post('/noti', manager, rateLimit({ name: 'dlv-noti', limit: 20, windowMs: 10 * 60 * 1000, message: '알림을 너무 자주 보냈습니다. 10분 뒤 다시 시도해 주세요.' }), async (req, res) => {
  const dlvGroupId = idOf(req.body?.dlvGroupId, GROUP_RE, '묶음');
  return ok(res, await service.resendNoti({ auth: req.auth, company: req.company, dlvGroupId }));
});
