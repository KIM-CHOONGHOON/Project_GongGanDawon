// Service_W_Dawon_CHT_ROM_DTL_520000 — 대화방 운영 관리 (WEB 관리자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_CHT_ROM_DTL_520000 (대화방 운영 관리).md §3 · 2027-01-01 작성 (D-67)
// 관리자는 메시지 본문을 볼 수 없고 대화방 채널에 입장하지 않습니다. 서버가 커밋 뒤 발신만 합니다.
import { query, withTransactionRetry } from '../../../../../common/db.js';
import { nextId } from '../../../../../common/idGenerator.js';
import { CODE } from '../../../../../common/response.js';
import { badInput, msg, msgError } from '../../../../../common/message.js';
import { codeNamer } from '../../../../../common/code.js';
import { assertStaff, daysBetween, kstDay } from '../../../../../common/adminInput.js';
import { calcTaskSts } from '../../../../../common/tsk/taskRule.js';
import { emitNotices, emitToRoom, emitToUser, removeUserFromRoom } from '../../../../../socket/socketServer.js';
import * as Q from '../../../../../queries/web/admin/dawon/cht/Query_W_Dawon_CHT_ROM_DTL_520000.js';

const isOneToOne = (room) => room.roomTypeCd === 'DIRECT' || (room.roomTypeCd === 'STAFF' && !room.orgRoomNm);
const nowKst = () => new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 19).replace('T', ' ');
const toCounts = (row) => Object.fromEntries(Object.entries(row).map(([k, v]) => [k, Number(v)]));

async function findRoom(run, roomId) {
  const [room] = await run(Q.Query_W_Dawon_CHT_ROM_DTL_520000_000001, [roomId]);
  if (!room) throw await msgError(CODE.NOT_FOUND, 'CHT_E_0001');
  return room;
}

/** 3.1 운영 정보 */
export async function getRoom({ auth, roomId }) {
  await assertStaff(auth);
  const room = await findRoom(query, roomId);
  const [members, daily, [summary], typeNm, roleNm] = await Promise.all([
    query(Q.Query_W_Dawon_CHT_ROM_DTL_520000_000002, [roomId]), query(Q.Query_W_Dawon_CHT_ROM_DTL_520000_000003, [roomId]), query(Q.Query_W_Dawon_CHT_ROM_DTL_520000_000004, [roomId]), codeNamer('ROOM_TYPE'), codeNamer('ROOM_ROLE'),
  ]);
  const { orgRoomNm, ...rest } = room;
  return {
    room: { ...rest, roomTypeNm: typeNm(room.roomTypeCd), canKickYn: !isOneToOne(room) && room.delYn === 'N' ? 'Y' : 'N' },
    members: members.map((m) => ({ ...m, roomRoleNm: roleNm(m.roomRoleCd) })),
    dailyMsgCnt: daysBetween(kstDay(-29), kstDay()).map((dt) => ({ dt, msgCnt: Number(daily.find((d) => d.dt === dt)?.msgCnt ?? 0) })),
    taskSummary: toCounts(summary),
  };
}

/** 잠금 + 운영 중인지 → { room, here } (here: 지금 있는 참여자) */
async function lockOpen(tx, roomId) {
  const [locked] = await tx.query(Q.Query_W_Dawon_CHT_ROM_DTL_520000_000011, [roomId]);
  const room = await findRoom(tx.query, roomId);
  if (locked.delYn === 'Y') throw await msgError(CODE.CONFLICT, 'CHT_E_0002');
  return { room, here: (await tx.query(Q.Query_W_Dawon_CHT_ROM_DTL_520000_000002, [roomId])).filter((m) => m.leaveYn === 'N') };
}

async function addMsg(tx, auth, roomId, msgCn) {
  const msgId = await nextId(tx, 'TB_CHAT_MSG');
  await tx.query(Q.Query_W_Dawon_CHT_ROM_DTL_520000_000007, [msgId, roomId, auth.userId, msgCn, auth.userId, auth.userId]);
  await tx.query(Q.Query_W_Dawon_CHT_ROM_DTL_520000_000008, [msgId, auth.userId, roomId]);
  return { msgId, roomId, sendUserId: auth.userId, sendDispNm: '', msgTypeCd: 'SYSTEM', msgCn };
}

async function addNotices(tx, auth, userIds, noticeTitle, cn) {
  const sent = [];
  for (const userId of userIds) {
    const noticeId = await nextId(tx, 'TB_NOTICE_MSG');
    await tx.query(Q.Query_W_Dawon_CHT_ROM_DTL_520000_000009, [noticeId, userId, noticeTitle, cn.slice(0, 1000), auth.userId, auth.userId]);
    sent.push({ userId, noticeId, noticeTitle });
  }
  return sent;
}

