// Service_W_Dawon_TSK_SHR_REG_010000 — 일정·약속·업무 공유 등록·수정·취소 (WEB 일반 사용자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_TSK_SHR_REG_010000 (일정·약속·업무 공유 등록).md §3 · 2027-01-01 작성 (D-63)
// 자기 Query 파일만 호출합니다. 변경은 트랜잭션, 소켓 발신은 커밋 뒤에 합니다.
import { query, withTransactionRetry } from '../../../../../common/db.js';
import { CODE } from '../../../../../common/response.js';
import { badInput, msg, msgError } from '../../../../../common/message.js';
import { codesOf } from '../../../../../common/code.js';
import { nextId } from '../../../../../common/idGenerator.js';
import { calcTaskSts } from '../../../../../common/tsk/taskRule.js';
import { emitNotices, emitToRoom, emitToUser } from '../../../../../socket/socketServer.js';
import * as Q from '../../../../../queries/web/user/dawon/tsk/Query_W_Dawon_TSK_SHR_REG_010000.js';

const DETAIL_PGM_ID = 'W_Dawon_TSK_STS_REG_010200'; // 알림을 누르면 열리는 화면
const nowKst = () => new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 19).replace('T', ' ');
const whenOf = (t) => (t.allDayYn === 'Y' ? t.dueDt.slice(0, 10) : t.dueDt.slice(0, 16));

/** 대화방 참여자와 내 행 — 참여자가 아니면 4030 */
async function loadRoom(run, auth, roomId) {
  const members = await run(Q.Query_W_Dawon_TSK_SHR_REG_010000_000001, [roomId]);
  const me = members.find((m) => m.userId === auth.userId);
  if (!me) throw await msgError(CODE.FORBIDDEN, 'TSK_E_0001');
  return { roomTypeCd: me.roomTypeCd, roomNm: me.roomNm, closedYn: me.closedYn, me, members };
}

/** 쓰기 조건 — 운영 중인 방, 1:1 방은 서로 친구일 때만 (일정 글로 메시지 제한을 피하지 못하게) */
async function assertWritable(run, auth, room) {
  if (room.closedYn === 'Y') throw await msgError(CODE.FORBIDDEN, 'TSK_E_0003');
  if (room.roomTypeCd !== 'DIRECT') return;
  const peer = room.members.find((m) => m.userId !== auth.userId);
  const [f] = peer ? await run(Q.Query_W_Dawon_TSK_SHR_REG_010000_000009, [auth.userId, peer.userId, peer.userId, auth.userId]) : [];
  if (Number(f?.okCnt ?? 0) !== 2) throw await msgError(CODE.FORBIDDEN, 'TSK_E_0004');
}

/** 수정·취소 권한 — 등록자, 등록자가 대화방을 나갔으면 방장 */
async function assertOwner(auth, task, room) {
  if (task.regUserId === auth.userId) return;
  if (room.me.roomRoleCd === 'OWNER' && !room.members.some((m) => m.userId === task.regUserId)) return;
  throw await msgError(CODE.FORBIDDEN, 'TSK_E_0009');
}

async function assertInput(run, roomId, room, input) {
  if (input.members.some((m) => !room.members.some((r) => r.userId === m.userId))) throw await badInput('TSK_E_0007');
  if (!input.members.some((m) => m.taskMbrRoleCd === 'ASSIGNEE')) throw await badInput('TSK_E_0006');
  if (input.teamId) {
    const teams = await run(Q.Query_W_Dawon_TSK_SHR_REG_010000_000006, [roomId]);
    if (!teams.some((t) => t.teamId === input.teamId)) throw await badInput('TSK_E_0008');
  }
}

const teamOf = (input) => input.teamId ?? null;
const assigneeOf = (input) => input.members.find((m) => m.taskMbrRoleCd === 'ASSIGNEE').userId;

