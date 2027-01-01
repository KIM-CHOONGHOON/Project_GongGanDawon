// Service_W_Dawon_TSK_STS_DSH_020000 — 대화방 실시간 현황 대시보드 (WEB 일반 사용자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_TSK_STS_DSH_020000 (대화방 실시간 현황 대시보드).md §3 · 2027-01-01 작성 (D-63)
// 자기 Query 파일만 호출합니다. 조회만 합니다.
import { query } from '../../../../../common/db.js';
import { CODE } from '../../../../../common/response.js';
import { msgError } from '../../../../../common/message.js';
import { codeNamer, codesOf } from '../../../../../common/code.js';
import * as Q from '../../../../../queries/web/user/dawon/tsk/Query_W_Dawon_TSK_STS_DSH_020000.js';

const numbers = (row) => Object.fromEntries(Object.entries(row).map(([k, v]) => [k, k.endsWith('Cnt') ? Number(v) : v]));

/** 3.1 현황 집계 */
export async function getDashboard({ auth, roomId, taskTypeCd, teamId }) {
  const [room] = await query(Q.Query_W_Dawon_TSK_STS_DSH_020000_000001, [auth.userId, auth.userId, roomId]);
  if (room?.leaveYn !== 'N') throw await msgError(CODE.FORBIDDEN, 'TSK_E_0001');
  const params = [roomId, taskTypeCd, taskTypeCd, teamId, teamId];
  const [[sum], byMember, alerts, dueSoon, teams, confirms, types, stsNm, reasonNm] = await Promise.all([
    query(Q.Query_W_Dawon_TSK_STS_DSH_020000_000002, params),
    query(Q.Query_W_Dawon_TSK_STS_DSH_020000_000003, params),
    query(Q.Query_W_Dawon_TSK_STS_DSH_020000_000004, params),
    query(Q.Query_W_Dawon_TSK_STS_DSH_020000_000005, params),
    query(Q.Query_W_Dawon_TSK_STS_DSH_020000_000006, [roomId]),
    query(Q.Query_W_Dawon_TSK_STS_DSH_020000_000007, params),
    codesOf('TASK_TYPE'),
    codeNamer('TASK_STS'),
    codeNamer('STS_REASON'),
  ]);
  const summary = numbers(sum);
  return {
    roomNm: room.roomNm,
    types,
    teams,
    summary: { ...summary, doneRate: summary.totalCnt ? Math.round((summary.doneCnt / summary.totalCnt) * 1000) / 10 : 0 },
    byMember: byMember.map(numbers),
    alertTasks: alerts.map((t) => ({ ...t, taskStsNm: stsNm(t.taskStsCd), reasonNm: t.reasonCd ? reasonNm(t.reasonCd) : null })),
    dueSoonTasks: dueSoon,
    confirmPending: confirms.map(numbers),
  };
}
