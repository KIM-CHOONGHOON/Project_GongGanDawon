// Service_W_Dawon_MBR_INV_REG_520000 — 초대 현황 (WEB 관리자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_MBR_INV_REG_520000 (초대 현황).md §3 · 2027-01-01 작성 (D-68)
import { query, withTransactionRetry } from '../../../../../common/db.js';
import { nextId } from '../../../../../common/idGenerator.js';
import { CODE } from '../../../../../common/response.js';
import { msg, msgError } from '../../../../../common/message.js';
import { codesOf } from '../../../../../common/code.js';
import { assertStaff, daysBetween, limitOf } from '../../../../../common/adminInput.js';
import { emitNotices } from '../../../../../socket/socketServer.js';
import * as Q from '../../../../../queries/web/admin/dawon/mbr/Query_W_Dawon_MBR_INV_REG_520000.js';

/** 3.1 통계 */
export async function getStats({ auth, fromDt, toDt }) {
  await assertStaff(auth);
  const [rows, top] = await Promise.all([query(Q.Query_W_Dawon_MBR_INV_REG_520000_000001, [fromDt, toDt]), query(Q.Query_W_Dawon_MBR_INV_REG_520000_000002, [fromDt, toDt])]);
  const sum = (k, list = rows) => list.reduce((n, r) => n + Number(r[k]), 0);
  return {
    kpi: { issueCnt: sum('issueCnt'), joinCnt: sum('joinCnt'), cancelCnt: sum('cancelCnt'), expireCnt: sum('expireCnt') },
    days: daysBetween(fromDt, toDt).map((dt) => {
      const d = rows.filter((r) => r.dt === dt);
      return { dt, friendCnt: sum('issueCnt', d.filter((r) => r.inviteTypeCd === 'FRIEND')), groupCnt: sum('issueCnt', d.filter((r) => r.inviteTypeCd === 'GROUP')), joinCnt: sum('joinCnt', d) };
    }),
    topInviters: top.map((t) => ({ ...t, issueCnt: Number(t.issueCnt), joinCnt: Number(t.joinCnt), validCnt: Number(t.validCnt) })),
  };
}

/** 3.2 초대 목록 */
export async function getList({ auth, fromDt, toDt, inviteTypeCd, inviteStsCd, keyword, ...paging }) {
  await assertStaff(auth);
  const like = keyword ? `%${keyword}%` : null;
  const p = [fromDt, toDt, inviteTypeCd, inviteTypeCd, inviteStsCd, inviteStsCd, like, like];
  const [rows, [cnt], allTypes, statuses] = await Promise.all([
    query(Q.Query_W_Dawon_MBR_INV_REG_520000_000003, [...p, ...limitOf(paging)]), query(Q.Query_W_Dawon_MBR_INV_REG_520000_000004, p), codesOf('INVITE_TYPE'), codesOf('INVITE_STS'),
  ]);
  const types = allTypes.filter((c) => ['FRIEND', 'GROUP'].includes(c.dtlCd)); // 배송 초대는 쓰지 않음 (D-53)
  const nm = (list, cd) => list.find((c) => c.dtlCd === cd)?.dtlNm ?? cd;
  return { ...paging, types, statuses, totalCnt: Number(cnt.totalCnt), list: rows.map((r) => ({ ...r, inviteTypeNm: nm(types, r.inviteTypeCd), inviteStsNm: nm(statuses, r.inviteStsCd) })) };
}

/** 3.3 한 회원의 유효한 초대 모두 취소 */
export async function cancelAll({ auth, inviterUserId, reasonCn }) {
  await assertStaff(auth);
  const r = await withTransactionRetry(async (tx) => {
    const cnt = (await tx.query(Q.Query_W_Dawon_MBR_INV_REG_520000_000005, [inviterUserId])).length;
    if (!cnt) throw await msgError(CODE.CONFLICT, 'MBR_E_0025');
    await tx.query(Q.Query_W_Dawon_MBR_INV_REG_520000_000006, [auth.userId, inviterUserId]);
    const noticeId = await nextId(tx, 'TB_NOTICE_MSG');
    const noticeTitle = await msg('MBR_I_0013');
    await tx.query(Q.Query_W_Dawon_MBR_INV_REG_520000_000007, [noticeId, inviterUserId, noticeTitle, await msg('MBR_I_0014', cnt, reasonCn), auth.userId, auth.userId]);
    return { cnt, notices: [{ userId: inviterUserId, noticeId, noticeTitle }] };
  });
  emitNotices(r.notices);
  return { canceledCnt: r.cnt };
}
