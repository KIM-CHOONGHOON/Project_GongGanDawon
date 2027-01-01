// Service_W_Dawon_CHT_ROM_DTL_020000 — 실시간 대화방 메인 (WEB 일반 사용자, 소켓 처리기 포함)
// 거래별 MD: docs/Web/Dawon/W_Dawon_CHT_ROM_DTL_020000 (실시간 대화방 메인).md §3·§5
// 자기 Query 파일만 호출합니다. 변경은 트랜잭션, 소켓 발신은 커밋 뒤에 합니다.
// 2026-12-25 1단계(대화): 초기 정보·메시지·발신·읽음·대화명(D-32)·나가기.
// 2026-12-25 D-34: 방 이름 변경(방장). 알림 단계·초대·파일은 이후 단계.
// 2027-01-01 D-63: 할 일 탭, 업무 카드, 나갈 때 맡은 업무의 상태 재계산.
// 2027-01-01 D-53: 배송 기능(약속어·확인 카드·배송 탭)은 다른 프로젝트로 분리해 모두 삭제했습니다.
// 표시 이름 = 방 대화명 → 회원 대화명 → 실명. 실명은 공간다원 직원이 볼 때만 내려 줍니다(D-32).
// 로그에 메시지 본문을 남기지 않습니다.
import { query, withTransaction } from '../../../../../common/db.js';
import { nextId } from '../../../../../common/idGenerator.js';
import { calcTaskSts } from '../../../../../common/tsk/taskRule.js';
import { isFriend, relationOf } from '../../../../../common/mbr/friendRule.js';
import { AppError, CODE } from '../../../../../common/response.js';
import { emitToRoom, emitToUser, removeUserFromRoom } from '../../../../../socket/socketServer.js';
import * as Q from '../../../../../queries/web/user/dawon/cht/Query_W_Dawon_CHT_ROM_DTL_020000.js';

const isStaff = (auth) => auth.userTypeCd === 'STAFF';
const dispNmOf = (m) => (m.roomNickNm && m.roomNickNm.trim()) || (m.nickNm && m.nickNm.trim()) || m.userNm;
const isOneToOne = (room) => room.roomTypeCd === 'DIRECT' || (room.roomTypeCd === 'STAFF' && !room.roomNm);
const LEAVABLE = new Set(['GROUP', 'STAFF']);

/** 지금 시각 'YYYY-MM-DD HH:mm:ss' (KST) — DB 세션 시간대(+09:00)와 같은 형식 */
function nowKst() {
  return new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 19).replace('T', ' ');
}

function previewOf(typeCd, cn) {
  if (typeCd === 'FILE') return '[파일]';
  if (typeCd === 'TASK') return '[업무]';
  const text = String(cn ?? '').replace(/\s+/g, ' ').trim();
  return text.length > 50 ? `${text.slice(0, 50)}…` : text;
}

function toMessage(r) {
  const msg = {
    msgId: r.msgId,
    sendUserId: r.sendUserId,
    sendDispNm: r.sendDispNm,
    adminYn: r.adminYn,
    msgTypeCd: r.msgTypeCd,
    msgCn: r.msgCn,
    regDt: r.regDt,
  };
  if (r.msgTypeCd === 'TASK' && r.taskId) {
    msg.task = {
      taskId: r.taskId, taskTypeCd: r.taskTypeCd, taskTitle: r.taskTitle, startDt: r.startDt, dueDt: r.dueDt, allDayYn: r.allDayYn, taskStsCd: r.taskStsCd, cancelYn: r.taskDelYn,
    };
  }
  return msg;
}

/**
 * 참여 확인 — 방이 없으면 4040, 참여자가 아니거나 나갔으면 4030(LEFT·NOT_MEMBER),
 * requireOpen 이면 종료된 방도 4030(ROOM_CLOSED)
 */
