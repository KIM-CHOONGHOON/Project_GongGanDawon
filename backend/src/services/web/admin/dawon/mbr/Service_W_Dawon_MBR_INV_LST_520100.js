// Service_W_Dawon_MBR_INV_LST_520100 — 소속 수락 현황 (WEB 관리자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_MBR_INV_LST_520100 (소속 수락 현황).md §3 · 2027-01-01 작성 (D-68)
// 관리자는 소속을 대신 수락하거나 추가하지 않고, 30일 넘게 답이 없는 요청만 취소합니다.
import { query, withTransactionRetry } from '../../../../../common/db.js';
import { nextId } from '../../../../../common/idGenerator.js';
import { CODE } from '../../../../../common/response.js';
import { msg, msgError } from '../../../../../common/message.js';
import { codeNamer } from '../../../../../common/code.js';
import { assertStaff, limitOf } from '../../../../../common/adminInput.js';
import { emitNotices, emitToUser } from '../../../../../socket/socketServer.js';
import * as Q from '../../../../../queries/web/admin/dawon/mbr/Query_W_Dawon_MBR_INV_LST_520100.js';

const MAX = 500;
const cond = ({ overDays, keyword }) => [String(overDays), keyword ? `%${keyword}%` : null, keyword ? `%${keyword}%` : null];

/** 3.1 통계 */
export async function getStats({ auth, fromDt, toDt }) {
  await assertStaff(auth);
  const rows = await query(Q.Query_W_Dawon_MBR_INV_LST_520100_000001, [fromDt, toDt]);
  const cnt = (cd) => Number(rows.find((r) => r.joinStsCd === cd)?.cnt ?? 0);
  const k = { acceptCnt: cnt('ACCEPTED'), waitCnt: cnt('REQUESTED'), rejectCnt: cnt('REJECTED'), cancelCnt: cnt('CANCELED') };
  return { kpi: { requestCnt: Object.values(k).reduce((a, b) => a + b, 0), ...k } };
}

/** 3.2 수락 대기 목록 */
export async function getList({ auth, overDays, keyword, ...paging }) {
  await assertStaff(auth);
  const p = cond({ overDays, keyword });
  const [rows, [cnt], typeNm] = await Promise.all([query(Q.Query_W_Dawon_MBR_INV_LST_520100_000002, [...p, ...limitOf(paging)]), query(Q.Query_W_Dawon_MBR_INV_LST_520100_000003, p), codeNamer('GRP_TYPE')]);
  return { ...paging, totalCnt: Number(cnt.totalCnt), list: rows.map((r) => ({ ...r, grpTypeNm: typeNm(r.grpTypeCd), waitDays: Number(r.waitDays) })) };
}

/** 3.3 오래 기다린 요청 일괄 취소 — 한 번에 500건. 요청한 사람에게는 알림 하나로 묶음 */
export async function cancelOld({ auth, overDays, reasonCn }) {
  await assertStaff(auth);
  const r = await withTransactionRetry(async (tx) => {
    const rows = await tx.query(Q.Query_W_Dawon_MBR_INV_LST_520100_000008, cond({ overDays }));
    if (!rows.length) throw await msgError(CODE.CONFLICT, 'MBR_E_0026');
    const notices = [];
    const noticeTitle = await msg('MBR_I_0015');
    const notify = async (userId, cn, linkPgmId) => {
      const noticeId = await nextId(tx, 'TB_NOTICE_MSG');
      await tx.query(Q.Query_W_Dawon_MBR_INV_LST_520100_000007, [noticeId, userId, noticeTitle, cn, linkPgmId, auth.userId, auth.userId]);
      notices.push({ userId, noticeId, noticeTitle });
    };
    const byReq = new Map();
    for (const g of rows) {
      await tx.query(Q.Query_W_Dawon_MBR_INV_LST_520100_000004, [auth.userId, g.grpId, g.userId]);
      await notify(g.userId, await msg('MBR_I_0016', g.grpNm, reasonCn), 'W_Dawon_MBR_INV_LST_020100');
      if (Number(g.reqUserCnt) && g.reqUserId !== auth.userId) byReq.set(g.reqUserId, (byReq.get(g.reqUserId) ?? 0) + 1);
    }
    for (const [userId, n] of byReq) await notify(userId, await msg('MBR_I_0017', n, reasonCn), 'W_Dawon_MBR_GRP_LST_010000');
    return { rows, notices };
  });
  for (const g of r.rows) emitToUser(g.userId, 'group:changed', { grpId: g.grpId }); // 받은 회원의 "친구" 배지를 다시 셈
  emitNotices(r.notices);
  return { canceledCnt: r.rows.length, moreYn: r.rows.length === MAX ? 'Y' : 'N' };
}
