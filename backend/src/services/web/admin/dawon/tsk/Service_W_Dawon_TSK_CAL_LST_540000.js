// Service_W_Dawon_TSK_CAL_LST_540000 — 전체 팀 일정 현황 (WEB 관리자, 조회만)
// 거래별 MD: docs/Web/Dawon/W_Dawon_TSK_CAL_LST_540000 (전체 팀 일정 현황).md §3 · 2027-01-01 작성 (D-67)
import { query } from '../../../../../common/db.js';
import { assertStaff, limitOf } from '../../../../../common/adminInput.js';
import * as Q from '../../../../../queries/web/admin/dawon/tsk/Query_W_Dawon_TSK_CAL_LST_540000.js';

const rate = (n, total) => (total ? Math.round((n / total) * 1000) / 10 : null);

/** 3.1 팀별 집계 */
export async function getList({ auth, fromDt, toDt, keyword, ...paging }) {
  await assertStaff(auth);
  const like = keyword ? `%${keyword}%` : null;
  const rows = await query(Q.Query_W_Dawon_TSK_CAL_LST_540000_000002, [toDt, fromDt, like, like, like, ...limitOf(paging)]);
  return {
    ...paging, totalCnt: Number(rows[0]?.totalCnt ?? 0),
    list: rows.map((r) => ({ teamId: r.teamId, teamNm: r.teamNm, roomNm: r.roomNm, taskCnt: Number(r.taskCnt), mbrCnt: Number(r.mbrCnt), confirmRate: rate(Number(r.acceptCnt), Number(r.mbrCnt)), doneRate: rate(Number(r.doneCnt), Number(r.taskCnt)), incompleteCnt: Number(r.incompleteCnt) })),
  };
}

/** 3.2 한 팀의 일정 */
export async function getTasks({ auth, teamId, fromDt, toDt }) {
  await assertStaff(auth);
  const rows = await query(Q.Query_W_Dawon_TSK_CAL_LST_540000_000001, [teamId, toDt, fromDt]);
  return { list: rows.map((t) => ({ ...t, mbrCnt: Number(t.mbrCnt), acceptCnt: Number(t.acceptCnt), doneCnt: Number(t.doneCnt) })) };
}
