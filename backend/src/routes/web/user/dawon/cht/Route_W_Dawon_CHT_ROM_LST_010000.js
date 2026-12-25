// Route_W_Dawon_CHT_ROM_LST_010000 — 대화방 목록 (WEB 일반 사용자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_CHT_ROM_LST_010000 (대화방 목록).md §3
// 접근: requireAuth(JWT + 세션·회원 ACTIVE) + requirePgmAuth. 본인이 참여 중인 방만 보여 줍니다.
import { Router } from 'express';
import { AppError, CODE, ok } from '../../../../../common/response.js';
import { requireAuth, requirePgmAuth } from '../../../../../common/auth.js';
import * as service from '../../../../../services/web/user/dawon/cht/Service_W_Dawon_CHT_ROM_LST_010000.js';

const PGM_ID = 'W_Dawon_CHT_ROM_LST_010000';
export const basePath = '/api/web/dawon/cht/rom/lst/010000';
export const router = Router();
router.use(requireAuth, requirePgmAuth(PGM_ID));

const TABS = ['ALL', 'WORK', 'PERSONAL', 'STAFF'];

/** GET /?tabCd=&keyword= — 내 대화방 목록 */
router.get('/', async (req, res) => {
  const tabCd = req.query.tabCd ?? 'ALL';
  if (!TABS.includes(tabCd)) throw new AppError(CODE.BAD_REQUEST, 'tabCd 는 ALL·WORK·PERSONAL·STAFF 중 하나입니다.');
  const raw = typeof req.query.keyword === 'string' ? req.query.keyword.trim() : '';
  if (raw.length > 50) throw new AppError(CODE.BAD_REQUEST, '검색어는 50자 이하로 입력해 주세요.');
  const data = await service.getList({ auth: req.auth, tabCd, keyword: raw || null });
  res.set('Cache-Control', 'no-store');
  return ok(res, data);
});