async function checkMember(run, auth, roomId, { requireOpen = true } = {}) {
  const [row] = await run(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000001, [auth.userId, roomId]);
  if (!row) throw new AppError(CODE.NOT_FOUND, '대화방을 찾을 수 없습니다.', { detailCd: 'ROOM_NOT_FOUND' });
  if (!row.mbrUserId) throw new AppError(CODE.FORBIDDEN, '참여 중인 대화방이 아닙니다.', { detailCd: 'NOT_MEMBER' });
  if (row.leaveYn === 'Y') throw new AppError(CODE.FORBIDDEN, '나간 대화방입니다.', { detailCd: 'LEFT' });
  if (requireOpen && row.delYn === 'Y') throw new AppError(CODE.FORBIDDEN, '운영이 종료된 대화방입니다.', { detailCd: 'ROOM_CLOSED' });
  return row;
}

/**
 * 1:1(DIRECT) 발신 가능 여부 — 두 행 모두 ACCEPTED 여야 함
 * BLOCKED 는 내가 차단했을 때만. 상대가 나를 차단한 사실은 알리지 않고 NOT_FRIEND 로 답합니다 (2027-01-01, D-64)
 */
async function directLock(run, auth, peerUserId) {
  if (!peerUserId) return 'NOT_FRIEND';
  const [f] = await run(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000008, [auth.userId, peerUserId, peerUserId, auth.userId]);
  if (f?.myStsCd === 'BLOCKED') return 'BLOCKED';
  if (isFriend(f?.myStsCd, f?.peerStsCd)) return null;
  return 'NOT_FRIEND';
}

/** 참여자 목록 → 화면용 (실명은 직원이 볼 때만) */
function toMembers(rows, auth) {
  const staffView = isStaff(auth);
  return rows
    .filter((m) => m.leaveYn === 'N')
    .map((m) => ({
      userId: m.userId,
      dispNm: dispNmOf(m),
      roomNickNm: m.roomNickNm || null,
      nickNm: m.userId === auth.userId ? m.nickNm || null : undefined,
      userNm: staffView || m.userId === auth.userId ? m.userNm : undefined,
      staffYn: m.userTypeCd === 'STAFF' ? 'Y' : 'N',
      roomRoleCd: m.roomRoleCd,
      lastReadMsgId: m.lastReadMsgId,
      meYn: m.userId === auth.userId ? 'Y' : 'N',
    }));
}

const toSummary = (row) => Object.fromEntries(Object.entries(row).map(([k, v]) => [k, Number(v)]));

/** 할 일 탭 — GET /tasks?roomId=&myYn=&taskStsCd= (D-63) */
export async function getTasks({ auth, roomId, myYn, taskStsCd }) {
  await checkMember(query, auth, roomId, { requireOpen: false });
  const rows = await query(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000027, [auth.userId, roomId, myYn, taskStsCd, taskStsCd]);
  return { tasks: rows.map((r) => ({ ...r, soonYn: Number(r.soonYn) ? 'Y' : 'N' })) };
}

/** 나간 사람을 빼고 맡았던 업무의 전체 상태를 다시 계산 — 바뀐 것이 있으면 true (D-63) */
async function recalcTasks(tx, auth, roomId) {
  const rows = await tx.query(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000062, [roomId, auth.userId]);
  let changed = false;
  for (const taskId of new Set(rows.map((r) => r.taskId))) {
    const mine = rows.filter((r) => r.taskId === taskId);
    const next = calcTaskSts(mine.map((r) => ({ taskMbrRoleCd: r.taskMbrRoleCd, taskStsCd: r.mbrStsCd, leftYn: r.leftYn })));
    if (next && next !== mine[0].taskStsCd) {
      await tx.query(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000063, [next, next, auth.userId, taskId]);
      changed = true;
    }
  }
  return changed;
}