async function addNotices(tx, auth, { titleCd, task, roomNm, userIds }) {
  const notices = [];
  const noticeTitle = await msg(titleCd);
  const noticeCn = await msg('TSK_I_0004', roomNm, task.taskTitle, whenOf(task));
  for (const userId of new Set(userIds)) {
    if (userId === auth.userId) continue;
    const noticeId = await nextId(tx, 'TB_NOTICE_MSG');
    await tx.query(Q.Query_W_Dawon_TSK_SHR_REG_010000_000005, [noticeId, userId, noticeTitle, noticeCn, DETAIL_PGM_ID, task.taskId, auth.userId, auth.userId]);
    notices.push({ userId, noticeId, noticeTitle });
  }
  return notices;
}

async function addSystemMsg(tx, auth, roomId, msgCn) {
  const msgId = await nextId(tx, 'TB_CHAT_MSG');
  await tx.query(Q.Query_W_Dawon_TSK_SHR_REG_010000_000015, [msgId, roomId, auth.userId, msgCn, auth.userId, auth.userId]);
  await tx.query(Q.Query_W_Dawon_TSK_SHR_REG_010000_000004, [msgId, auth.userId, roomId]);
  return { msgId, msgTypeCd: 'SYSTEM', msgCn };
}

/** 커밋 뒤 발신 — 대화방 메시지, 참여자별 목록 갱신과 일정 변경(task:changed), 알림 */
async function emitAll({ auth, roomId, room, action, task, message, notices }) {
  const regDt = nowKst();
  emitToRoom(roomId, 'message:new', { ...message, roomId, sendUserId: auth.userId, sendDispNm: room.me.dispNm, regDt });
  const [users, [summary]] = await Promise.all([
    query(Q.Query_W_Dawon_TSK_SHR_REG_010000_000016, [roomId]),
    query(Q.Query_W_Dawon_TSK_SHR_REG_010000_000017, [roomId]),
  ]);
  const counts = Object.fromEntries(Object.entries(summary).map(([k, v]) => [k, Number(v)]));
  for (const u of users) {
    emitToUser(u.userId, 'room:updated', { roomId, lastMsgCn: message.msgTypeCd === 'TASK' ? '[업무]' : message.msgCn, lastMsgDt: regDt, unreadCnt: Number(u.unreadCnt) });
    emitToUser(u.userId, 'task:changed', { roomId, action, task, summary: counts });
  }
  emitNotices(notices);
}

const cardOf = (t, cancelYn = 'N') => ({ taskId: t.taskId, taskTypeCd: t.taskTypeCd, taskTitle: t.taskTitle, startDt: t.startDt, dueDt: t.dueDt, allDayYn: t.allDayYn, taskStsCd: t.taskStsCd, cancelYn });

/** 3.1 등록 화면 정보 — 참여자·팀·코드, 수정이면 지금 값 */
export async function getForm({ auth, roomId, taskId }) {
  let task = null;
  if (taskId) {
    [task] = await query(Q.Query_W_Dawon_TSK_SHR_REG_010000_000010, [taskId]);
    if (!task) throw await msgError(CODE.NOT_FOUND, 'TSK_E_0002');
  }
  const id = task?.roomId ?? roomId;
  const room = await loadRoom(query, auth, id);
  await assertWritable(query, auth, room);
  if (task) await assertOwner(auth, task, room);
  const [teams, teamMbrs, taskTypes, mbrRoles, taskMbrs] = await Promise.all([
    query(Q.Query_W_Dawon_TSK_SHR_REG_010000_000006, [id]),
    query(Q.Query_W_Dawon_TSK_SHR_REG_010000_000007, [id]),
    codesOf('TASK_TYPE'),
    codesOf('TASK_MBR_ROLE'),
    task ? query(Q.Query_W_Dawon_TSK_SHR_REG_010000_000011, [taskId]) : [],
  ]);
  return {
    roomId: id,
    roomNm: room.roomNm ?? room.members.find((m) => m.userId !== auth.userId)?.dispNm ?? '대화방',
    taskTypes,
    mbrRoles,
    members: room.members.map((m) => ({ userId: m.userId, dispNm: m.dispNm, meYn: m.userId === auth.userId ? 'Y' : 'N' })),
    teams: teams.map((t) => ({ ...t, userIds: teamMbrs.filter((m) => m.teamId === t.teamId && room.members.some((r) => r.userId === m.userId)).map((m) => m.userId) })),
    task: task && {
      taskId, taskTypeCd: task.taskTypeCd, taskTitle: task.taskTitle, taskCn: task.taskCn, placeNm: task.placeNm, startDt: task.startDt, dueDt: task.dueDt, allDayYn: task.allDayYn, teamId: task.teamId,
      members: taskMbrs.filter((m) => room.members.some((r) => r.userId === m.userId)).map(({ userId, taskMbrRoleCd }) => ({ userId, taskMbrRoleCd })),
    },
  };
}

