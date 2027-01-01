// Service_W_Dawon_MBR_FRD_LST_530000 — 친구 요청·신고 현황 (WEB 관리자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_MBR_FRD_LST_530000 (친구 요청·신고 현황).md §3 · 2027-01-01 작성 (D-68)
// 처리 사유는 관리자만 보고, 신고한 회원에게는 결과만 알립니다. 신고당한 회원에게는 알리지 않습니다.
import { query, withTransactionRetry } from '../../../../../common/db.js';
import { nextId } from '../../../../../common/idGenerator.js';
import { CODE } from '../../../../../common/response.js';
import { msg, msgError } from '../../../../../common/message.js';
import { codeNamer, codesOf } from '../../../../../common/code.js';
import { assertStaff, daysBetween, limitOf } from '../../../../../common/adminInput.js';
import { emitNotices } from '../../../../../socket/socketServer.js';
import * as Q from '../../../../../queries/web/admin/dawon/mbr/Query_W_Dawon_MBR_FRD_LST_530000.js';

const KINDS = ['requestCnt', 'acceptCnt', 'rejectCnt', 'blockCnt'];

/** 3.1 친구 요청 통계 */
export async function getStats({ auth, fromDt, toDt }) {
  await assertStaff(auth);
  const [rows, top] = await Promise.all([query(Q.Query_W_Dawon_MBR_FRD_LST_530000_000001, KINDS.flatMap(() => [fromDt, toDt])), query(Q.Query_W_Dawon_MBR_FRD_LST_530000_000002, [])]);
  const days = daysBetween(fromDt, toDt).map((dt) => ({ dt, ...Object.fromEntries(KINDS.map((k) => [k, Number(rows.find((r) => r.kind === k && r.dt === dt)?.cnt ?? 0)])) }));
  return {
    kpi: Object.fromEntries(KINDS.map((k) => [k, days.reduce((n, d) => n + d[k], 0)])), days,
    topRequesters: top.map((t) => ({ ...t, reqCnt7d: Number(t.reqCnt7d), rejectCnt: Number(t.rejectCnt), blockCnt: Number(t.blockCnt) })),
  };
}

/** 3.2 신고 목록 — 본인이 신고했거나 신고당한 건은 처리할 수 없음(procAbleYn) */
export async function getReports({ auth, reportStsCd, reportReasonCd, ...paging }) {
  await assertStaff(auth);
  const p = [reportStsCd, reportStsCd, reportReasonCd, reportReasonCd];
  const [rows, [cnt], reasons, statuses, reasonNm, stsNm] = await Promise.all([
    query(Q.Query_W_Dawon_MBR_FRD_LST_530000_000003, [...p, ...limitOf(paging)]), query(Q.Query_W_Dawon_MBR_FRD_LST_530000_000004, p), codesOf('REPORT_REASON'), codesOf('REPORT_STS'), codeNamer('REPORT_REASON'), codeNamer('REPORT_STS'),
  ]);
  return {
    ...paging, totalCnt: Number(cnt.totalCnt), waitCnt: Number(cnt.waitCnt), reasons, statuses,
    list: rows.map(({ reporterUserId, ...r }) => ({
      ...r, targetReportCnt: Number(r.targetReportCnt), reportReasonNm: reasonNm(r.reportReasonCd), reportStsNm: stsNm(r.reportStsCd),
      procAbleYn: r.reportStsCd === 'RECEIVED' && ![reporterUserId, r.targetUserId].includes(auth.userId) ? 'Y' : 'N',
    })),
  };
}

/** 3.3 신고 처리 */
export async function process({ auth, reportId, reportStsCd, reasonCn }) {
  await assertStaff(auth);
  const notices = await withTransactionRetry(async (tx) => {
    const [p] = await tx.query(Q.Query_W_Dawon_MBR_FRD_LST_530000_000005, [reportId]);
    if (!p) throw await msgError(CODE.NOT_FOUND, 'MBR_E_0027');
    if (p.reportStsCd !== 'RECEIVED') throw await msgError(CODE.CONFLICT, 'MBR_E_0027');
    if ([p.reporterUserId, p.targetUserId].includes(auth.userId)) throw await msgError(CODE.FORBIDDEN, 'MBR_E_0028');
    await tx.query(Q.Query_W_Dawon_MBR_FRD_LST_530000_000006, [reportStsCd, reasonCn, auth.userId, reportId]);
    const noticeId = await nextId(tx, 'TB_NOTICE_MSG');
    const noticeTitle = await msg('MBR_I_0018');
    await tx.query(Q.Query_W_Dawon_MBR_FRD_LST_530000_000007, [noticeId, p.reporterUserId, noticeTitle, await msg(reportStsCd === 'REVIEWED' ? 'MBR_I_0019' : 'MBR_I_0020'), auth.userId, auth.userId]);
    return [{ userId: p.reporterUserId, noticeId, noticeTitle }];
  });
  emitNotices(notices);
  return {};
}