/** 3.1 GET /?roomId= — 초기 정보 (종료된 방도 조회 가능) */
export async function getRoom({ auth, roomId }) {
  const room = await checkMember(query, auth, roomId, { requireOpen: false });
  const [mbrRows, [summary], msgRows, relRows] = await Promise.all([
    query(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000002, [roomId]),
    query(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000007, [roomId]),
    query(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000003, [roomId, null, null]),
    query(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000064, [auth.userId, auth.userId, roomId]),
  ]);
  const relations = new Map(relRows.map((r) => [r.userId, relationOf(r.myStsCd, r.peerStsCd)]));
  // 친구 관계 — 참여자에게 친구 요청을 보낼 수 있는지 (D-64)
  const members = toMembers(mbrRows, auth).map((m) => ({ ...m, relationCd: m.meYn === 'Y' ? 'ME' : relations.get(m.userId) ?? 'NONE' }));
  const peer = isOneToOne(room) ? mbrRows.find((m) => m.userId !== auth.userId) : null;

  let lockReasonCd = null;
  if (room.delYn === 'Y') lockReasonCd = 'ROOM_CLOSED';
  else if (room.roomTypeCd === 'DIRECT') lockReasonCd = await directLock(query, auth, peer?.userId);

  const me = mbrRows.find((m) => m.userId === auth.userId);
  return {
    room: {
      roomId,
      roomTypeCd: room.roomTypeCd,
      roomNm: isOneToOne(room) ? (peer ? dispNmOf(peer) : '대화 상대 없음') : room.roomNm,
      oneToOneYn: isOneToOne(room) ? 'Y' : 'N',
      closedYn: room.delYn === 'Y' ? 'Y' : 'N',
      canSendYn: lockReasonCd ? 'N' : 'Y',
      lockReasonCd,
      canLeaveYn: LEAVABLE.has(room.roomTypeCd) && room.delYn === 'N' ? 'Y' : 'N',
      notiLevelCd: me?.notiLevelCd ?? 'ALL',
      myRoomRoleCd: room.roomRoleCd,
    },
    me: { userId: auth.userId, roomNickNm: me?.roomNickNm || null, nickNm: me?.nickNm || null, userNm: me?.userNm, staffYn: isStaff(auth) ? 'Y' : 'N' },
    members,
    summary: toSummary(summary),
    messages: msgRows.slice(0, 30).reverse().map(toMessage),
    hasMore: msgRows.length > 30,
    myLastReadMsgId: room.lastReadMsgId,
  };
}

/** 3.2 GET /messages — 이전(beforeMsgId) 30건 또는 이후(afterMsgId, 재연결 보충) 최대 200건 */
export async function getMessages({ auth, roomId, beforeMsgId, afterMsgId }) {
  await checkMember(query, auth, roomId, { requireOpen: false });
  if (afterMsgId) {
    const rows = await query(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000034, [roomId, afterMsgId]);
    return { messages: rows.map(toMessage), hasMore: false };
  }
  const rows = await query(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000003, [roomId, beforeMsgId, beforeMsgId]);
  return { messages: rows.slice(0, 30).reverse().map(toMessage), hasMore: rows.length > 30 };
}

/** 커밋 뒤: 참여자마다 목록 화면 갱신(room:updated) */
async function emitRoomUpdated(roomId, lastMsg, extra = {}) {
  const rows = await query(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000035, [roomId]);
  for (const r of rows) {
    emitToUser(r.userId, 'room:updated', {
      ...extra,
      roomId,
      lastMsgCn: previewOf(lastMsg.msgTypeCd, lastMsg.msgCn),
      lastMsgDt: lastMsg.regDt,
      unreadCnt: Number(r.unreadCnt),
    });
  }
}

/** 소켓 room:join — 참여자 확인 뒤 room:{ROOM_ID} 입장 */
export async function joinRoom(ctx, { roomId }) {
  await checkMember(query, ctx.auth, roomId);
  ctx.joinRoom(roomId);
  return { roomId };
}

/** 소켓 room:leave — 소켓 방만 나감 (DB 퇴장 아님) */
export async function leaveSocketRoom(ctx, { roomId }) {
  ctx.leaveRoom(roomId);
  return { roomId };
}

