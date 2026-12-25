// Route_W_Dawon_MBR_GRP_LST_510000 — 전체 그룹·회원 관리 목록 (WEB 관리자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_MBR_GRP_LST_510000 (전체 그룹·회원 관리 목록).md §3
// 접근: requireAuth + requireAdmin(ADMIN·STAFF) + requirePgmAuth + Service 직원 재확인. 조회 전용.
import { Router } from 'express';
import { AppError, CODE, ok } from '../../../../../common/response.js';
import { requireAdmin, requireAuth, requirePgmAuth } from '../../../../../common/auth.js';
import * as service from '../../../../../services/web/admin/dawon/mbr/Service_W_Dawon_MBR_GRP_LST_510000.js';

const PGM_ID = 'W_Dawon_MBR_GRP_LST_510000';
export const basePath = '/api/web/admin/dawon/mbr/grp/lst/510000';
export const router = Router();
router.use(requireAuth, requireAdmin, requirePgmAuth(PGM_ID));

const bad = (msg) => new AppError(CODE.BAD_REQUEST, msg);

function pick(value, allowed, name) {
  if (value === undefined || value === null || value === '') return null;
  if (!allowed.includes(value)) throw bad(`${name} 값이 올바르지 않습니다.`);
  return value;
}
function readPage(q) {
  const page = Number(q.page ?? 1);
  const size = Number(q.size ?? 20);
  if (!Number.isInteger(page) || page < 1 || page > 10000) throw bad('page 값이 올바르지 않습니다.');
  if (![20, 50, 100].includes(size)) throw bad('size 는 20·50·100 중 하나입니다.');
  return { page, size };
}
function readKeyword(v) {
  const s = typeof v === 'string' ? v.trim() : '';
  if (s && s.length < 2) throw bad('검색어는 2자 이상 입력해 주세요.');
  return s.slice(0, 50);
}
const includeDeleted = (v) => (pick(v, ['Y', 'N'], 'includeDeleted') || 'N');

/** 3.1 GET / — 전체 그룹 목록 */
router.get('/', async (req, res) => {
  const q = req.query;
  const data = await service.getGroups({
    auth: req.auth,
    grpTypeCd: pick(q.grpTypeCd, ['COMPANY', 'FRIEND', 'CLUB'], 'grpTypeCd'),
    keyword: readKeyword(q.keyword),
    includeDeleted: includeDeleted(q.includeDeleted),
    ...readPage(q),
  });
  res.set('Cache-Control', 'no-store');
  return ok(res, data);
});

/** 3.2 GET /members?grpId= — 그룹별 회원 */
router.get('/members', async (req, res) => {
  const { grpId } = req.query;
  if (typeof grpId !== 'string' || !/^G\d{9}$/.test(grpId)) throw bad('그룹을 선택해 주세요.');
  const data = await service.getGroupMembers({ auth: req.auth, grpId, includeDeleted: includeDeleted(req.query.includeDeleted) });
  res.set('Cache-Control', 'no-store');
  return ok(res, data);
});

/** 3.3 GET /users — 전체 회원 목록 (키워드는 이름만) */
router.get('/users', async (req, res) => {
  const q = req.query;
  const data = await service.getUsers({
    auth: req.auth,
    userStsCd: pick(q.userStsCd, ['ACTIVE', 'INACTIVE'], 'userStsCd'),
    userRoleCd: pick(q.userRoleCd, ['USER', 'ADMIN'], 'userRoleCd'),
    userTypeCd: pick(q.userTypeCd, ['GENERAL', 'STAFF', 'PLATFORM_PARTNER'], 'userTypeCd'),
    keyword: readKeyword(q.keyword),
    includeDeleted: includeDeleted(q.includeDeleted),
    ...readPage(q),
  });
  res.set('Cache-Control', 'no-store');
  return ok(res, data);
});

/** 3.4 POST /users/search — 이메일 또는 휴대전화 완전 일치 (본문으로만) */
router.post('/users/search', async (req, res) => {
  const b = req.body || {};
  const email = typeof b.email === 'string' ? b.email.trim().slice(0, 254) : '';
  const mobileNo = typeof b.mobileNo === 'string' ? b.mobileNo.trim().slice(0, 20) : '';
  if (!!email === !!mobileNo) throw bad('이메일 또는 휴대전화 중 하나만 입력해 주세요.');
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw bad('이메일은 전체 주소를 입력해 주세요.');
  if (mobileNo && !/^01\d-?\d{3,4}-?\d{4}$/.test(mobileNo)) throw bad('휴대전화는 전체 번호를 입력해 주세요.');
  const data = await service.searchUsers({ auth: req.auth, email, mobileNo });
  return ok(res, data);
});
