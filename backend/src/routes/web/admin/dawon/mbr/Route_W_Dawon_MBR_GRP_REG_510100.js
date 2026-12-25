// Route_W_Dawon_MBR_GRP_REG_510100 — 회원·그룹 대리 및 일괄 등록 (WEB 관리자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_MBR_GRP_REG_510100 (회원·그룹 대리 및 일괄 등록).md §3
// 접근: requireAuth + requireAdmin(ADMIN·STAFF) + requirePgmAuth + Service 직원 재확인
// 2026-12-25 구현: /users/search, /user-type, /user-role, /user-status. 그룹 API(/check, /, /group, /group-member/remove)는 다음 단계.
import { Router } from 'express';
import { AppError, CODE, ok } from '../../../../../common/response.js';
import { requireAdmin, requireAuth, requirePgmAuth } from '../../../../../common/auth.js';
import * as service from '../../../../../services/web/admin/dawon/mbr/Service_W_Dawon_MBR_GRP_REG_510100.js';

const PGM_ID = 'W_Dawon_MBR_GRP_REG_510100';
export const basePath = '/api/web/admin/dawon/mbr/grp/reg/510100';
export const router = Router();
router.use(requireAuth, requireAdmin, requirePgmAuth(PGM_ID));

const bad = (msg) => new AppError(CODE.BAD_REQUEST, msg);
const USER_ID_RE = /^\d{15}$/;
const TYPES = ['GENERAL', 'STAFF', 'PLATFORM_PARTNER'];

function pick(value, allowed, name) {
  if (value === undefined || value === null || value === '') return null;
  if (!allowed.includes(value)) throw bad(`${name} 값이 올바르지 않습니다.`);
  return value;
}
function readReason(value) {
  const s = typeof value === 'string' ? value.trim() : '';
  if (s.length < 10 || s.length > 500) throw bad('변경 사유는 10~500자로 입력해 주세요.');
  return s;
}
function readUserIds(v, max) {
  if (!Array.isArray(v) || v.length < 1 || v.length > max) throw bad(`대상 회원은 1~${max}명입니다.`);
  if (v.some((id) => typeof id !== 'string' || !USER_ID_RE.test(id))) throw bad('회원 식별값이 올바르지 않습니다.');
  return [...new Set(v)];
}

/** 3.9 POST /users/search — 회원 검색 (이메일·휴대전화는 본문으로만) */
router.post('/users/search', async (req, res) => {
  const b = req.body || {};
  const page = Number(b.page ?? 1);
  const size = Number(b.size ?? 20);
  if (!Number.isInteger(page) || page < 1 || page > 10000) throw bad('page 값이 올바르지 않습니다.');
  if (![20, 50, 100].includes(size)) throw bad('size 는 20·50·100 중 하나입니다.');
  const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
  const email = str(b.email, 254);
  const mobile = str(b.mobile, 20);
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw bad('이메일은 전체 주소를 입력해 주세요.');
  if (mobile && !/^01\d-?\d{3,4}-?\d{4}$/.test(mobile)) throw bad('휴대전화는 전체 번호를 입력해 주세요.');
  const data = await service.searchUsers({
    auth: req.auth,
    keyword: str(b.keyword, 50),
    email,
    mobile,
    userTypeCd: pick(b.userTypeCd, TYPES, 'userTypeCd'),
    userRoleCd: pick(b.userRoleCd, ['USER', 'ADMIN'], 'userRoleCd'),
    userStsCd: pick(b.userStsCd, ['ACTIVE', 'INACTIVE', 'INVITED'], 'userStsCd'),
    page,
    size,
  });
  res.set('Cache-Control', 'no-store');
  return ok(res, data);
});

/** 3.8 PUT /user-type — 회원 구분 변경 (직원 등록·해제) */
router.put('/user-type', async (req, res) => {
  const b = req.body || {};
  if (typeof b.userId !== 'string' || !USER_ID_RE.test(b.userId)) throw bad('회원을 선택해 주세요.');
  const userTypeCd = pick(b.userTypeCd, TYPES, 'userTypeCd');
  if (!userTypeCd) throw bad('회원 구분을 선택해 주세요.');
  const data = await service.changeUserType({ auth: req.auth, userId: b.userId, userTypeCd, reasonCn: readReason(b.reasonCn) });
  return ok(res, data, '회원 구분을 변경했습니다.');
});

/** 3.4 PUT /user-role — 회원 권한 변경 (관리자 지정·해제) */
router.put('/user-role', async (req, res) => {
  const b = req.body || {};
  const userIds = readUserIds(b.userIds, 20);
  const userRoleCd = pick(b.userRoleCd, ['USER', 'ADMIN'], 'userRoleCd');
  if (!userRoleCd) throw bad('권한을 선택해 주세요.');
  const data = await service.changeUserRole({ auth: req.auth, userIds, userRoleCd, reasonCn: readReason(b.reasonCn) });
  return ok(res, data, `${data.updatedCnt}명의 권한을 변경했습니다.`);
});

/** 3.3 PUT /user-status — 회원 상태 변경 */
router.put('/user-status', async (req, res) => {
  const b = req.body || {};
  const userIds = readUserIds(b.userIds, 100);
  const userStsCd = pick(b.userStsCd, ['ACTIVE', 'INACTIVE'], 'userStsCd');
  if (!userStsCd) throw bad('상태를 선택해 주세요.');
  const data = await service.changeUserStatus({ auth: req.auth, userIds, userStsCd, reasonCn: readReason(b.reasonCn) });
  return ok(res, data, `${data.updatedCnt}명의 상태를 변경했습니다.`);
});
