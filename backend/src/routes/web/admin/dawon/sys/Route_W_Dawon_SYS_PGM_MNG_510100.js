// Route_W_Dawon_SYS_PGM_MNG_510100 — 회원별 권한 예외 관리 (WEB 관리자 전용, SYS)
// 거래별 MD: docs/Web/Dawon/W_Dawon_SYS_PGM_MNG_510100 (회원별 권한 예외 관리).md §3
// 접근: requireAuth + requireAdmin(ADMIN·STAFF) + requirePgmAuth + Service 직원 재확인
// 이메일·휴대전화는 요청 본문으로만 받습니다(URL 금지).
import { Router } from 'express';
import { AppError, CODE, ok } from '../../../../../common/response.js';
import { requireAdmin, requireAuth, requirePgmAuth } from '../../../../../common/auth.js';
import * as service from '../../../../../services/web/admin/dawon/sys/Service_W_Dawon_SYS_PGM_MNG_510100.js';

const PGM_ID = 'W_Dawon_SYS_PGM_MNG_510100';
export const basePath = '/api/web/admin/dawon/sys/pgm/mng/510100';
export const router = Router();
router.use(requireAuth, requireAdmin, requirePgmAuth(PGM_ID));

const bad = (msg) => new AppError(CODE.BAD_REQUEST, msg);
const USER_ID_RE = /^\d{15}$/;
const PGM_ID_RE = /^[AW]_Dawon_[A-Z]{3}_[A-Z]{3}_[A-Z]{3}_\d{6}$/;
const DT_RE = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}(:\d{2})?$/;

function pick(value, allowed, name) {
  if (value === undefined || value === null || value === '') return null;
  if (!allowed.includes(value)) throw bad(`${name} 값이 올바르지 않습니다.`);
  return value;
}
function readUserId(v) {
  if (typeof v !== 'string' || !USER_ID_RE.test(v)) throw bad('회원을 선택해 주세요.');
  return v;
}
function readReason(value) {
  const s = typeof value === 'string' ? value.trim() : '';
  if (s.length < 10 || s.length > 500) throw bad('변경 사유는 10~500자로 입력해 주세요.');
  return s;
}
/** 'YYYY-MM-DD HH:mm[:ss]' → 'YYYY-MM-DD HH:mm:ss' 또는 null */
function readDt(v, name) {
  if (v === undefined || v === null || v === '') return null;
  if (typeof v !== 'string' || !DT_RE.test(v)) throw bad(`${name}는 YYYY-MM-DD HH:mm 형식입니다.`);
  const s = v.length === 16 ? `${v}:00` : v;
  const d = new Date(`${s.replace(' ', 'T')}Z`);
  if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 19).replace('T', ' ') !== s) throw bad(`${name}가 올바르지 않습니다.`);
  return s;
}

/** 3.1 POST /users/search — 회원 검색 */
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
    userTypeCd: pick(b.userTypeCd, ['GENERAL', 'STAFF', 'PLATFORM_PARTNER'], 'userTypeCd'),
    userStsCd: pick(b.userStsCd, ['ACTIVE', 'INACTIVE', 'INVITED'], 'userStsCd'),
    page,
    size,
  });
  return ok(res, data);
});

/** 3.2 GET /?userId= — 회원 실제 적용 권한 */
router.get('/', async (req, res) => {
  const data = await service.getUserAuth({ auth: req.auth, userId: readUserId(req.query.userId) });
  res.set('Cache-Control', 'no-store');
  return ok(res, data);
});

/** 3.3 PUT / — 예외 지정 */
router.put('/', async (req, res) => {
  const b = req.body || {};
  const userId = readUserId(b.userId);
  if (typeof b.pgmId !== 'string' || !PGM_ID_RE.test(b.pgmId)) throw bad('화면을 선택해 주세요.');
  const authEffectCd = pick(b.authEffectCd, ['ALLOW', 'DENY'], 'authEffectCd');
  if (!authEffectCd) throw bad('허용·차단을 선택해 주세요.');
  const startDt = readDt(b.startDt, '시작 일시');
  const endDt = readDt(b.endDt, '종료 일시');
  if (endDt) {
    const from = new Date(`${(startDt || service.nowKstIso()).replace(' ', 'T')}Z`);
    const to = new Date(`${endDt.replace(' ', 'T')}Z`);
    if (to <= from) throw bad('종료 일시는 시작 일시(없으면 지금) 이후여야 합니다.');
    if (to - from > 366 * 86400000) throw bad('예외 기간은 최대 1년입니다.');
  }
  const reasonCn = readReason(b.reasonCn);
  const data = await service.setException({ auth: req.auth, userId, pgmId: b.pgmId, authEffectCd, startDt, endDt, reasonCn });
  return ok(res, data, '예외를 지정했습니다.');
});

/** 3.4 PUT /remove — 예외 해제 */
router.put('/remove', async (req, res) => {
  const b = req.body || {};
  const userId = readUserId(b.userId);
  if (!Array.isArray(b.pgmIds) || b.pgmIds.length < 1 || b.pgmIds.length > 100) throw bad('해제할 화면은 1~100건입니다.');
  if (b.pgmIds.some((id) => typeof id !== 'string' || !PGM_ID_RE.test(id))) throw bad('화면 ID 형식이 올바르지 않습니다.');
  const reasonCn = readReason(b.reasonCn);
  const data = await service.removeExceptions({ auth: req.auth, userId, pgmIds: [...new Set(b.pgmIds)], reasonCn });
  return ok(res, data, `예외 ${data.removedCnt}건을 해제했습니다.`);
});
