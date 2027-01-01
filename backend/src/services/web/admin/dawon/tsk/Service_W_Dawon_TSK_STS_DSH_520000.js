// Service_W_Dawon_TSK_STS_DSH_520000 — 전체 업무 현황 대시보드 (WEB 관리자, 조회만)
// 거래별 MD: docs/Web/Dawon/W_Dawon_TSK_STS_DSH_520000 (전체 업무 현황 대시보드).md §3 · 2027-01-01 작성 (D-67)
import { query } from '../../../../../common/db.js';
import { codeNamer, codesOf } from '../../../../../common/code.js';
import { assertStaff, daysBetween, kstDay, limitOf } from '../../../../../common/adminInput.js';
import * as Q from '../../../../../queries/web/admin/dawon/tsk/Query_W_Dawon_TSK_STS_DSH_520000.js';

const CNT = ['totalCnt', 'doneCnt', 'delayedCnt', 'incompleteCnt', 'pendingCnt'];
const numbers = (r) => {
  const o = { ...r };
  for (const k of CNT) if (k in o) o[k] = Number(o[k]);
  return { ...o, doneRate: o.totalCnt ? Math.round((o.doneCnt / o.totalCnt) * 1000) / 10 : null };
};
const cond = ({ fromDt, toDt, taskTypeCd }) => [fromDt, toDt, taskTypeCd, taskTypeCd];

/** 3.1 집계 */
export async function getStats({ auth, ...c }) {
  await assertStaff(auth);
  const p = cond(c);
  const [[sum], rooms, users, trend, reasons, teams, taskTypes, reasonNm] = await Promise.all([
    query(Q.Query_W_Dawon_TSK_STS_DSH_520000_000001, p), query(Q.Query_W_Dawon_TSK_STS_DSH_520000_000002, p), query(Q.Query_W_Dawon_TSK_STS_DSH_520000_000003, p),
    query(Q.Query_W_Dawon_TSK_STS_DSH_520000_000004, [c.taskTypeCd, c.taskTypeCd]), query(Q.Query_W_Dawon_TSK_STS_DSH_520000_000005, p), query(Q.Query_W_Dawon_TSK_STS_DSH_520000_000007, p), codesOf('TASK_TYPE'), codeNamer('STS_REASON'),
  ]);
  return {
    taskTypes, summary: numbers(sum), topRooms: rooms.map(numbers), topAssignees: users.map(numbers), topTeams: teams.map(numbers),
    dailyTrend: daysBetween(kstDay(-29), kstDay()).map((dt) => { const d = trend.find((t) => t.dt === dt); return { dt, doneCnt: Number(d?.doneCnt ?? 0), delayedCnt: Number(d?.delayedCnt ?? 0), incompleteCnt: Number(d?.incompleteCnt ?? 0) }; }),
    reasons: reasons.map((r) => ({ reasonCd: r.reasonCd, reasonNm: reasonNm(r.reasonCd), delayedCnt: Number(r.delayedCnt), incompleteCnt: Number(r.incompleteCnt) })),
  };
}

/** 3.2 지연·미완료 목록 */
export async function getAlerts({ auth, taskStsCd, page, size, ...c }) {
  await assertStaff(auth);
  const [rows, reasonNm] = await Promise.all([query(Q.Query_W_Dawon_TSK_STS_DSH_520000_000006, [...cond(c), taskStsCd, taskStsCd, ...limitOf({ page, size })]), codeNamer('STS_REASON')]);
  return { page, size, totalCnt: Number(rows[0]?.totalCnt ?? 0), tasks: rows.map(({ totalCnt, ...t }) => ({ ...t, reasonNm: t.reasonCd ? reasonNm(t.reasonCd) : null, elapsedDays: Number(t.elapsedDays) })) };
}
