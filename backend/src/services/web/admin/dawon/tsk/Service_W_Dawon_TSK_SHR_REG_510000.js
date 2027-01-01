// Service_W_Dawon_TSK_SHR_REG_510000 — 관리자 업무 배정 등록 (WEB 관리자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_TSK_SHR_REG_510000 (관리자 업무 배정 등록).md §3 · 2027-01-01 작성 (D-67)
// 담당자마다 업무 1건을 만듭니다(D-22). 회원끼리의 1:1 대화방에는 배정할 수 없습니다.
import { query, withTransactionRetry } from '../../../../../common/db.js';
import { nextId } from '../../../../../common/idGenerator.js';
import { CODE } from '../../../../../common/response.js';
import { badInput, msg, msgError } from '../../../../../common/message.js';
import { codeNamer, codesOf } from '../../../../../common/code.js';
import { assertStaff, limitOf } from '../../../../../common/adminInput.js';
import { emitNotices, emitToRoom, emitToUser } from '../../../../../socket/socketServer.js';
import * as Q from '../../../../../queries/web/admin/dawon/tsk/Query_W_Dawon_TSK_SHR_REG_510000.js';

const ASSIGNABLE = ['GROUP', 'STAFF'];
const nowKst = () => new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 19).replace('T', ' ');

/** 3.1 대화방 검색 */
export async function getRooms({ auth, keyword, ...paging }) {
  await assertStaff(auth);
  const like = `%${keyword}%`;
  const [rows, typeNm] = await Promise.all([query(Q.Query_W_Dawon_TSK_SHR_REG_510000_000001, [like, like, ...limitOf(paging)]), codeNamer('ROOM_TYPE')]);
  return { ...paging, totalCnt: Number(rows[0]?.totalCnt ?? 0), rooms: rows.map(({ totalCnt, ...r }) => ({ ...r, roomTypeNm: typeNm(r.roomTypeCd), mbrCnt: Number(r.mbrCnt) })) };
}

async function loadRoom(run, roomId) {
  const rows = await run(Q.Query_W_Dawon_TSK_SHR_REG_510000_000002, [roomId]);
  if (!rows.length) throw await msgError(CODE.NOT_FOUND, 'CHT_E_0001');
  if (!ASSIGNABLE.includes(rows[0].roomTypeCd)) throw await msgError(CODE.FORBIDDEN, 'TSK_E_0019');
  if (rows[0].closedYn === 'Y') throw await msgError(CODE.CONFLICT, 'CHT_E_0002');
  return rows;
}

/** 3.2 담당자 후보와 팀 */
export async function getMembers({ auth, roomId }) {
  await assertStaff(auth);
  const [rows, teams, taskTypes, roleNm] = await Promise.all([loadRoom(query, roomId), query(Q.Query_W_Dawon_TSK_SHR_REG_510000_000007, [roomId]), codesOf('TASK_TYPE'), codeNamer('ROOM_ROLE')]);
  return { roomId, roomNm: rows[0].roomNm, teams, taskTypes, members: rows.map((m) => ({ userId: m.userId, userNm: m.userNm, dispNm: m.dispNm, roomRoleNm: roleNm(m.roomRoleCd) })) };
}

/** 3.3 배정 — 한 건이라도 실패하면 모두 되돌림 */
export async function assign({ auth, roomId, input, userIds }) {
  await assertStaff(auth);
  if (input.dueDt <= nowKst()) throw await badInput('TSK_E_0021');
  const r = await withTransactionRetry(async (tx) => {
    const rows = await loadRoom(tx.query, roomId);
    if (userIds.some((id) => !rows.some((m) => m.userId === id))) throw await badInput('TSK_E_0007');
    if (input.teamId && !(await tx.query(Q.Query_W_Dawon_TSK_SHR_REG_510000_000007, [roomId])).some((t) => t.teamId === input.teamId)) throw await badInput('TSK_E_0008');
    const noticeTitle = await msg('TSK_I_0012');
    const noticeCn = await msg('TSK_I_0004', rows[0].roomNm, input.taskTitle, input.allDayYn === 'Y' ? input.dueDt.slice(0, 10) : input.dueDt.slice(0, 16));
    const tasks = [];
    const notices = [];
    for (const userId of userIds) {
      const taskId = await nextId(tx, 'TB_TASK_ITEM');
      await tx.query(Q.Query_W_Dawon_TSK_SHR_REG_510000_000003, [taskId, roomId, input.teamId, input.taskTypeCd, input.taskTitle, input.taskCn, input.placeNm, input.startDt, input.dueDt, input.allDayYn, userId, auth.userId, auth.userId]);
      await tx.query(Q.Query_W_Dawon_TSK_SHR_REG_510000_000008, [taskId, userId, auth.userId, auth.userId]);
      const msgId = await nextId(tx, 'TB_CHAT_MSG');
      await tx.query(Q.Query_W_Dawon_TSK_SHR_REG_510000_000004, [msgId, roomId, auth.userId, taskId, auth.userId, auth.userId]);
      tasks.push({ taskId, assigneeUserId: userId, msgId });
      if (userId !== auth.userId) {
        const noticeId = await nextId(tx, 'TB_NOTICE_MSG');
        await tx.query(Q.Query_W_Dawon_TSK_SHR_REG_510000_000006, [noticeId, userId, noticeTitle, noticeCn, taskId, auth.userId, auth.userId]);
        notices.push({ userId, noticeId, noticeTitle });
      }
    }
    await tx.query(Q.Query_W_Dawon_TSK_SHR_REG_510000_000005, [tasks.at(-1).msgId, auth.userId, roomId]);
    return { tasks, notices, me: rows.find((m) => m.userId === auth.userId) };
  });

  const regDt = nowKst();
  const card = { taskTypeCd: input.taskTypeCd, taskTitle: input.taskTitle, startDt: input.startDt, dueDt: input.dueDt, allDayYn: input.allDayYn, taskStsCd: 'PENDING', cancelYn: 'N' };
  for (const t of r.tasks) {
    // 대화방에 없는 관리자가 보낸 카드는 이름 대신 "공간다원 관리자"로 보입니다(회원 대화방 조회와 같은 기준)
    emitToRoom(roomId, 'message:new', { msgId: t.msgId, roomId, sendUserId: auth.userId, sendDispNm: r.me?.dispNm ?? '공간다원 관리자', adminYn: r.me ? 'N' : 'Y', msgTypeCd: 'TASK', msgCn: null, regDt, task: { taskId: t.taskId, ...card } });
  }
  const [users, [summary]] = await Promise.all([query(Q.Query_W_Dawon_TSK_SHR_REG_510000_000009, [roomId]), query(Q.Query_W_Dawon_TSK_SHR_REG_510000_000010, [roomId])]);
  const counts = Object.fromEntries(Object.entries(summary).map(([k, v]) => [k, Number(v)]));
  for (const u of users) {
    emitToUser(u.userId, 'room:updated', { roomId, lastMsgCn: '[업무]', lastMsgDt: regDt, unreadCnt: Number(u.unreadCnt) });
    emitToUser(u.userId, 'task:changed', { roomId, action: 'CREATED', task: null, summary: counts });
  }
  emitNotices(r.notices);
  return { tasks: r.tasks };
}
