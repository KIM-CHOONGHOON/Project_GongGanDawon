// Service_W_Dawon_MBR_PRF_DEL_540100 — 탈퇴 현황·대신 처리 (WEB 관리자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_MBR_PRF_DEL_540100 (탈퇴 현황·대신 처리).md §3 · 2027-01-01 작성 (D-70)
// 로그인할 수 없는 회원이 전화로 탈퇴를 요청했을 때만 씁니다. 사유와 관리자 본인의 비밀번호가 필요하고 되돌릴 수 없습니다.
import { query, withTransactionRetry } from '../../../../../common/db.js';
import { CODE } from '../../../../../common/response.js';
import { msgError } from '../../../../../common/message.js';
import { codeNamer, codesOf } from '../../../../../common/code.js';
import { assertStaff, daysBetween, limitOf } from '../../../../../common/adminInput.js';
import { emailHash, maskEncrypted, mobileHash, verifyPassword } from '../../../../../common/crypto.js';
import { checkWithdraw, emitWithdrawn, withdrawMember } from '../../../../../common/mbr/withdraw.js';
import * as Q from '../../../../../queries/web/admin/dawon/mbr/Query_W_Dawon_MBR_PRF_DEL_540100.js';

const MAX_PWD_FAIL = 5;
const LOCK_MIN = 10;

/** 3.1 현황 */
export async function getStats({ auth, fromDt, toDt }) {
  await assertStaff(auth);
  const [rows, reasonRows, codes] = await Promise.all([
    query(Q.Query_W_Dawon_MBR_PRF_DEL_540100_000001, [fromDt, toDt, fromDt, toDt]), query(Q.Query_W_Dawon_MBR_PRF_DEL_540100_000002, [fromDt, toDt]), codesOf('WITHDRAW_REASON'),
  ]);
  const days = daysBetween(fromDt, toDt).map((dt) => {
    const r = rows.find((x) => x.dt === dt);
    return { dt, joinCnt: Number(r?.joinCnt ?? 0), selfCnt: Number(r?.selfCnt ?? 0), adminCnt: Number(r?.adminCnt ?? 0) };
  });
  const sum = (k) => days.reduce((n, d) => n + d[k], 0);
  const cntOf = (cd) => Number(reasonRows.find((r) => r.reasonCd === cd)?.cnt ?? 0);
  return {
    kpi: { joinCnt: sum('joinCnt'), selfCnt: sum('selfCnt'), adminCnt: sum('adminCnt') }, days,
    reasons: [...codes.map((c) => ({ reasonNm: c.dtlNm, cnt: cntOf(c.dtlCd) })), { reasonNm: '고르지 않음', cnt: cntOf(null) }],
  };
}

/** 3.2 탈퇴 기록 */
export async function getList({ auth, fromDt, toDt, ...paging }) {
  await assertStaff(auth);
  const [rows, nameOf] = await Promise.all([query(Q.Query_W_Dawon_MBR_PRF_DEL_540100_000003, [fromDt, toDt, ...limitOf(paging)]), codeNamer('WITHDRAW_REASON')]);
  return {
    ...paging, totalCnt: Number(rows[0]?.totalCnt ?? 0),
    list: rows.map(({ totalCnt, reasonCd, ...r }) => ({ ...r, useDays: Number(r.useDays), reasonNm: reasonCd ? nameOf(reasonCd) : null, adminYn: r.procCn === null ? 'N' : 'Y' })),
  };
}

/** 3.3 회원 찾기 */
export async function searchUsers({ auth, keyword, email, mobile, ...paging }) {
  await assertStaff(auth);
  const like = keyword ? `%${keyword}%` : null;
  const eh = email ? emailHash(email) : null;
  const mh = mobile ? mobileHash(mobile) : null;
  const [rows, typeNm] = await Promise.all([query(Q.Query_W_Dawon_MBR_PRF_DEL_540100_000004, [like, like, eh, eh, mh, mh, ...limitOf(paging)]), codeNamer('USER_TYPE')]);
  return {
    ...paging, totalCnt: Number(rows[0]?.totalCnt ?? 0),
    list: rows.map(({ totalCnt, emailEnc, mobileEnc, userTypeCd, ...r }) => ({ ...r, userTypeNm: typeNm(userTypeCd), emailMasked: maskEncrypted(emailEnc, 'EMAIL'), mobileMasked: maskEncrypted(mobileEnc, 'MOBILE') })),
  };
}

/** 3.4 탈퇴 전 확인 — 그룹장이면 다음 사람에게 넘어갈 그룹을 보여 줌 */
export async function check({ auth, userId }) {
  await assertStaff(auth);
  const info = await checkWithdraw(query, userId);
  if (!info) throw await msgError(CODE.NOT_FOUND, 'COM_E_0015');
  return { ...info, groups: info.groups.map(({ grpNm, otherCnt }) => ({ grpNm, otherCnt })) };
}

/** 관리자 본인 비밀번호 확인 — 틀린 횟수는 커밋해야 하므로 오류를 돌려주고 커밋 뒤에 던짐 */
async function checkPassword(tx, adminId, password) {
  const locked = (min) => msgError(CODE.FORBIDDEN, 'AUT_E_0022', [min], { lockRemainMin: min });
  const [me] = await tx.query(Q.Query_W_Dawon_MBR_PRF_DEL_540100_000005, [adminId]);
  if (Number(me.lockRemainSec) > 0) return locked(Math.ceil(Number(me.lockRemainSec) / 60));
  if (await verifyPassword(password, me.pwdHash)) return null;
  await tx.query(Q.Query_W_Dawon_MBR_PRF_DEL_540100_000006, [adminId, adminId]);
  const remainCnt = MAX_PWD_FAIL - Number(me.loginFailCnt) - 1;
  return remainCnt > 0 ? msgError(CODE.BAD_REQUEST, 'AUT_E_0021', [remainCnt], { remainCnt }) : locked(LOCK_MIN);
}

/** 3.5 대신 처리 — 직원(본인 포함)은 처리할 수 없고, 그룹장이면 그룹을 자동으로 넘김 */
export async function withdraw({ auth, userId, password, reasonCn }) {
  await assertStaff(auth);
  const r = await withTransactionRetry(async (tx) => {
    const error = await checkPassword(tx, auth.userId, password);
    if (error) return { error };
    const info = await checkWithdraw(tx.query, userId);
    if (!info) throw await msgError(CODE.NOT_FOUND, 'COM_E_0015');
    if (info.staffYn === 'Y') throw await msgError(CODE.FORBIDDEN, 'MBR_E_0031');
    return withdrawMember(tx, { userId, actorId: auth.userId, procCn: reasonCn });
  });
  if (r.error) throw r.error;
  await emitWithdrawn(r);
  return { withdrawnYn: 'Y' };
}
