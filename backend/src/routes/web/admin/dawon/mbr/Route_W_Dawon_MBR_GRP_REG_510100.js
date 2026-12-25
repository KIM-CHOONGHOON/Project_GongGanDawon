// Route_W_Dawon_MBR_GRP_REG_510100 — 회원·그룹 대리 및 일괄 등록 (WEB 관리자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_MBR_GRP_REG_510100 (회원·그룹 대리 및 일괄 등록).md §3
// 접근: requireAuth + requireAdmin(ADMIN·STAFF) + requirePgmAuth + Service 직원 재확인
// 2026-12-25 구현: /users/search, /user-type, /user-role, /user-status + 그룹 API /check, /, /group(GET·PUT), /group-member/remove.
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

// ---------------------------------------------------------------------
// 그룹 탭 (2026-12-25) — 연락처는 요청 본문으로만 받습니다. 엑셀은 브라우저에서 읽어 JSON 으로 보냅니다.
// ---------------------------------------------------------------------
const GRP_ID_RE = /^G\d{9}$/;
const GRP_TYPES = ['COMPANY', 'FRIEND', 'CLUB'];
const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

function readGrpId(v) {
  if (typeof v !== 'string' || !GRP_ID_RE.test(v)) throw bad('그룹을 선택해 주세요.');
  return v;
}
/** 회원 입력 행 1~500 — { rowNo, userNm, mobileNo, email, mbrAliasNm, grpRoleCd } (형식 오류는 Service 가 행 결과로 돌려줌) */
function readRows(v) {
  if (!Array.isArray(v) || v.length < 1 || v.length > 500) throw bad('회원 행은 1~500행입니다.');
  return v.map((r, i) => ({
    rowNo: Number.isInteger(r?.rowNo) ? r.rowNo : i + 1,
    userNm: str(r?.userNm, 50),
    mobileNo: str(String(r?.mobileNo ?? ''), 20),
    email: str(r?.email, 254),
    mbrAliasNm: str(r?.mbrAliasNm, 50),
    grpRoleCd: r?.grpRoleCd === 'ADMIN' ? 'ADMIN' : 'MEMBER',
  }));
}
function readGroupFields(b, required) {
  const grpNm = b.grpNm === undefined ? undefined : str(b.grpNm, 100);
  const grpDesc = b.grpDesc === undefined ? undefined : str(b.grpDesc, 500);
  const grpTypeCd = b.grpTypeCd === undefined ? undefined : pick(b.grpTypeCd, GRP_TYPES, 'grpTypeCd');
  if (required || grpNm !== undefined) {
    if (!grpNm || grpNm.length < 2) throw bad('그룹명은 2~100자로 입력해 주세요.');
  }
  if (required && !grpTypeCd) throw bad('그룹 유형을 선택해 주세요.');
  return { grpNm, grpTypeCd: grpTypeCd ?? undefined, grpDesc };
}

/** 3.1 POST /check — 일괄 검증 */
router.post('/check', async (req, res) => {
  const b = req.body || {};
  const grpId = b.grpId ? readGrpId(b.grpId) : null;
  const data = await service.checkRows({ auth: req.auth, grpId, rows: readRows(b.rows) });
  return ok(res, data);
});

/** 3.2 POST / — 일괄 가입 요청 (새 그룹·기존 그룹) */
router.post('/', async (req, res) => {
  const b = req.body || {};
  const grpMode = pick(b.grpMode, ['NEW', 'EXISTING'], 'grpMode');
  if (!grpMode) throw bad('새 그룹 또는 기존 그룹을 선택해 주세요.');
  let fields = {};
  let owner = null;
  let grpId = null;
  if (grpMode === 'EXISTING') {
    grpId = readGrpId(b.grpId);
  } else {
    fields = readGroupFields(b, true);
    owner = { email: str(b.owner?.email, 254), mobileNo: str(String(b.owner?.mobileNo ?? ''), 20) };
    if (!owner.email && !owner.mobileNo) throw bad('그룹장의 이메일 또는 휴대전화를 입력해 주세요.');
  }
  const rows = Array.isArray(b.rows) && b.rows.length === 0 && grpMode === 'NEW' ? [] : readRows(b.rows);
  const data = await service.registerRequests({
    auth: req.auth, grpMode, grpId, ...fields, owner, rows, reasonCn: readReason(b.reasonCn),
  });
  return ok(res, data, `가입 요청 ${data.requestedNewCnt + (data.ownerRequestedYn === 'Y' ? 1 : 0)}건을 보냈습니다.`);
});

/** 3.10 GET /group?grpId= — 그룹 정보·회원 */
router.get('/group', async (req, res) => {
  const data = await service.getGroup({ auth: req.auth, grpId: readGrpId(req.query.grpId) });
  res.set('Cache-Control', 'no-store');
  return ok(res, data);
});

/** 3.5 PUT /group — 그룹 정보 수정 (사유 필수, 2026-12-25) */
router.put('/group', async (req, res) => {
  const b = req.body || {};
  const grpId = readGrpId(b.grpId);
  const fields = readGroupFields(b, false);
  if (fields.grpNm === undefined && fields.grpTypeCd === undefined && fields.grpDesc === undefined) throw bad('수정할 항목을 입력해 주세요.');
  const data = await service.updateGroup({ auth: req.auth, grpId, ...fields, reasonCn: readReason(b.reasonCn) });
  return ok(res, data, '그룹 정보를 수정했습니다.');
});

/** 3.6 PUT /group-member/remove — 그룹 회원 제외 */
router.put('/group-member/remove', async (req, res) => {
  const b = req.body || {};
  const grpId = readGrpId(b.grpId);
  const userIds = readUserIds(b.userIds, 100);
  const data = await service.removeGroupMembers({ auth: req.auth, grpId, userIds, reasonCn: readReason(b.reasonCn) });
  return ok(res, data, `${data.removedCnt}명을 그룹에서 제외했습니다.`);
});