/** 3.2 등록 */
export async function createTask({ auth, roomId, input }) {
  const r = await withTransactionRetry(async (tx) => {
    const room = await loadRoom(tx.query, auth, roomId);
    await assertWritable(tx.query, auth, room);
    await assertInput(tx.query, roomId, room, input);
    const taskId = await nextId(tx, 'TB_TASK_ITEM');
    await tx.query(Q.Query_W_Dawon_TSK_SHR_REG_010000_000002, [
      taskId, roomId, teamOf(input), input.taskTypeCd, input.taskTitle, input.taskCn, input.placeNm, input.startDt, input.dueDt, input.allDayYn, assigneeOf(input), auth.userId, auth.userId,
    ]);
    for (const m of input.members) {
      const sts = m.userId === auth.userId ? 'ACCEPT' : 'WAIT'; // 등록한 본인은 참석으로
      await tx.query(Q.Query_W_Dawon_TSK_SHR_REG_010000_000008, [taskId, m.userId, m.taskMbrRoleCd, sts, sts, auth.userId, auth.userId]);
    }
    const msgId = await nextId(tx, 'TB_CHAT_MSG');
    await tx.query(Q.Query_W_Dawon_TSK_SHR_REG_010000_000003, [msgId, roomId, auth.userId, taskId, auth.userId, auth.userId]);
    await tx.query(Q.Query_W_Dawon_TSK_SHR_REG_010000_000004, [msgId, auth.userId, roomId]);
    const task = { ...input, taskId, taskStsCd: 'PENDING' };
    const notices = await addNotices(tx, auth, { titleCd: 'TSK_I_0001', task, roomNm: room.roomNm ?? room.me.dispNm, userIds: input.members.map((m) => m.userId) });
    return { room, task, notices, message: { msgId, msgTypeCd: 'TASK', msgCn: null, task: cardOf(task) } };
  });
  await emitAll({ auth, roomId, action: 'CREATED', ...r, task: cardOf(r.task) });
  return { taskId: r.task.taskId, memberCnt: input.members.length };
}

