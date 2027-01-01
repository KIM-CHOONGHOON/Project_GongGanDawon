// Route_W_Dawon_SYS_PGM_MNG_510000 — 회원 구분별 화면 권한 관리 (WEB 관리자 전용, SYS)
// 거래별 MD: docs/Web/Dawon/W_Dawon_SYS_PGM_MNG_510000 (회원 구분별 화면 권한 관리).md §3
// 접근: requireAuth + requireAdmin(ADMIN·STAFF) + requirePgmAuth + Service 직원 재확인
import { Router } from 'express';
import { AppError, CODE, ok } from '../../../../../common/response.js';
import { requireAdmin, requireAuth, requirePgmAuth } from '../../../../../common/auth.js';
import * as service from '../../../../../services/web/admin/dawon/sys/Service_W_Dawon_SYS_PGM_MNG_510000.js';

const PGM_ID = 'W_Dawon_SYS_PGM_MNG_510000';
export const basePath = '/api/web/admin/dawon/sys/pgm/mng/510000';
export const router = Router();
router.use(requireAuth, requireAdmin, requirePgmAuth(PGM_ID));

const bad = (msg) => new AppError(CODE.BAD_REQUEST, msg);
const PGM_ID_RE = /^[AW]_Dawon_[A-Z]{3}_[A-Z]{3}_[A-Z]{3}_\d{6}$/;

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

export function readReason(value) {
  const s = typeof value === 'string' ? value.trim() : '';
  if (s.length < 10 || s.length > 500) throw bad('변경 사유는 10~500자로 입력해 주세요.');
  return s;
}

/** 3.1 GET / — 화면 권한 목록 */
router.get('/', async (req, res) => {
  const q = req.query;
  const keyword = typeof q.keyword === 'string' ? q.keyword.trim().slice(0, 50) : '';
  const filter = {
    channelCd: pick(q.channelCd, ['ANDROID', 'IOS', 'WEB'], 'channelCd'),
    areaCd: pick(q.areaCd, ['USER', 'ADMIN', 'STAFF'], 'areaCd'),
    lrgCd: pick(q.lrgCd, ['PRJ', 'HOM', 'AUT', 'SYS', 'CHT', 'TSK', 'MBR'], 'lrgCd'),
    keyword,
    unassignedYn: pick(q.unassignedYn, ['Y', 'N'], 'unassignedYn') || 'N',
  };
  const data = await service.getList({ auth: req.auth, filter, ...readPage(q) });
  res.set('Cache-Control', 'no-store');
  return ok(res, data);
});

/** 3.2 PUT / — 구분별 권한 일괄 변경 */
router.put('/', async (req, res) => {
  const b = req.body || {};
  const userTypeCd = pick(b.userTypeCd, service.USER_TYPES, 'userTypeCd');
  if (!userTypeCd) throw bad('회원 구분을 선택해 주세요.');
  if (!Array.isArray(b.items) || b.items.length < 1 || b.items.length > 500) throw bad('변경할 화면은 1~500건입니다.');
  const seen = new Set();
  const items = b.items.map((it) => {
    const pgmId = it?.pgmId;
    if (typeof pgmId !== 'string' || !PGM_ID_RE.test(pgmId)) throw bad('화면 ID 형식이 올바르지 않습니다.');
    if (seen.has(pgmId)) throw bad(`같은 화면이 두 번 들어 있습니다: ${pgmId}`);
    seen.add(pgmId);
    const authEffectCd = pick(it.authEffectCd, ['ALLOW', 'DENY'], 'authEffectCd');
    if (!authEffectCd) throw bad('허용·차단 값을 선택해 주세요.');
    const useYn = pick(it.useYn ?? 'Y', ['Y', 'N'], 'useYn');
    return { pgmId, authEffectCd, useYn };
  });
  const reasonCn = readReason(b.reasonCn);
  const data = await service.updateAuth({ auth: req.auth, userTypeCd, items, reasonCn });
  return ok(res, data, `${data.changedCnt}건 변경했습니다.`);
});
