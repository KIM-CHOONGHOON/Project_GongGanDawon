// Service_W_Dawon_HOM_PLT_DTL_010100 — 플랫폼 상세 (WEB 일반 사용자, 공개)
// 거래별 MD: docs/Web/Dawon/W_Dawon_HOM_PLT_DTL_010100 (플랫폼 상세).md §3 · 2027-01-01 작성 (D-65)
import { query } from '../../../../../common/db.js';
import { env } from '../../../../../common/env.js';
import { CODE } from '../../../../../common/response.js';
import { msgError } from '../../../../../common/message.js';
import { withImageYn } from '../../../../../common/hom/platformImage.js';
import * as Q from '../../../../../queries/web/user/dawon/hom/Query_W_Dawon_HOM_PLT_DTL_010100.js';

/** 3.1 플랫폼 상세 — 숨기거나 삭제한 플랫폼이면 4040 */
export async function getPlatform({ platformId }) {
  const [[row], videos, others] = await Promise.all([
    query(Q.Query_W_Dawon_HOM_PLT_DTL_010100_000001, [platformId]),
    query(Q.Query_W_Dawon_HOM_PLT_DTL_010100_000002, [platformId]),
    query(Q.Query_W_Dawon_HOM_PLT_DTL_010100_000006, [platformId]),
  ]);
  if (!row) throw await msgError(CODE.NOT_FOUND, 'HOM_E_0002');
  return { platform: { ...(await withImageYn(row)), imgVer: Number(row.imgVer) }, videos, others, smsEnabledYn: env.homSmsEnabled ? 'Y' : 'N' };
}