/** 3.3 수정 — 일시가 바뀌면 참석 응답을 다시 받고, 참석자가 바뀌면 전체 상태를 다시 계산 */
export async function updateTask({ auth, taskId, input }) {
  const r = await withTransactionRetry(async (tx) => {
    const [old] = await tx.query(Q.Query_W_Dawon_TSK_SHR_REG_010000_000010, [taskId]);
    if (!old) throw await msgError(CODE.NOT_FOUND, 'TSK_E_0002');
    const room = await loadRoom(tx.query, auth, old.roomId);
    await assertWritable(tx.query, auth, room);
    await assertOwner(auth, old, room);
    await assertInput(tx.query, old.roomId, room, input);
    await tx.query(Q.Query_W_Dawon_TSK_SHR_REG_010000_000012, [
      teamOf(input), input.taskTypeCd, input.taskTitle, input.taskCn, input.placeNm, input.startDt, input.dueDt, input.dueDt, input.allDayYn, assigneeOf(input), auth.userId, taskId,
    ]);
    const before = await tx.query(Q.Query_W_Dawon_TSK_SHR_REG_010000_000011, [taskId]);
    for (const b of before) {
      const now = input.members.find((m) => m.userId === b.userId);
      if (!now) await tx.query(Q.Query_W_Dawon_TSK_SHR_REG_010000_000014, [auth.userId, taskId, b.userId]);
      else if (now.taskMbrRoleCd !== b.taskMbrRoleCd) await tx.query(Q.Query_W_Dawon_TSK_SHR_REG_010000_000020, [now.taskMbrRoleCd, auth.userId, taskId, b.userId]);
    }
    for (const m of input.members.filter((x) => !before.some((b) => b.userId === x.userId))) {
      const sts = m.userId === auth.userId ? 'ACCEPT' : 'WAIT';
      await tx.query(Q.Query_W_Dawon_TSK_SHR_REG_010000_000008, [taskId, m.userId, m.taskMbrRoleCd, sts, sts, auth.userId, auth.userId]);
    }
    if (old.startDt !== input.startDt || old.dueDt !== input.dueDt) await tx.query(Q.Query_W_Dawon_TSK_SHR_REG_010000_000018, [auth.userId, taskId, auth.userId]);

    const taskStsCd = calcTaskSts(await tx.query(Q.Query_W_Dawon_TSK_SHR_REG_010000_000011, [taskId])) ?? old.taskStsCd;
    if (taskStsCd !== old.taskStsCd) await tx.query(Q.Query_W_Dawon_TSK_SHR_REG_010000_000019, [taskStsCd, taskStsCd, auth.userId, taskId]);
    const task = { ...input, taskId, taskStsCd };
    const message = await addSystemMsg(tx, auth, old.roomId, await msg('TSK_I_0007', room.me.dispNm, input.taskTitle));
    const added = input.members.filter((x) => !before.some((b) => b.userId === x.userId)).map((m) => m.userId);
    const common = { task, roomNm: room.roomNm ?? room.me.dispNm };
    const notices = [
      ...(await addNotices(tx, auth, { ...common, titleCd: 'TSK_I_0001', userIds: added })),
      ...(await addNotices(tx, auth, { ...common, titleCd: 'TSK_I_0002', userIds: input.members.map((m) => m.userId).filter((u) => !added.includes(u)) })),
    ];
    return { roomId: old.roomId, room, task: cardOf(task), notices, message };
  });
  await emitAll({ auth, action: 'UPDATED', ...r });
  return { taskId };
}

/** 3.4 취소 (논리 삭제) */
export async function cancelTask({ auth, taskId }) {
  const r = await withTransactionRetry(async (tx) => {
    const [task] = await tx.query(Q.Query_W_Dawon_TSK_SHR_REG_010000_000010, [taskId]);
    if (!task) throw await msgError(CODE.NOT_FOUND, 'TSK_E_0002');
    const room = await loadRoom(tx.query, auth, task.roomId);
    await assertWritable(tx.query, auth, room);
    await assertOwner(auth, task, room);
    await tx.query(Q.Query_W_Dawon_TSK_SHR_REG_010000_000013, [auth.userId, taskId]);
    const message = await addSystemMsg(tx, auth, task.roomId, await msg('TSK_I_0008', room.me.dispNm, task.taskTitle));
    const mbrs = await tx.query(Q.Query_W_Dawon_TSK_SHR_REG_010000_000011, [taskId]);
    const userIds = mbrs.map((m) => m.userId).filter((u) => room.members.some((x) => x.userId === u));
    const notices = await addNotices(tx, auth, { titleCd: 'TSK_I_0003', task, roomNm: room.roomNm ?? room.me.dispNm, userIds });
    return { roomId: task.roomId, room, task: cardOf(task, 'Y'), notices, message };
  });
  await emitAll({ auth, action: 'CANCELED', ...r });
  return { taskId };
}