/** 소켓 message:send — 저장(트랜잭션) 뒤 message:new·room:updated */
export async function sendMessage({ auth, roomId, msgCn, clientMsgKey }) {
  const saved = await withTransaction(async (tx) => {
    const room = await checkMember(tx.query, auth, roomId);
    if (room.roomTypeCd === 'DIRECT') {
      const mbrRows = await tx.query(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000002, [roomId]);
      const peer = mbrRows.find((m) => m.userId !== auth.userId);
      const reason = await directLock(tx.query, auth, peer?.userId);
      if (reason) throw new AppError(CODE.FORBIDDEN, '친구가 아니어서 메시지를 보낼 수 없습니다.', { detailCd: reason });
    }
    const msgId = await nextId(tx, 'TB_CHAT_MSG');
    await tx.query(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000004, [msgId, roomId, auth.userId, 'TEXT', msgCn, auth.userId, auth.userId]);
    await tx.query(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000005, [msgId, auth.userId, roomId]);
    await tx.query(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000006, [msgId, auth.userId, roomId, auth.userId, msgId, msgId, roomId]);
    return { msgId };
  });

  // 커밋 뒤 발신
  const mbrRows = await query(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000002, [roomId]);
  const sender = mbrRows.find((m) => m.userId === auth.userId);
  const msg = {
    msgId: saved.msgId,
    roomId,
    sendUserId: auth.userId,
    sendDispNm: sender ? dispNmOf(sender) : '',
    msgTypeCd: 'TEXT',
    msgCn,
    regDt: nowKst(),
    clientMsgKey,
  };
  emitToRoom(roomId, 'message:new', msg);
  emitToRoom(roomId, 'message:read', { roomId, userId: auth.userId, lastReadMsgId: saved.msgId });
  await emitRoomUpdated(roomId, msg);
  return { msgId: saved.msgId, clientMsgKey, regDt: msg.regDt };
}

/** 소켓 message:read · PUT /read — 읽음 위치 갱신 */
export async function markRead({ auth, roomId, lastReadMsgId }) {
  await checkMember(query, auth, roomId, { requireOpen: false });
  const result = await query(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000006, [
    lastReadMsgId, auth.userId, roomId, auth.userId, lastReadMsgId, lastReadMsgId, roomId,
  ]);
  if (result.affectedRows) {
    emitToRoom(roomId, 'message:read', { roomId, userId: auth.userId, lastReadMsgId });
    const rows = await query(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000035, [roomId]);
    const mine = rows.find((r) => r.userId === auth.userId);
    emitToUser(auth.userId, 'room:updated', { roomId, unreadCnt: Number(mine?.unreadCnt ?? 0) });
  }
  return { roomId, lastReadMsgId, updatedYn: result.affectedRows ? 'Y' : 'N' };
}

/**
 * PUT /nick — 내 대화명 (D-32)
 * roomNickNm: 이 방 대화명(null 이면 지움), nickNm: 기본 대화명(undefined 면 바꾸지 않음, null 이면 지움)
 */
export async function updateNick({ auth, roomId, roomNickNm, nickNm }) {
  await withTransaction(async (tx) => {
    await checkMember(tx.query, auth, roomId);
    await tx.query(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000032, [roomNickNm, auth.userId, roomId, auth.userId]);
    if (nickNm !== undefined) await tx.query(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000033, [nickNm, auth.userId, auth.userId]);
  });
  const mbrRows = await query(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000002, [roomId]);
  const me = mbrRows.find((m) => m.userId === auth.userId);
  const dispNm = me ? dispNmOf(me) : '';
  emitToRoom(roomId, 'member:updated', { roomId, userId: auth.userId, dispNm, roomNickNm: me?.roomNickNm || null });
  return { roomId, dispNm, roomNickNm: me?.roomNickNm || null, nickNm: me?.nickNm || null };
}

