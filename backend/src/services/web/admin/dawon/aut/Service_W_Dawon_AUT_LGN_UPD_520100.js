// Service_W_Dawon_AUT_LGN_UPD_520100 — 비밀번호 변경 이력 조회 (WEB 관리자, 조회만)
// 거래별 MD: docs/Web/Dawon/W_Dawon_AUT_LGN_UPD_520100 (비밀번호 변경 이력 조회).md §3 · 2027-01-01 작성 (D-66)
import { query } from '../../../../../common/db.js';
import { codeNamer, codesOf } from '../../../../../common/code.js';
import { assertStaff, daysBetween, limitOf } from '../../../../../common/adminInput.js';
import { maskEncrypted } from '../../../../../common/crypto.js';
import * as Q from '../../../../../queries/web/admin/dawon/aut/Query_W_Dawon_AUT_LGN_UPD_520100.js';

const cond = ({ fromDt, toDt, userId, pwdChgTypeCd }) => [fromDt, toDt, userId, userId, pwdChgTypeCd, pwdChgTypeCd];

/** 3.1 이력 */
export async function getList({ auth, page, size, ...c }) {
  await assertStaff(auth);
  const [rows, [cnt], deviceNm, typeNm] = await Promise.all([
    query(Q.Query_W_Dawon_AUT_LGN_UPD_520100_000001, [...cond(c), ...limitOf({ page, size })]), query(Q.Query_W_Dawon_AUT_LGN_UPD_520100_000002, cond(c)), codeNamer('DEVICE_TYPE'), codeNamer('PWD_CHG_TYPE'),
  ]);
  return {
    page, size, totalCnt: Number(cnt.totalCnt),
    list: rows.map(({ ipEnc, ...r }) => ({ ...r, pwdChgTypeNm: typeNm(r.pwdChgTypeCd), deviceTypeNm: r.deviceTypeCd ? deviceNm(r.deviceTypeCd) : null, ipMasked: maskEncrypted(ipEnc, 'IP') })),
  };
}

/** 3.2 유형별 추이 — 유형 이름과 일자별 건수(빈 날은 0) */
export async function getTrend({ auth, ...c }) {
  await assertStaff(auth);
  const [rows, types] = await Promise.all([query(Q.Query_W_Dawon_AUT_LGN_UPD_520100_000003, cond(c)), codesOf('PWD_CHG_TYPE')]);
  return {
    types,
    days: daysBetween(c.fromDt, c.toDt).map((dt) => ({ dt, ...Object.fromEntries(types.map((t) => [t.dtlCd, Number(rows.find((r) => r.dt === dt && r.pwdChgTypeCd === t.dtlCd)?.cnt ?? 0)])) })),
  };
}
