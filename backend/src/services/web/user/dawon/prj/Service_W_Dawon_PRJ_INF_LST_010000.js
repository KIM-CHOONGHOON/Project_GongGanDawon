// Service_W_Dawon_PRJ_INF_LST_010000 — 프로젝트 목록 (WEB 직원 전용, PRJ, 2027-01-01)
// 거래별 MD: docs/Web/Dawon/W_Dawon_PRJ_INF_LST_010000 (프로젝트 목록).md §3
// 자기 Query 파일만 호출합니다. 조회만 합니다.
import { query } from '../../../../../common/db.js';
import { CODE } from '../../../../../common/response.js';
import { msgError } from '../../../../../common/message.js';
import * as Q from '../../../../../queries/web/user/dawon/prj/Query_W_Dawon_PRJ_INF_LST_010000.js';

/** 3.1 프로젝트 목록 */
export async function getList({ auth, keyword, prjTypeCd, prjStsCd, promptStsCd, page, size }) {
  if (auth?.userTypeCd !== 'STAFF') throw await msgError(CODE.FORBIDDEN, 'COM_E_0006');
  const cond = [keyword, keyword, keyword, prjTypeCd, prjTypeCd, prjStsCd, prjStsCd, promptStsCd, promptStsCd];
  const [list, [cnt], codes] = await Promise.all([
    query(Q.Query_W_Dawon_PRJ_INF_LST_010000_000001, [...cond, String(size), String((page - 1) * size)]),
    query(Q.Query_W_Dawon_PRJ_INF_LST_010000_000002, cond),
    query(Q.Query_W_Dawon_PRJ_INF_LST_010000_000003),
  ]);
  return {
    list: list.map((r) => ({ ...r, gateCnt: Number(r.gateCnt), passedCnt: Number(r.passedCnt), critCnt: Number(r.critCnt) })),
    totalCnt: Number(cnt.cnt),
    codes,
  };
}
