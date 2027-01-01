// Service_A_Dawon_TSK_CAL_LST_040000 — 팀 일정 달력 (안드로이드, 2027-01-01 D-72)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_TSK_CAL_LST_040000 (팀 일정 달력).md §3 · 2027-01-01 작성 (D-63)
// 자기 Query 파일만 호출합니다. 대화방을 고르지 않으면 모든 대화방에서 내가 참석자·담당자인 일정을 보여 줍니다.
import {
  calendarRange,
  CODE,
  codesOf,
  msgError,
  query,
} from '../../backend/kit.js';
import * as Q from '../../Query/tsk/Query_A_Dawon_TSK_CAL_LST_040000.js';

const MAX_ROWS = 500;

/** 3.1 달력 조회 */
export async function getCalendar({ auth, roomId, viewCd, baseDt, teamId, myYn, taskStsCds }) {
  if (roomId) {
    const [row] = await query(Q.Query_A_Dawon_TSK_CAL_LST_040000_000001, [auth.userId, roomId]);
    if (row?.leaveYn !== 'N') throw await msgError(CODE.FORBIDDEN, 'TSK_E_0001');
  }
  const range = calendarRange(viewCd, baseDt);
  const mine = roomId ? myYn : 'Y';
  const [rooms, teams, rows, types, statuses] = await Promise.all([
    query(Q.Query_A_Dawon_TSK_CAL_LST_040000_000007, [auth.userId, auth.userId]),
    roomId ? query(Q.Query_A_Dawon_TSK_CAL_LST_040000_000002, [roomId]) : [],
    query(Q.Query_A_Dawon_TSK_CAL_LST_040000_000003, [
      auth.userId, auth.userId, roomId, roomId, teamId, teamId, mine, taskStsCds, taskStsCds, range.toDt, range.fromDt,
    ]),
    codesOf('TASK_TYPE'),
    codesOf('TASK_STS'),
  ]);
  const num = (v) => Number(v ?? 0);
  return {
    range,
    rooms,
    teams,
    types,
    statuses,
    overYn: rows.length > MAX_ROWS ? 'Y' : 'N',
    tasks: rows.slice(0, MAX_ROWS).map((t) => ({
      ...t,
      roomNm: rooms.find((r) => r.roomId === t.roomId)?.roomNm ?? '',
      mbrCnt: num(t.mbrCnt), acceptCnt: num(t.acceptCnt), waitCnt: num(t.waitCnt), doneCnt: num(t.doneCnt),
    })),
  };
}