/** PUT /room-name — 방 이름 변경 (방장만, 회원 그룹방·여러 명 직원 상담방, D-34) */
export async function renameRoom({ auth, roomId, roomNm }) {
  const saved = await withTransaction(async (tx) => {
    const room = await checkMember(tx.query, auth, roomId);
    if (!LEAVABLE.has(room.roomTypeCd) || isOneToOne(room)) {
      throw new AppError(CODE.FORBIDDEN, '이 대화방은 이름을 바꿀 수 없습니다.', { detailCd: 'NOT_RENAMABLE' });
    }
    if (room.roomRoleCd !== 'OWNER') throw new AppError(CODE.FORBIDDEN, '방장만 방 이름을 바꿀 수 있습니다.', { detailCd: 'OWNER_ONLY' });
    if (room.roomNm === roomNm) return null;
    await tx.query(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000057, [roomNm, auth.userId, roomId]);
    const text = `방 이름을 '${roomNm}'(으)로 바꿨습니다.`;
    const msgId = await nextId(tx, 'TB_CHAT_MSG');
    await tx.query(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000004, [msgId, roomId, auth.userId, 'SYSTEM', text, auth.userId, auth.userId]);
    await tx.query(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000005, [msgId, auth.userId, roomId]);
    return { msgId, text };
  });
  if (!saved) return { roomId, roomNm, changedYn: 'N' };
  const msg = { msgId: saved.msgId, roomId, sendUserId: auth.userId, sendDispNm: '', msgTypeCd: 'SYSTEM', msgCn: saved.text, regDt: nowKst() };
  emitToRoom(roomId, 'message:new', msg);
  emitToRoom(roomId, 'room:renamed', { roomId, roomNm });
  await emitRoomUpdated(roomId, msg, { roomNm });
  return { roomId, roomNm, changedYn: 'Y' };
}

/** PUT /leave — 대화방 나가기 (회원 그룹방·직원 상담방, D-32) */
export async function leave({ auth, roomId }) {
  const saved = await withTransaction(async (tx) => {
    const room = await checkMember(tx.query, auth, roomId);
    if (!LEAVABLE.has(room.roomTypeCd)) {
      throw new AppError(CODE.FORBIDDEN, '이 대화방은 나갈 수 없습니다.', { detailCd: 'CANNOT_LEAVE' });
    }
    const mbrRows = await tx.query(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000002, [roomId]);
    const me = mbrRows.find((m) => m.userId === auth.userId);
    const text = `${me ? dispNmOf(me) : '참여자'}님이 대화방을 나갔습니다.`;
    await tx.query(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000036, [auth.userId, roomId, auth.userId]);
    const taskChanged = await recalcTasks(tx, auth, roomId);
    const msgId = await nextId(tx, 'TB_CHAT_MSG');
    await tx.query(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000004, [msgId, roomId, auth.userId, 'SYSTEM', text, auth.userId, auth.userId]);
    await tx.query(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000005, [msgId, auth.userId, roomId]);
    return { msgId, text, taskChanged, sendDispNm: me ? dispNmOf(me) : '' };
  });

  removeUserFromRoom(auth.userId, roomId);
  const msg = { msgId: saved.msgId, roomId, sendUserId: auth.userId, sendDispNm: saved.sendDispNm, msgTypeCd: 'SYSTEM', msgCn: saved.text, regDt: nowKst() };
  emitToRoom(roomId, 'message:new', msg);
  emitToRoom(roomId, 'room:member-left', { roomId, userIds: [auth.userId], newOwnerUserId: null });
  emitToUser(auth.userId, 'room:member-left', { roomId, userIds: [auth.userId], newOwnerUserId: null });
  await emitRoomUpdated(roomId, msg);
  if (saved.taskChanged) {
    const [[summary], rows] = await Promise.all([
      query(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000007, [roomId]),
      query(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000035, [roomId]),
    ]);
    rows.forEach((r) => emitToUser(r.userId, 'task:changed', { roomId, action: 'STATUS', task: null, summary: toSummary(summary) }));
  }
  return { roomId };
}