/** 3.2 대화방 종료 — 대화와 일정은 남고 더 쓸 수 없음 */
export async function close({ auth, roomId, reasonCn, noticeInRoomYn }) {
  await assertStaff(auth);
  const r = await withTransactionRetry(async (tx) => {
    const { room, here } = await lockOpen(tx, roomId);
    const message = noticeInRoomYn === 'Y' ? await addMsg(tx, auth, roomId, await msg('CHT_I_0001')) : null;
    await tx.query(Q.Query_W_Dawon_CHT_ROM_DTL_520000_000005, [auth.userId, roomId]);
    const notices = await addNotices(tx, auth, here.map((m) => m.userId), await msg('CHT_I_0004'), await msg('CHT_I_0005', room.roomNm, reasonCn));
    return { message, notices, here };
  });
  if (r.message) emitToRoom(roomId, 'message:new', { ...r.message, regDt: nowKst() });
  emitToRoom(roomId, 'room:closed', { roomId });
  r.here.forEach((m) => emitToUser(m.userId, 'room:closed', { roomId }));
  emitNotices(r.notices);
  return { roomId, closedDt: nowKst() };
}

/** 나간 사람을 빼고 맡았던 업무의 전체 상태를 다시 계산 (D-63) */
async function recalcTasks(tx, auth, roomId, userIds) {
  const rows = await tx.query(Q.Query_W_Dawon_CHT_ROM_DTL_520000_000012, [roomId, userIds.join(',')]);
  let changed = false;
  for (const taskId of new Set(rows.map((x) => x.taskId))) {
    const mine = rows.filter((x) => x.taskId === taskId);
    const next = calcTaskSts(mine.map((x) => ({ taskMbrRoleCd: x.taskMbrRoleCd, taskStsCd: x.mbrStsCd, leftYn: x.leftYn })));
    if (next && next !== mine[0].taskStsCd) {
      await tx.query(Q.Query_W_Dawon_CHT_ROM_DTL_520000_000013, [next, next, auth.userId, taskId]);
      changed = true;
    }
  }
  return changed;
}

/** 3.3 참여자 강제 퇴장 — 방장을 내보내면 가장 먼저 들어온 회원이 방장. 아무도 안 남으면 종료 */
export async function kick({ auth, roomId, userIds, reasonCn, noticeInRoomYn }) {
  await assertStaff(auth);
  const r = await withTransactionRetry(async (tx) => {
    const { room, here } = await lockOpen(tx, roomId);
    if (isOneToOne(room)) throw await msgError(CODE.FORBIDDEN, 'CHT_E_0003');
    const out = here.filter((m) => userIds.includes(m.userId));
    if (out.length !== userIds.length) throw await badInput('CHT_E_0004');
    const left = here.filter((m) => !userIds.includes(m.userId));
    await tx.query(Q.Query_W_Dawon_CHT_ROM_DTL_520000_000006, [auth.userId, roomId, userIds.join(',')]);
    let owner = null;
    if (left.length && !left.some((m) => m.roomRoleCd === 'OWNER')) {
      [owner] = left; // 조회가 입장 순서라 맨 앞이 가장 먼저 들어온 회원
      await tx.query(Q.Query_W_Dawon_CHT_ROM_DTL_520000_000010, [auth.userId, roomId, owner.userId]);
    }
    if (!left.length) await tx.query(Q.Query_W_Dawon_CHT_ROM_DTL_520000_000005, [auth.userId, roomId]);
    const taskChanged = await recalcTasks(tx, auth, roomId, userIds);
    const names = out.map((m) => m.dispNm).join('님, ');
    const message = noticeInRoomYn === 'Y' ? await addMsg(tx, auth, roomId, owner ? await msg('CHT_I_0003', names, owner.dispNm) : await msg('CHT_I_0002', names)) : null;
    const notices = await addNotices(tx, auth, userIds, await msg('CHT_I_0006'), await msg('CHT_I_0007', room.roomNm, reasonCn));
    return { message, notices, taskChanged, newOwnerUserId: owner?.userId ?? null, closed: !left.length };
  });

  userIds.forEach((id) => removeUserFromRoom(id, roomId));
  const regDt = nowKst();
  const payload = { roomId, userIds, newOwnerUserId: r.newOwnerUserId };
  if (r.message) emitToRoom(roomId, 'message:new', { ...r.message, regDt });
  emitToRoom(roomId, 'room:member-left', payload);
  userIds.forEach((id) => emitToUser(id, 'room:member-left', payload));
  const [users, [summary]] = await Promise.all([query(Q.Query_W_Dawon_CHT_ROM_DTL_520000_000014, [roomId]), query(Q.Query_W_Dawon_CHT_ROM_DTL_520000_000004, [roomId])]);
  for (const u of users) {
    if (r.message) emitToUser(u.userId, 'room:updated', { roomId, lastMsgCn: r.message.msgCn, lastMsgDt: regDt, unreadCnt: Number(u.unreadCnt) });
    if (r.taskChanged) emitToUser(u.userId, 'task:changed', { roomId, action: 'STATUS', task: null, summary: toCounts(summary) });
  }
  emitNotices(r.notices);
  return { leftCnt: userIds.length, closedYn: r.closed ? 'Y' : 'N' };
}
