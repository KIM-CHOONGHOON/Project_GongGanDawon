// RestApi_A_Dawon_CHT_ROM_LST_010000 — 대화방 목록 (안드로이드, 2027-01-01 D-72)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_CHT_ROM_LST_010000 (대화방 목록).md §3
// 접근: requireAuth(JWT + 세션·회원 ACTIVE) + requirePgmAuth. 본인이 참여 중인 방만 보여 줍니다.
import { AppError, CODE, ok } from '../../backend/kit.js';
import * as service from '../../service/cht/Service_A_Dawon_CHT_ROM_LST_010000.js';

const TABS = ['ALL', 'PERSONAL', 'STAFF'];

/** GET /?tabCd=&keyword= — 내 대화방 목록 */
export const getList = async (req, res) => {
  const tabCd = req.query.tabCd ?? 'ALL';
  if (!TABS.includes(tabCd)) throw new AppError(CODE.BAD_REQUEST, 'tabCd 는 ALL·PERSONAL·STAFF 중 하나입니다.');
  const raw = typeof req.query.keyword === 'string' ? req.query.keyword.trim() : '';
  if (raw.length > 50) throw new AppError(CODE.BAD_REQUEST, '검색어는 50자 이하로 입력해 주세요.');
  const data = await service.getList({ auth: req.auth, tabCd, keyword: raw || null });
  return ok(res, data);
};
