// Service_A_Dawon_HOM_PLT_DTL_010100 — 플랫폼 상세 (안드로이드, 공개, 2027-01-01 D-72)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_HOM_PLT_DTL_010100 (플랫폼 상세).md §3 · 2027-01-01 작성 (D-65)
import {
  CODE,
  msgError,
  query,
  withImageYn,
} from '../../backend/kit.js';
import * as Q from '../../Query/hom/Query_A_Dawon_HOM_PLT_DTL_010100.js';

/** 3.1 플랫폼 상세 — 숨기거나 삭제한 플랫폼이면 4040 */
export async function getPlatform({ platformId }) {
  const [[row], videos, others] = await Promise.all([
    query(Q.Query_A_Dawon_HOM_PLT_DTL_010100_000001, [platformId]),
    query(Q.Query_A_Dawon_HOM_PLT_DTL_010100_000002, [platformId]),
    query(Q.Query_A_Dawon_HOM_PLT_DTL_010100_000006, [platformId]),
  ]);
  if (!row) throw await msgError(CODE.NOT_FOUND, 'HOM_E_0002');
  return { platform: { ...(await withImageYn(row)), imgVer: Number(row.imgVer) }, videos, others };
}
