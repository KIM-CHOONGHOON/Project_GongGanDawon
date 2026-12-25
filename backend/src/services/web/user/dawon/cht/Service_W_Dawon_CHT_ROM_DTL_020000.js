// Service_W_Dawon_CHT_ROM_DTL_020000 — 실시간 대화방 메인 (WEB 일반 사용자, 소켓 처리기 포함)
// 거래별 MD: docs/Web/Dawon/W_Dawon_CHT_ROM_DTL_020000 (실시간 대화방 메인).md §3·§5
// 자기 Query 파일만 호출합니다. 변경은 트랜잭션, 소켓 발신은 커밋 뒤에 합니다.
// 2026-12-25 1단계(대화): 초기 정보·메시지·발신·읽음·대화명(D-32)·나가기.
// 2026-12-25 2단계(배송, D-33·F-17): 약속어 자동 감지·확인 카드·확정 등록·3개월 취소·요약어 관리·직원 상담방 업체 연결. 알림 단계·초대·할 일·파일은 이후 단계.
// 2026-12-25 D-34: 당일 배송만(시간 입력 없음), 같은 날·같은 구간 중복 요청 확인, 사업자 회원(판매점·구매점·배송사) 권한,
//   취소 전 상세 조회, 방 이름 변경, 입력 구분(대화·주문).
// 표시 이름 = 방 대화명 → 회원 대화명 → 실명. 실명은 공간다원 직원이 볼 때만 내려 줍니다(D-32).
// 로그에 메시지 본문을 남기지 않습니다.
import { query, withTransaction } from '../../../../../common/db.js';
import { nextId } from '../../../../../common/idGenerator.js';
import { AppError, CODE } from '../../../../../common/response.js';
import { emitToRoom, emitToUser, removeUserFromRoom } from '../../../../../socket/socketServer.js';
import { buildDictionary, normalizeName, parsePromise, PARSER_VER } from '../../../../../common/dlv/promiseParser.js';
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
  if (typeCd === 'DLV') return '[배송]';
  const text = String(cn ?? '').replace(/\s+/g, ' ').trim();
  return text.length > 50 ? `${text.slice(0, 50)}…` : text;
}

function toMessage(r) {
  const msg = {
    msgId: r.msgId,
    sendUserId: r.sendUserId,
    sendDispNm: r.sendDispNm,
    msgTypeCd: r.msgTypeCd,
    msgCn: r.msgCn,
    regDt: r.regDt,
  };
  if (r.msgTypeCd === 'TASK' && r.taskId) {
    msg.task = { taskId: r.taskId, taskTypeCd: r.taskTypeCd, taskTitle: r.taskTitle, dueDt: r.dueDt, taskStsCd: r.taskStsCd };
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

/** 1:1(DIRECT) 발신 가능 여부 — 두 행 모두 ACCEPTED 여야 함 */
async function directLock(run, auth, peerUserId) {
  if (!peerUserId) return 'NOT_FRIEND';
  const [f] = await run(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000008, [auth.userId, peerUserId, peerUserId, auth.userId]);
  if (f?.myStsCd === 'BLOCKED' || f?.peerStsCd === 'BLOCKED') return 'BLOCKED';
  if (f?.myStsCd === 'ACCEPTED' && f?.peerStsCd === 'ACCEPTED') return null;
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

/** 3.1 GET /?roomId= — 초기 정보 (종료된 방도 조회 가능) */
export async function getRoom({ auth, roomId }) {
  const room = await checkMember(query, auth, roomId, { requireOpen: false });
  const [mbrRows, [summary], msgRows] = await Promise.all([
    query(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000002, [roomId]),
    query(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000007, [roomId]),
    query(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000003, [roomId, null, null]),
  ]);
  const members = toMembers(mbrRows, auth);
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
    summary: {
      doneCnt: Number(summary.doneCnt),
      delayedCnt: Number(summary.delayedCnt),
      incompleteCnt: Number(summary.incompleteCnt),
      pendingCnt: Number(summary.pendingCnt),
    },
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
export async function sendMessage({ auth, roomId, msgCn, clientMsgKey, inputModeCd }) {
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
  // 배송 약속어 자동 감지 — 커밋 뒤 따로 처리하고, 실패해도 메시지 전송은 성공으로 둡니다
  detectDlv({ auth, roomId, msgId: saved.msgId, msgCn, inputModeCd }).catch((err) => {
    console.error('[dlv] 약속어 감지 실패', err?.code ?? err?.message);
  });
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
    const msgId = await nextId(tx, 'TB_CHAT_MSG');
    await tx.query(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000004, [msgId, roomId, auth.userId, 'SYSTEM', text, auth.userId, auth.userId]);
    await tx.query(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000005, [msgId, auth.userId, roomId]);
    return { msgId, text, sendDispNm: me ? dispNmOf(me) : '' };
  });

  removeUserFromRoom(auth.userId, roomId);
  const msg = { msgId: saved.msgId, roomId, sendUserId: auth.userId, sendDispNm: saved.sendDispNm, msgTypeCd: 'SYSTEM', msgCn: saved.text, regDt: nowKst() };
  emitToRoom(roomId, 'message:new', msg);
  emitToRoom(roomId, 'room:member-left', { roomId, userIds: [auth.userId], newOwnerUserId: null });
  emitToUser(auth.userId, 'room:member-left', { roomId, userIds: [auth.userId], newOwnerUserId: null });
  await emitRoomUpdated(roomId, msg);
  return { roomId };
}

// =====================================================================
// 2단계 배송 (2026-12-25, D-33·F-17)
// 거래별 MD §3.10~3.20 — 모든 배송 Query 는 방에서 확인한 COMPANY_ID 로만 조건을 겁니다.
// 등록·취소는 한 트랜잭션, 소켓 발신은 커밋 뒤. 자동 등록하지 않습니다(D-06).
// =====================================================================

const BAG_SIZES = ['L', 'M', 'S'];
const BAG_NM = { L: '대', M: '중', S: '소' };
const PRODUCT_CODES = ['CLOTHES', 'WOMEN', 'MEN', 'KIDS', 'SHOES', 'BAG', 'ACC', 'ETC'];
const PRODUCT_NM = { CLOTHES: '의류', WOMEN: '여성의류', MEN: '남성의류', KIDS: '아동복', SHOES: '신발', BAG: '가방', ACC: '잡화', ETC: '기타' };
const KEYWORD_VALUES = {
  SIZE: BAG_SIZES,
  PRODUCT: PRODUCT_CODES,
  ACTION: ['DELIVERY', 'RETURN', 'CANCEL'],
  TIME: ['IMMEDIATE', '+1D', '+2D', '+3D'],
};
const KEYWORD_RE = /^[^\s>/@#,\p{Cc}\p{Cf}]{1,20}$/u;
const ALIAS_RE = /^[^>/@#\p{Cc}\p{Cf}]{1,30}$/u;
const SEARCH_MONTHS = 3; // 취소 조회: 배송일자 오늘~3개월 전 (D-34: 당일 배송만이라 미래 일자 없음)
const BIZ_PARTNER_TYPE = { SELLER: 'WHOLESALE', BUYER: 'RETAIL' }; // 판매점 = 도매점, 구매점 = 소매점 (D-34)
const SIDE_NM = { RETAIL: '소매점', WHOLESALE: '도매점', COMPANY: '배송업체' };
const ORDER_LINE_RE = /^\s*[1-3]\s*[.．]/; // 대화 입력에서 약속어로 볼 줄 (번호 + 점)
const PARTNER_CANCELABLE = new Set(['REQUESTED', 'ACCEPTED', 'ASSIGNED']);

const todayKst = () => nowKst().slice(0, 10);
const slipDispNo = (dlvDt, slipNo) => `${String(dlvDt).slice(5, 7)}${String(dlvDt).slice(8, 10)}-${slipNo}`;
const itemsOf = (txt) =>
  String(txt ?? '')
    .split(',')
    .filter(Boolean)
    .map((s) => {
      const [bagSizeCd, qty] = s.split(':');
      return { bagSizeCd, qty: Number(qty) };
    });
const itemsLabel = (items) => items.map((i) => `${BAG_NM[i.bagSizeCd] ?? i.bagSizeCd}${i.qty}`).join(' ');
const parseJson = (v) => (typeof v === 'string' ? JSON.parse(v) : v);

function addMonthsKst(dateStr, n) {
  const d = new Date(`${dateStr}T00:00:00Z`);
  d.setUTCMonth(d.getUTCMonth() + n);
  return d.toISOString().slice(0, 10);
}
function addDaysKst(dateStr, n) {
  const d = new Date(`${dateStr}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/**
 * 방의 배송 문맥 — 업체(없으면 null), 내가 사장·관리자인지, 내 거래처 소속(같은 업체)
 * 방 참여 확인을 함께 합니다.
 */
async function dlvContext(run, auth, roomId, { requireOpen = true } = {}) {
  const room = await checkMember(run, auth, roomId, { requireOpen });
  const [company] = await run(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000012, [roomId]);
  const [biz] = await run(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000051, [auth.userId]);
  const bizInfo = biz ? { userBizTypeCd: biz.userBizTypeCd, bizVerifyStsCd: biz.bizVerifyStsCd } : null;
  if (!company) return { room, company: null, managerYn: 'N', carrierYn: 'N', myPartners: [], managerIds: [], bizInfo };
  const [mgrRows, memberPartners] = await Promise.all([
    run(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000014, [company.companyId]),
    run(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000013, [auth.userId, company.companyId]),
  ]);
  const managerIds = mgrRows.map((r) => r.userId);
  let managerYn = managerIds.includes(auth.userId) ? 'Y' : 'N';
  let carrierYn = 'N';
  const myPartners = memberPartners.map((p) => ({ ...p, viaBizYn: 'N' }));
  // 사업자 회원(D-34): 확인 완료된 사업자등록번호로 이 업체의 거래처·배송업체와 연결 — 소속 수락과 함께 인정
  if (biz?.bizVerifyStsCd === 'VERIFIED' && biz.bizRegNo) {
    if (biz.userBizTypeCd === 'CARRIER' && company.companyBizRegNo === biz.bizRegNo) {
      managerYn = 'Y';
      carrierYn = 'Y';
    }
    const typeCd = BIZ_PARTNER_TYPE[biz.userBizTypeCd];
    if (typeCd) {
      const rows = await run(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000052, [company.companyId, biz.bizRegNo, typeCd]);
      for (const p of rows) if (!myPartners.some((x) => x.partnerId === p.partnerId)) myPartners.push({ partnerId: p.partnerId, partnerNm: p.partnerNm, viaBizYn: 'Y' });
    }
  }
  return { room, company, managerYn, carrierYn, myPartners, managerIds, bizInfo };
}

// 동시 요청(D-34): 같은 순간의 등록·취소는 DB 가 교착(1213)이나 '읽은 뒤 바뀜'(1020, MariaDB 스냅샷 격리)으로 한쪽을 되돌립니다.
// 그 트랜잭션만 잠깐 뒤 다시 실행하면 늦은 쪽은 최신 값을 보고 '같은 구간 요청 있음'·'이미 취소됨' 안내를 받습니다.
const RETRY_ERRNO = new Set([1213, 1020]);
async function withTxRetry(fn) {
  for (let i = 0; ; i += 1) {
    try {
      return await withTransaction(fn);
    } catch (err) {
      if (i < 2 && RETRY_ERRNO.has(err?.errno)) {
        await new Promise((r) => setTimeout(r, 30 + Math.floor(Math.random() * 70)));
        continue;
      }
      throw err;
    }
  }
}

/** 요청한 쪽 — 내 거래처가 소매점이면 RETAIL, 도매점이면 WHOLESALE, 아니면(업체 관리자) COMPANY */
function sideOf(ctx, retailId, wholesaleId) {
  if (ctx.myPartners.some((p) => p.partnerId === retailId)) return 'RETAIL';
  if (ctx.myPartners.some((p) => p.partnerId === wholesaleId)) return 'WHOLESALE';
  return 'COMPANY';
}

/** 같은 날·같은 구간 요청 (취소 제외) — 등록 트랜잭션에서는 잠금 조회로 최신 값을 봅니다 */
async function findDuplicates(run, companyId, dlvDt, fromId, toId, dlvTypeCd) {
  const rows = await run(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000055, [companyId, dlvDt, fromId, toId, dlvTypeCd]);
  return rows.map(({ itemsTxt, ...r }) => ({ ...r, slipDispNo: slipDispNo(r.dlvDt, r.slipNo), items: itemsOf(itemsTxt), reqSideNm: SIDE_NM[r.reqSideCd] ?? null }));
}

function requireCompany(ctx) {
  if (!ctx.company) throw new AppError(CODE.FORBIDDEN, '배송업체가 연결되지 않은 대화방입니다.', { detailCd: 'NO_COMPANY' });
  if (ctx.managerYn !== 'Y' && !ctx.myPartners.length) {
    throw new AppError(CODE.FORBIDDEN, '이 업체의 거래처 소속이거나 사장·관리자만 배송을 처리할 수 있습니다.', { detailCd: 'NOT_DLV_MEMBER' });
  }
  return ctx.company;
}
function requireManager(ctx) {
  requireCompany(ctx);
  if (ctx.managerYn !== 'Y') throw new AppError(CODE.FORBIDDEN, '업체 사장·관리자만 할 수 있습니다.', { detailCd: 'MANAGER_ONLY' });
}

/** 거래처 사전 — Q015 행(거래처 × 별칭)을 거래처별로 묶음 */
function partnersOf(rows) {
  const map = new Map();
  for (const r of rows) {
    if (!map.has(r.partnerId)) map.set(r.partnerId, { partnerId: r.partnerId, partnerNm: r.partnerNm, partnerTypeCd: r.partnerTypeCd, aliases: [], aliasRows: [] });
    if (r.aliasId) {
      map.get(r.partnerId).aliases.push(r.aliasNm);
      map.get(r.partnerId).aliasRows.push({ aliasId: r.aliasId, aliasNm: r.aliasNm });
    }
  }
  return [...map.values()];
}

async function loadDictionary(run, companyId) {
  const [partnerRows, keywords] = await Promise.all([
    run(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000015, [companyId]),
    run(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000016, [companyId]),
  ]);
  const partners = partnersOf(partnerRows);
  return { partners, keywords, dict: buildDictionary({ keywords, partners }) };
}

/** 확인 카드를 볼 사람 — 카드를 만든 사람 + 방에 있는 업체 사장·관리자 */
async function cardViewers(roomId, ctx, regUserId) {
  const mbrRows = await query(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000002, [roomId]);
  const inRoom = new Set(mbrRows.filter((m) => m.leaveYn === 'N').map((m) => m.userId));
  return [...new Set([regUserId, ...ctx.managerIds.filter((id) => inRoom.has(id))].filter(Boolean))];
}

function partnerSide(side, byId) {
  const cand = (side.candidates ?? []).map((id) => byId.get(id)).filter(Boolean);
  return {
    text: side.text ?? null,
    partnerId: side.partnerId ?? null,
    partnerNm: side.partnerId ? byId.get(side.partnerId)?.partnerNm ?? null : null,
    candidates: cand.map((p) => ({ partnerId: p.partnerId, partnerNm: p.partnerNm, partnerTypeCd: p.partnerTypeCd })),
  };
}

/** 커밋 뒤: 메시지 감지 → 분석 이력 → 확인 카드 발신 (보낸 사람·업체 관리자에게만) */
async function detectDlv({ auth, roomId, msgId, msgCn, inputModeCd }) {
  const ctx = await dlvContext(query, auth, roomId);
  if (!ctx.company || ctx.company.companyStsCd !== 'ACTIVE') return;
  if (ctx.managerYn !== 'Y' && !ctx.myPartners.length) return;
  const { partners, dict } = await loadDictionary(query, ctx.company.companyId);
  const byId = new Map(partners.map((p) => [p.partnerId, p]));
  // 보낸 사람 거래처 — 거래처 방이면 그 거래처, 관리자가 아니고 소속이 하나면 그 거래처
  let senderPartnerId = null;
  if (ctx.company.roomPartnerId && ctx.myPartners.some((p) => p.partnerId === ctx.company.roomPartnerId)) senderPartnerId = ctx.company.roomPartnerId;
  else if (ctx.managerYn !== 'Y' && ctx.myPartners.length === 1) senderPartnerId = ctx.myPartners[0].partnerId;

  // 입력 구분(D-34): 대화(TALK)는 번호(1. 2. 3.)로 시작하는 줄만, 주문(ORDER)은 메시지 전체를 봅니다. 구분 없으면 전체 자동 감지
  let text = msgCn;
  if (inputModeCd === 'TALK') {
    text = String(msgCn).split(/\r?\n/).filter((l) => ORDER_LINE_RE.test(l)).join('\n');
    if (!text) return;
  }
  const started = Date.now();
  const parsed = parsePromise(text, dict, { today: todayKst(), nowDt: nowKst(), senderPartnerId });
  if (parsed.detectedYn !== 'Y') {
    if (inputModeCd === 'ORDER') emitToUser(auth.userId, 'dlv:parse-failed', { roomId, msgId });
    return;
  }

  const mbrRows = await query(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000002, [roomId]);
  const sender = mbrRows.find((m) => m.userId === auth.userId);
  const viewers = await cardViewers(roomId, ctx, auth.userId);
  const companyId = ctx.company.companyId;

  for (const r of parsed.requests) {
    let card;
    if (r.action === 'CANCEL') {
      const [target] = await query(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000047, [companyId, r.cancelTarget.dlvDt, r.cancelTarget.slipNo]);
      const own = target && (ctx.managerYn === 'Y' || ctx.myPartners.some((p) => p.partnerId === target.fromPartnerId || p.partnerId === target.toPartnerId));
      card = {
        action: 'CANCEL',
        rawLine: r.rawLine,
        cancelTarget: own
          ? {
              dlvReqId: target.dlvReqId,
              slipDispNo: slipDispNo(target.dlvDt, target.slipNo),
              dlvDt: target.dlvDt,
              dlvTypeCd: target.dlvTypeCd,
              dlvStsCd: target.dlvStsCd,
              fromPartnerNm: target.fromPartnerNm,
              toPartnerNm: target.toPartnerNm,
              items: itemsOf(target.itemsTxt),
              versionNo: target.versionNo,
            }
          : null,
        searchSlip: { dlvDt: r.cancelTarget.dlvDt, slipNo: r.cancelTarget.slipNo, slipDispNo: slipDispNo(r.cancelTarget.dlvDt, r.cancelTarget.slipNo) },
        missingFields: own ? [] : ['cancel_target'],
        confidence: own ? 1 : 0.3,
      };
    } else {
      // 당일 배송만(D-34): 약속어의 @일시는 쓰지 않고 오늘 즉시로 둡니다
      const warnings = [...(r.warnings ?? [])];
      if (r.dlvModeCd === 'RESERVED' || r.hopeDt) warnings.push('TIME_IGNORED');
      const fromPartner = partnerSide(r.fromPartner, byId);
      const toPartner = partnerSide(r.toPartner, byId);
      const retailId = r.dlvTypeCd === 'RETURN' ? fromPartner.partnerId : toPartner.partnerId;
      const wholesaleId = r.dlvTypeCd === 'RETURN' ? toPartner.partnerId : fromPartner.partnerId;
      const duplicates = fromPartner.partnerId && toPartner.partnerId
        ? await findDuplicates(query, companyId, todayKst(), fromPartner.partnerId, toPartner.partnerId, r.dlvTypeCd)
        : [];
      card = {
        action: 'CREATE',
        rawLine: r.rawLine,
        dlvTypeCd: r.dlvTypeCd,
        dlvModeCd: 'IMMEDIATE',
        hopeDt: null,
        dlvDt: todayKst(),
        fromPartner,
        toPartner,
        items: r.items,
        products: r.products,
        memo: r.memo,
        missingFields: r.missingFields.filter((x) => x !== 'hope_dt'),
        warnings,
        confidence: r.confidence,
        reqSideCd: sideOf(ctx, retailId, wholesaleId),
        duplicates,
      };
    }
    const parseLogId = await withTransaction(async (tx) => {
      const id = await nextId(tx, 'TB_DLV_PARSE_LOG');
      await tx.query(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000017, [
        id, companyId, roomId, msgId, senderPartnerId, String(msgCn).slice(0, 2000), PARSER_VER,
        JSON.stringify(card), card.confidence, Date.now() - started, auth.userId, auth.userId,
      ]);
      return id;
    });
    const payload = { ...card, parseLogId, roomId, msgId, regUserId: auth.userId, senderDispNm: sender ? dispNmOf(sender) : '', regDt: nowKst() };
    for (const uid of viewers) emitToUser(uid, 'dlv:parse-card', payload);
  }
}

/** GET /dlv/info?roomId= — 배송 탭 초기 정보 */
export async function getDlvInfo({ auth, roomId }) {
  const ctx = await dlvContext(query, auth, roomId, { requireOpen: false });
  const staffRoom = ctx.room.roomTypeCd === 'STAFF' && isStaff(auth);
  const linkable = staffRoom ? await query(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000037, [auth.userId]) : [];
  const base = {
    roomId,
    roomTypeCd: ctx.room.roomTypeCd,
    canLinkYn: staffRoom && linkable.length ? 'Y' : 'N',
    linkableCompanies: linkable,
    company: null,
    usableYn: 'N',
    managerYn: 'N',
    myPartners: [],
    partners: [],
    stats: null,
    today: todayKst(),
    todayOnlyYn: 'Y',
    carrierYn: 'N',
    myBiz: ctx.bizInfo,
  };
  if (!ctx.company) return base;
  const usable = ctx.managerYn === 'Y' || ctx.myPartners.length > 0;
  let partners = [];
  let stats = null;
  if (usable) {
    const [dict, [s]] = await Promise.all([loadDictionary(query, ctx.company.companyId), query(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000026, [ctx.company.companyId, todayKst()])]);
    partners = dict.partners.map(({ partnerId, partnerNm, partnerTypeCd }) => ({ partnerId, partnerNm, partnerTypeCd }));
    stats = {
      reqCnt: Number(s.reqCnt),
      cancelCnt: Number(s.cancelCnt),
      unassignedCnt: Number(s.unassignedCnt),
      pickedCnt: Number(s.pickedCnt),
      deliveredCnt: Number(s.deliveredCnt),
    };
  }
  return {
    ...base,
    company: {
      companyId: ctx.company.companyId,
      companyNm: ctx.company.companyNm,
      companyStsCd: ctx.company.companyStsCd,
      cutoffTm: ctx.company.cutoffTm,
      autoAcceptYn: ctx.company.autoAcceptYn,
      roomPartnerId: ctx.company.roomPartnerId,
    },
    usableYn: usable ? 'Y' : 'N',
    managerYn: ctx.managerYn,
    carrierYn: ctx.carrierYn,
    myPartners: ctx.myPartners.map((p) => ({ ...p, partnerTypeCd: partners.find((x) => x.partnerId === p.partnerId)?.partnerTypeCd ?? null })),
    partners,
    stats,
  };
}

/** PUT /dlv/company — 직원 상담방의 배송업체 연결·해제 (그 업체의 사장·관리자인 직원만) */
export async function linkCompany({ auth, roomId, companyId }) {
  const saved = await withTransaction(async (tx) => {
    const room = await checkMember(tx.query, auth, roomId);
    if (room.roomTypeCd !== 'STAFF') throw new AppError(CODE.FORBIDDEN, '직원 상담방에서만 업체를 연결할 수 있습니다.', { detailCd: 'NOT_STAFF_ROOM' });
    if (!isStaff(auth)) throw new AppError(CODE.FORBIDDEN, '공간다원 직원만 업체를 연결할 수 있습니다.', { detailCd: 'STAFF_ONLY' });
    let companyNm = null;
    if (companyId) {
      const mine = await tx.query(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000037, [auth.userId]);
      const hit = mine.find((c) => c.companyId === companyId);
      if (!hit) throw new AppError(CODE.FORBIDDEN, '내가 사장·관리자인 업체만 연결할 수 있습니다.', { detailCd: 'NOT_COMPANY_MANAGER' });
      companyNm = hit.companyNm;
    }
    await tx.query(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000038, [companyId, auth.userId, roomId]);
    const text = companyId ? `배송업체 '${companyNm}'와 연결했습니다. 약속어로 배송을 요청할 수 있습니다.` : '배송업체 연결을 해제했습니다.';
    const msgId = await nextId(tx, 'TB_CHAT_MSG');
    await tx.query(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000004, [msgId, roomId, auth.userId, 'SYSTEM', text, auth.userId, auth.userId]);
    await tx.query(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000005, [msgId, auth.userId, roomId]);
    return { msgId, text };
  });
  const msg = { msgId: saved.msgId, roomId, sendUserId: auth.userId, sendDispNm: '', msgTypeCd: 'SYSTEM', msgCn: saved.text, regDt: nowKst() };
  emitToRoom(roomId, 'message:new', msg);
  emitToRoom(roomId, 'dlv:changed', { roomId, reasonCd: 'COMPANY' });
  await emitRoomUpdated(roomId, msg);
  return { roomId, companyId };
}

/** GET /dlv/cards?roomId= — 내가 볼 확정 전 확인 카드 (최근 24시간) */
export async function getCards({ auth, roomId }) {
  const ctx = await dlvContext(query, auth, roomId);
  if (!ctx.company) return { cards: [] };
  const rows = await query(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000050, [ctx.company.companyId, roomId]);
  const mbrRows = await query(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000002, [roomId]);
  const cards = rows
    .filter((r) => r.regUserId === auth.userId || ctx.managerYn === 'Y')
    .map((r) => {
      const sender = mbrRows.find((m) => m.userId === r.regUserId);
      return { ...parseJson(r.resultJson), parseLogId: r.parseLogId, roomId, msgId: r.msgId, regUserId: r.regUserId, senderDispNm: sender ? dispNmOf(sender) : '', regDt: r.regDt };
    });
  // 중복 요청은 보는 시점의 값으로 다시 계산 (D-34)
  for (const c of cards) {
    if (c.action !== 'CREATE' || !c.fromPartner?.partnerId || !c.toPartner?.partnerId) continue;
    c.duplicates = await findDuplicates(query, ctx.company.companyId, todayKst(), c.fromPartner.partnerId, c.toPartner.partnerId, c.dlvTypeCd);
  }
  return { cards };
}

/** GET /dlv?roomId=&dlvDt= — 이 방에서 등록한 요청 (배송 탭, 화면에서 오늘·소매점별·도매점별로 묶음) */
export async function getDlvList({ auth, roomId, dlvDt }) {
  const ctx = await dlvContext(query, auth, roomId, { requireOpen: false });
  const company = requireCompany(ctx);
  const day = dlvDt ?? todayKst();
  const rows = await query(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000028, [company.companyId, roomId, day]);
  return {
    dlvDt: day,
    requests: rows.map(({ itemsTxt, productsTxt, ...r }) => ({
      ...r,
      slipDispNo: slipDispNo(r.dlvDt, r.slipNo),
      items: itemsOf(itemsTxt),
      products: String(productsTxt ?? '').split(',').filter(Boolean),
    })),
  };
}

/** 등록 값 검사 — final: { dlvTypeCd, dlvModeCd, hopeDt, fromPartnerId, toPartnerId, items, products, memo } */
function validateFinal(final, ctx, byId) {
  const bad = (msg, detailCd) => new AppError(CODE.BAD_REQUEST, msg, { detailCd });
  if (!['DELIVERY', 'RETURN'].includes(final.dlvTypeCd)) throw bad('배송·반품 유형을 골라 주세요.', 'TYPE');
  if ((final.dlvModeCd && final.dlvModeCd !== 'IMMEDIATE') || final.hopeDt) {
    throw bad('배송은 당일만 요청할 수 있고 시간은 입력하지 않습니다.', 'TODAY_ONLY');
  }
  const from = byId.get(final.fromPartnerId);
  const to = byId.get(final.toPartnerId);
  if (!from) throw bad('출발 거래처를 골라 주세요.', 'FROM_PARTNER');
  if (!to) throw bad('도착 거래처를 골라 주세요.', 'TO_PARTNER');
  if (from.partnerId === to.partnerId) throw bad('출발과 도착이 같습니다.', 'SAME_PARTNER');
  if (final.dlvTypeCd === 'DELIVERY' && (from.partnerTypeCd !== 'WHOLESALE' || to.partnerTypeCd !== 'RETAIL')) {
    throw bad('배송은 도매점에서 소매점으로 보냅니다.', 'DIRECTION');
  }
  if (final.dlvTypeCd === 'RETURN' && (from.partnerTypeCd !== 'RETAIL' || to.partnerTypeCd !== 'WHOLESALE')) {
    throw bad('반품은 소매점에서 도매점으로 보냅니다.', 'DIRECTION');
  }
  if (ctx.managerYn !== 'Y' && !ctx.myPartners.some((p) => p.partnerId === from.partnerId || p.partnerId === to.partnerId)) {
    throw new AppError(CODE.FORBIDDEN, '내 거래처가 출발 또는 도착이어야 합니다.', { detailCd: 'NOT_OWN_PARTNER' });
  }
  const items = Array.isArray(final.items) ? final.items : [];
  const seen = new Set();
  for (const i of items) {
    if (!BAG_SIZES.includes(i?.bagSizeCd) || seen.has(i.bagSizeCd)) throw bad('봉투 크기가 올바르지 않습니다.', 'ITEMS');
    if (!Number.isInteger(i.qty) || i.qty < 1 || i.qty > 999) throw bad('봉투 수량은 1~999 입니다.', 'ITEMS');
    seen.add(i.bagSizeCd);
  }
  if (!items.length) throw bad('봉투 수량을 입력해 주세요.', 'ITEMS');
  const products = Array.isArray(final.products) && final.products.length ? [...new Set(final.products)] : ['ETC'];
  if (products.length > 5 || products.some((p) => !PRODUCT_CODES.includes(p))) throw bad('제품 종류가 올바르지 않습니다.', 'PRODUCTS');
  const memo = typeof final.memo === 'string' && final.memo.trim() ? final.memo.trim().slice(0, 200) : null;
  return { dlvTypeCd: final.dlvTypeCd, dlvModeCd: 'IMMEDIATE', hopeDt: null, from, to, items, products, memo };
}

/** 배송 카드 메시지 등록 + 보낸 사람 읽음 위치 (트랜잭션 안) */
async function insertDlvMessage(tx, auth, roomId, text) {
  const msgId = await nextId(tx, 'TB_CHAT_MSG');
  await tx.query(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000025, [msgId, roomId, auth.userId, text, auth.userId, auth.userId]);
  await tx.query(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000005, [msgId, auth.userId, roomId]);
  await tx.query(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000006, [msgId, auth.userId, roomId, auth.userId, msgId, msgId, roomId]);
  return msgId;
}

/** 커밋 뒤: 배송 카드 메시지·목록 갱신·확인 카드 닫기 */
async function afterDlvMessage(auth, roomId, msgId, text, ctx, extra) {
  const mbrRows = await query(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000002, [roomId]);
  const sender = mbrRows.find((m) => m.userId === auth.userId);
  const msg = { msgId, roomId, sendUserId: auth.userId, sendDispNm: sender ? dispNmOf(sender) : '', msgTypeCd: 'DLV', msgCn: text, regDt: nowKst() };
  emitToRoom(roomId, 'message:new', msg);
  emitToRoom(roomId, 'message:read', { roomId, userId: auth.userId, lastReadMsgId: msgId });
  emitToRoom(roomId, 'dlv:changed', { roomId, reasonCd: extra.reasonCd, dlvReqId: extra.dlvReqId, slipDispNo: extra.slipDispNo });
  if (extra.parseLogId) {
    const viewers = await cardViewers(roomId, ctx, extra.cardRegUserId ?? auth.userId);
    for (const uid of viewers) emitToUser(uid, 'dlv:card-closed', { roomId, parseLogId: extra.parseLogId, parseStsCd: 'CONFIRMED', slipDispNo: extra.slipDispNo });
  }
  await emitRoomUpdated(roomId, msg);
}

/**
 * POST /dlv — 확인 카드 확정 등록 (parseLogId 없으면 직접 등록, orgDlvReqId 있으면 배송 완료 건의 반품)
 * 자동 분기: GROUP_BASE_PARTNER_ID = 소매점 → 일자·소매점·도매점 인덱스(IX_DLV_REQ_01~04)로 바로 분류됩니다.
 */
export async function registerDlv({ auth, roomId, parseLogId, final, learnYn, orgDlvReqId, dupActionCd, dupDlvReqId, dupReason }) {
  const saved = await withTxRetry(async (tx) => {
    const ctx = await dlvContext(tx.query, auth, roomId);
    const company = requireCompany(ctx);
    if (company.companyStsCd !== 'ACTIVE') throw new AppError(CODE.FORBIDDEN, '운영 중인 배송업체가 아닙니다.', { detailCd: 'COMPANY_NOT_ACTIVE' });
    let log = null;
    if (parseLogId) {
      [log] = await tx.query(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000018, [parseLogId, company.companyId, roomId]);
      if (!log) throw new AppError(CODE.NOT_FOUND, '확인 카드를 찾을 수 없습니다.', { detailCd: 'CARD_NOT_FOUND' });
      if (log.parseStsCd !== 'PARSED') throw new AppError(CODE.CONFLICT, '이미 처리된 확인 카드입니다.', { detailCd: 'CARD_DONE', data: { parseStsCd: log.parseStsCd } });
      if (log.regUserId !== auth.userId && ctx.managerYn !== 'Y') throw new AppError(CODE.FORBIDDEN, '보낸 사람이나 업체 관리자만 등록할 수 있습니다.', { detailCd: 'NOT_CARD_OWNER' });
    }
    const { partners } = await loadDictionary(tx.query, company.companyId);
    const byId = new Map(partners.map((p) => [p.partnerId, p]));
    const v = validateFinal(final ?? {}, ctx, byId);

    if (orgDlvReqId) {
      const [org] = await tx.query(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000046, [orgDlvReqId, company.companyId]);
      if (!org || org.dlvTypeCd !== 'DELIVERY' || org.dlvStsCd !== 'DELIVERED') {
        throw new AppError(CODE.BAD_REQUEST, '배송 완료된 배송 요청만 반품할 수 있습니다.', { detailCd: 'ORG_NOT_DELIVERED' });
      }
      if (v.dlvTypeCd !== 'RETURN' || org.toPartnerId !== v.from.partnerId || org.fromPartnerId !== v.to.partnerId) {
        throw new AppError(CODE.BAD_REQUEST, '원 배송의 도착 → 출발로 반품해 주세요.', { detailCd: 'ORG_MISMATCH' });
      }
    }

    // 배송일자 — 당일만(D-34). 업체 마감 시각이 지났으면 오늘로 받고 "마감 후 요청"으로 표시합니다
    const dlvDt = todayKst();
    const lateYn = company.cutoffTm && nowKst().slice(11, 16) >= String(company.cutoffTm).slice(0, 5) ? 'Y' : 'N';
    const retail = v.dlvTypeCd === 'DELIVERY' ? v.to : v.from;
    const wholesale = v.dlvTypeCd === 'DELIVERY' ? v.from : v.to;
    const reqSideCd = sideOf(ctx, retail.partnerId, wholesale.partnerId);
    // 전표 채번 잠금을 먼저 잡아 같은 업체·같은 날 등록을 한 줄로 세운 뒤, 중복을 잠금 조회로 다시 봅니다 (동시 요청 대비)
    const [{ maxSlipNo }] = await tx.query(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000020, [company.companyId, dlvDt]);
    let addMemo = null;
    if (!orgDlvReqId) {
      const dups = await findDuplicates(tx.query, company.companyId, dlvDt, v.from.partnerId, v.to.partnerId, v.dlvTypeCd);
      if (dups.length && !dupActionCd) {
        throw new AppError(CODE.CONFLICT, '같은 날 같은 구간 요청이 이미 있습니다. 같은 건인지 추가 요청인지 골라 주세요.', { detailCd: 'DUPLICATE', data: { duplicates: dups, reqSideCd } });
      }
      if (dups.length && dupActionCd === 'SAME') {
        const target = dups.find((d) => d.dlvReqId === dupDlvReqId);
        if (!target) throw new AppError(CODE.CONFLICT, '고른 요청이 바뀌었습니다. 다시 확인해 주세요.', { detailCd: 'DUPLICATE', data: { duplicates: dups, reqSideCd } });
        let confirmedYn = 'N';
        if (target.reqSideCd !== reqSideCd && !target.confirmSideDt) {
          const r = await tx.query(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000056, [auth.userId, target.dlvReqId, company.companyId]);
          confirmedYn = r.affectedRows ? 'Y' : 'N';
          if (confirmedYn === 'Y') {
            const logId = await nextId(tx, 'TB_DLV_STATUS_LOG');
            await tx.query(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000024, [logId, company.companyId, target.dlvReqId, target.dlvStsCd, target.dlvStsCd, `${SIDE_NM[reqSideCd]} 같은 건 확인`, auth.userId, auth.userId]);
          }
        }
        if (log) {
          const r = await tx.query(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000019, ['CONFIRMED', JSON.stringify({ sameAsDlvReqId: target.dlvReqId, slipNo: target.slipNo, dlvDt }), auth.userId, parseLogId, company.companyId]);
          if (!r.affectedRows) throw new AppError(CODE.CONFLICT, '이미 처리된 확인 카드입니다.', { detailCd: 'CARD_DONE' });
        }
        const text = `[같은 건 확인] ${target.slipDispNo} ${v.from.partnerNm} → ${v.to.partnerNm} · ${itemsLabel(target.items)} · ${SIDE_NM[reqSideCd]}에서 같은 요청으로 확인 (새로 등록하지 않음)`;
        const msgId = await insertDlvMessage(tx, auth, roomId, text);
        return { sameYn: 'Y', confirmedYn, ctx, msgId, text, dlvReqId: target.dlvReqId, slipNo: target.slipNo, dlvDt, dlvStsCd: target.dlvStsCd, slipDispNo: target.slipDispNo, retailPartnerNm: retail.partnerNm, cardRegUserId: log?.regUserId, lateYn: 'N' };
      }
      if (dups.length && dupActionCd === 'ADD') {
        if (typeof dupReason !== 'string' || [...dupReason.trim()].length < 2) throw new AppError(CODE.BAD_REQUEST, '추가 요청 사유를 2자 이상 입력해 주세요.', { detailCd: 'DUP_REASON' });
        addMemo = `추가 요청(${dups.map((d) => d.slipDispNo).join(', ')} 있음): ${dupReason.trim().slice(0, 100)}`;
      }
    }
    const nextSlip = Number(maxSlipNo ?? 0) + 1;
    if (nextSlip > 9999) throw new AppError(CODE.CONFLICT, '이 날의 전표번호를 모두 썼습니다.', { detailCd: 'SLIP_FULL' });
    const slipNo = String(nextSlip).padStart(4, '0');
    const dlvStsCd = company.autoAcceptYn === 'Y' ? 'ACCEPTED' : 'REQUESTED';
    const totalBagQty = v.items.reduce((s, i) => s + i.qty, 0);
    const dlvReqId = await nextId(tx, 'TB_DLV_REQ');
    await tx.query(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000021, [
      dlvReqId, company.companyId, slipNo, v.dlvTypeCd, v.dlvModeCd, dlvStsCd, v.from.partnerId, v.to.partnerId, retail.partnerId,
      dlvDt, v.hopeDt, auth.userId, roomId, log?.msgId ?? null, log ? parseLogId : null, orgDlvReqId ?? null, reqSideCd, totalBagQty, v.memo,
      dlvStsCd === 'ACCEPTED' ? 'Y' : 'N', auth.userId, auth.userId,
    ]);
    let seq = 1;
    for (const i of v.items) await tx.query(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000022, [dlvReqId, seq++, i.bagSizeCd, i.qty, auth.userId, auth.userId]);
    let ord = 1;
    for (const p of v.products) await tx.query(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000023, [dlvReqId, p, company.companyId, ord++, auth.userId, auth.userId]);
    const logId = await nextId(tx, 'TB_DLV_STATUS_LOG');
    const stsMemo = [parseLogId ? '대화방 확인 카드 등록' : '대화방 직접 등록', `${SIDE_NM[reqSideCd]} 요청`, lateYn === 'Y' ? '마감 후 요청' : null, addMemo].filter(Boolean).join(' · ');
    await tx.query(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000024, [logId, company.companyId, dlvReqId, null, dlvStsCd, stsMemo.slice(0, 500), auth.userId, auth.userId]);

    if (log) {
      const finalJson = { ...final, dlvReqId, slipNo, dlvDt };
      const r = await tx.query(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000019, ['CONFIRMED', JSON.stringify(finalJson), auth.userId, parseLogId, company.companyId]);
      if (!r.affectedRows) throw new AppError(CODE.CONFLICT, '이미 처리된 확인 카드입니다.', { detailCd: 'CARD_DONE' });
      // "다음부터 이렇게 인식" — 관리자가 고른 거래처를 카드의 입력 글자로 별칭 학습
      if (learnYn === 'Y' && ctx.managerYn === 'Y') {
        const card = parseJson(log.resultJson);
        for (const [side, partner] of [[card.fromPartner, v.from], [card.toPartner, v.to]]) {
          const text = side?.text?.trim();
          const norm = normalizeName(text);
          if (!text || !norm || [...text].length > 30) continue;
          if (normalizeName(partner.partnerNm) === norm || partner.aliases.map(normalizeName).includes(norm)) continue;
          const aliasId = await nextId(tx, 'TB_DLV_PARTNER_ALIAS');
          await tx.query(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000042, [aliasId, company.companyId, partner.partnerId, text, norm, auth.userId, auth.userId]);
        }
      }
    }

    const disp = slipDispNo(dlvDt, slipNo);
    const typeNm = v.dlvTypeCd === 'RETURN' ? '반품' : '배송';
    const when = lateYn === 'Y' ? '당일 · 마감 후 요청' : '당일';
    const text = `[${typeNm} 요청] ${disp} ${v.from.partnerNm} → ${v.to.partnerNm} · ${itemsLabel(v.items)} · ${v.products.map((p) => PRODUCT_NM[p]).join('·')} · ${when} · ${SIDE_NM[reqSideCd]} 요청${addMemo ? ' · 추가 요청' : ''}`;
    const msgId = await insertDlvMessage(tx, auth, roomId, text);
    return { sameYn: 'N', confirmedYn: 'N', ctx, msgId, text, dlvReqId, slipNo, dlvDt, dlvStsCd, lateYn, slipDispNo: disp, retailPartnerNm: retail.partnerNm, cardRegUserId: log?.regUserId, reqSideCd };
  });

  await afterDlvMessage(auth, roomId, saved.msgId, saved.text, saved.ctx, {
    reasonCd: saved.sameYn === 'Y' ? 'CONFIRMED_SAME' : 'REQUESTED', dlvReqId: saved.dlvReqId, parseLogId, slipDispNo: saved.slipDispNo, cardRegUserId: saved.cardRegUserId,
  });
  return {
    dlvReqId: saved.dlvReqId,
    slipNo: saved.slipNo,
    slipDispNo: saved.slipDispNo,
    dlvDt: saved.dlvDt,
    dlvStsCd: saved.dlvStsCd,
    lateYn: saved.lateYn,
    sameYn: saved.sameYn,
    confirmedYn: saved.confirmedYn,
    reqSideCd: saved.reqSideCd ?? null,
    retailPartnerNm: saved.retailPartnerNm,
  };
}

/** PUT /dlv/reject — 확인 카드 무시 (보낸 사람·관리자) */
export async function rejectCard({ auth, roomId, parseLogId }) {
  const ctx = await withTransaction(async (tx) => {
    const c = await dlvContext(tx.query, auth, roomId);
    const company = requireCompany(c);
    const [log] = await tx.query(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000018, [parseLogId, company.companyId, roomId]);
    if (!log) throw new AppError(CODE.NOT_FOUND, '확인 카드를 찾을 수 없습니다.', { detailCd: 'CARD_NOT_FOUND' });
    if (log.parseStsCd !== 'PARSED') throw new AppError(CODE.CONFLICT, '이미 처리된 확인 카드입니다.', { detailCd: 'CARD_DONE' });
    if (log.regUserId !== auth.userId && c.managerYn !== 'Y') throw new AppError(CODE.FORBIDDEN, '보낸 사람이나 업체 관리자만 무시할 수 있습니다.', { detailCd: 'NOT_CARD_OWNER' });
    await tx.query(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000019, ['REJECTED', null, auth.userId, parseLogId, company.companyId]);
    return { ...c, cardRegUserId: log.regUserId };
  });
  const viewers = await cardViewers(roomId, ctx, ctx.cardRegUserId);
  for (const uid of viewers) emitToUser(uid, 'dlv:card-closed', { roomId, parseLogId, parseStsCd: 'REJECTED' });
  return { parseLogId, parseStsCd: 'REJECTED' };
}

/** 조회 기간 확인 — 배송일자 오늘부터 3개월 전까지. 날짜를 넣지 않으면 당일 (D-34) */
function searchRange(fromDt, toDt) {
  const today = todayKst();
  const min = addMonthsKst(today, -SEARCH_MONTHS);
  const max = today;
  const to = toDt ?? today;
  const from = fromDt ?? (toDt ?? today);
  if (from > to) throw new AppError(CODE.BAD_REQUEST, '시작일이 종료일보다 늦습니다.', { detailCd: 'RANGE' });
  if (from < min || to > max) {
    throw new AppError(CODE.BAD_REQUEST, `조회는 오늘부터 ${SEARCH_MONTHS}개월 전까지 할 수 있습니다.`, { detailCd: 'RANGE', data: { minDt: min, maxDt: max } });
  }
  return { from, to, min, max };
}

/** 취소할 수 없는 이유 (없으면 null) — 관리자: 배송 완료·취소 빼고 / 거래처 소속: 요청·접수·배차만 */
function cancelability(r, ctx) {
  if (r.dlvStsCd === 'CANCELED') return 'CANCELED';
  if (r.dlvStsCd === 'DELIVERED') return 'DELIVERED';
  if (ctx.managerYn === 'Y') return null;
  if (!PARTNER_CANCELABLE.has(r.dlvStsCd)) return 'PICKED_UP';
  return null;
}

/** GET /dlv/detail?roomId=&dlvReqId= — 요청 상세 (취소 전 확인, D-34) */
export async function getDlvDetail({ auth, roomId, dlvReqId }) {
  const ctx = await dlvContext(query, auth, roomId, { requireOpen: false });
  const company = requireCompany(ctx);
  const [r] = await query(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000053, [company.companyId, dlvReqId]);
  if (!r) throw new AppError(CODE.NOT_FOUND, '배송 요청을 찾을 수 없습니다.', { detailCd: 'DLV_NOT_FOUND' });
  if (ctx.managerYn !== 'Y' && !ctx.myPartners.some((p) => p.partnerId === r.fromPartnerId || p.partnerId === r.toPartnerId)) {
    throw new AppError(CODE.FORBIDDEN, '내 거래처의 요청만 볼 수 있습니다.', { detailCd: 'NOT_OWN_PARTNER' });
  }
  const logs = await query(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000054, [company.companyId, dlvReqId]);
  const { itemsTxt, productsTxt, ...rest } = r;
  const reasonCd = cancelability(r, ctx);
  const tooOld = r.dlvDt < addMonthsKst(todayKst(), -SEARCH_MONTHS);
  return {
    ...rest,
    slipDispNo: slipDispNo(r.dlvDt, r.slipNo),
    items: itemsOf(itemsTxt),
    products: String(productsTxt ?? '').split(',').filter(Boolean),
    reqSideNm: SIDE_NM[r.reqSideCd] ?? null,
    cancelableYn: reasonCd || tooOld ? 'N' : 'Y',
    notCancelableCd: tooOld ? 'TOO_OLD' : reasonCd,
    returnableYn: r.dlvStsCd === 'DELIVERED' && r.dlvTypeCd === 'DELIVERY' ? 'Y' : 'N',
    needRecoverMemoYn: r.dlvStsCd === 'PICKED_UP' ? 'Y' : 'N',
    logs,
  };
}

/** GET /dlv/cancel-search — 취소 대상 조회 (오늘~3개월 전, 거래처 소속은 내 거래처 요청만) */
export async function searchCancel({ auth, roomId, fromDt, toDt, partnerId, slipNo, dlvStsCd, page, size }) {
  const ctx = await dlvContext(query, auth, roomId);
  const company = requireCompany(ctx);
  const range = searchRange(fromDt, toDt);
  const partnerIds = ctx.managerYn === 'Y' ? null : ctx.myPartners.map((p) => p.partnerId).join(',');
  const excludeCanceledYn = dlvStsCd ? 'N' : 'Y'; // 상태를 고르지 않으면 취소된 건은 빼고 보여 줍니다
  const cond = [company.companyId, range.from, range.to, partnerIds, partnerIds, partnerIds, partnerId, partnerId, partnerId, slipNo, slipNo, dlvStsCd, dlvStsCd, excludeCanceledYn];
  const [rows, [cnt]] = await Promise.all([
    query(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000044, [...cond, size, (page - 1) * size]),
    query(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000045, cond),
  ]);
  return {
    fromDt: range.from,
    toDt: range.to,
    minDt: range.min,
    maxDt: range.max,
    page,
    size,
    totalCnt: Number(cnt.totalCnt),
    managerYn: ctx.managerYn,
    requests: rows.map(({ itemsTxt, productsTxt, ...r }) => {
      const reasonCd = cancelability(r, ctx);
      return {
        ...r,
        slipDispNo: slipDispNo(r.dlvDt, r.slipNo),
        items: itemsOf(itemsTxt),
        products: String(productsTxt ?? '').split(',').filter(Boolean),
        cancelableYn: reasonCd ? 'N' : 'Y',
        notCancelableCd: reasonCd,
        returnableYn: r.dlvStsCd === 'DELIVERED' && r.dlvTypeCd === 'DELIVERY' ? 'Y' : 'N',
        needRecoverMemoYn: r.dlvStsCd === 'PICKED_UP' ? 'Y' : 'N',
      };
    }),
  };
}

/** PUT /dlv/cancel — 요청 취소 (VERSION_NO 비교, 사유 10~500자, 수거된 건은 회수 메모) */
export async function cancelDlv({ auth, roomId, dlvReqId, versionNo, cancelReason, recoverMemo, parseLogId }) {
  const saved = await withTxRetry(async (tx) => {
    const ctx = await dlvContext(tx.query, auth, roomId);
    const company = requireCompany(ctx);
    const [req] = await tx.query(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000046, [dlvReqId, company.companyId]);
    if (!req) throw new AppError(CODE.NOT_FOUND, '배송 요청을 찾을 수 없습니다.', { detailCd: 'DLV_NOT_FOUND' });
    if (ctx.managerYn !== 'Y' && !ctx.myPartners.some((p) => p.partnerId === req.fromPartnerId || p.partnerId === req.toPartnerId)) {
      throw new AppError(CODE.FORBIDDEN, '내 거래처의 요청만 취소할 수 있습니다.', { detailCd: 'NOT_OWN_PARTNER' });
    }
    if (req.dlvStsCd === 'CANCELED') {
      // 동시 취소(D-34): 먼저 취소한 사람·시각·사유를 알려 줍니다
      const mbrRows = await tx.query(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000002, [roomId]);
      const who = mbrRows.find((m) => m.userId === req.modUserId);
      throw new AppError(CODE.CONFLICT, '이미 취소된 요청입니다.', {
        detailCd: 'ALREADY_CANCELED',
        data: { dlvStsCd: 'CANCELED', cancelDt: req.cancelDt, cancelReason: req.cancelReason, canceledByNm: who ? dispNmOf(who) : null },
      });
    }
    if (req.dlvDt < addMonthsKst(todayKst(), -SEARCH_MONTHS)) {
      throw new AppError(CODE.FORBIDDEN, `${SEARCH_MONTHS}개월이 지난 요청은 취소할 수 없습니다.`, { detailCd: 'TOO_OLD' });
    }
    if (Number(req.versionNo) !== Number(versionNo)) {
      throw new AppError(CODE.CONFLICT, '다른 사람이 먼저 바꿨습니다. 다시 조회해 주세요.', { detailCd: 'VERSION', data: { dlvStsCd: req.dlvStsCd, versionNo: req.versionNo } });
    }
    const reasonCd = cancelability(req, ctx);
    if (reasonCd === 'DELIVERED') throw new AppError(CODE.FORBIDDEN, '배송 완료된 요청은 취소할 수 없습니다. 반품으로 요청해 주세요.', { detailCd: 'DELIVERED' });
    if (reasonCd === 'CANCELED') throw new AppError(CODE.CONFLICT, '이미 취소된 요청입니다.', { detailCd: 'ALREADY_CANCELED' });
    if (reasonCd) throw new AppError(CODE.FORBIDDEN, '수거된 요청은 업체 관리자만 취소할 수 있습니다.', { detailCd: 'PICKED_UP' });
    if (req.dlvStsCd === 'PICKED_UP' && !recoverMemo) throw new AppError(CODE.BAD_REQUEST, '수거된 요청은 회수 메모가 필요합니다.', { detailCd: 'RECOVER_MEMO' });

    const r = await tx.query(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000048, [cancelReason, auth.userId, dlvReqId, company.companyId, versionNo]);
    if (!r.affectedRows) throw new AppError(CODE.CONFLICT, '다른 사람이 먼저 바꿨습니다. 다시 조회해 주세요.', { detailCd: 'VERSION' });
    const logId = await nextId(tx, 'TB_DLV_STATUS_LOG');
    await tx.query(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000024, [logId, company.companyId, dlvReqId, req.dlvStsCd, 'CANCELED', recoverMemo ? `회수 메모: ${recoverMemo}` : null, auth.userId, auth.userId]);

    const disp = slipDispNo(req.dlvDt, req.slipNo);
    const typeNm = req.dlvTypeCd === 'RETURN' ? '반품' : '배송';
    for (const uid of new Set([req.driverUserId, req.reqUserId].filter((id) => id && id !== auth.userId))) {
      const noticeId = await nextId(tx, 'TB_NOTICE_MSG');
      await tx.query(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000049, [noticeId, uid, `${typeNm} 요청 ${disp} 취소`, `취소 사유: ${cancelReason}`, dlvReqId, auth.userId, auth.userId]);
    }
    let cardRegUserId = null;
    if (parseLogId) {
      const [log] = await tx.query(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000018, [parseLogId, company.companyId, roomId]);
      if (log && log.parseStsCd === 'PARSED') {
        await tx.query(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000019, ['CONFIRMED', JSON.stringify({ action: 'CANCEL', dlvReqId }), auth.userId, parseLogId, company.companyId]);
        cardRegUserId = log.regUserId;
      }
    }
    const text = `[${typeNm} 취소] ${disp} · ${itemsLabel(itemsOf(req.itemsTxt))} · 사유: ${cancelReason}`;
    const msgId = await insertDlvMessage(tx, auth, roomId, text);
    return { ctx, msgId, text, disp, before: req.dlvStsCd, dlvTypeCd: req.dlvTypeCd, driverUserId: req.driverUserId, reqUserId: req.reqUserId, cardRegUserId };
  });

  await afterDlvMessage(auth, roomId, saved.msgId, saved.text, saved.ctx, {
    reasonCd: 'CANCELED', dlvReqId, parseLogId: saved.cardRegUserId ? parseLogId : null, slipDispNo: saved.disp, cardRegUserId: saved.cardRegUserId,
  });
  const payload = { dlvReqId, slipDispNo: saved.disp, dlvTypeCd: saved.dlvTypeCd, cancelReason };
  for (const uid of new Set([saved.driverUserId, saved.reqUserId].filter(Boolean))) emitToUser(uid, 'dlv:canceled', payload);
  return { dlvReqId, dlvStsCd: 'CANCELED', beforeStsCd: saved.before, slipDispNo: saved.disp };
}

/** GET /dlv/keywords — 요약어(키워드) 목록: 시스템 기본(읽기 전용) + 업체 */
export async function getKeywords({ auth, roomId }) {
  const ctx = await dlvContext(query, auth, roomId, { requireOpen: false });
  requireManager(ctx);
  const rows = await query(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000016, [ctx.company.companyId]);
  return { keywords: rows, valueOptions: KEYWORD_VALUES };
}

/** POST /dlv/keywords — 업체 요약어 추가 */
export async function addKeyword({ auth, roomId, keywordTypeCd, keyword, mapValue }) {
  if (!KEYWORD_VALUES[keywordTypeCd]) throw new AppError(CODE.BAD_REQUEST, '유형을 골라 주세요.', { detailCd: 'TYPE' });
  const kw = String(keyword ?? '').normalize('NFKC').trim();
  if (!KEYWORD_RE.test(kw)) throw new AppError(CODE.BAD_REQUEST, '요약어는 공백·> / @ # , 없이 1~20자로 입력해 주세요.', { detailCd: 'KEYWORD' });
  if (!KEYWORD_VALUES[keywordTypeCd].includes(mapValue)) throw new AppError(CODE.BAD_REQUEST, '값을 골라 주세요.', { detailCd: 'MAP_VALUE' });
  return withTransaction(async (tx) => {
    const ctx = await dlvContext(tx.query, auth, roomId);
    requireManager(ctx);
    const dup = await tx.query(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000039, [ctx.company.companyId, keywordTypeCd, kw]);
    if (dup.length) throw new AppError(CODE.CONFLICT, '이미 등록된 요약어입니다.', { detailCd: 'DUPLICATE' });
    const keywordId = await nextId(tx, 'TB_DLV_KEYWORD');
    await tx.query(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000040, [keywordId, ctx.company.companyId, keywordTypeCd, kw, mapValue, auth.userId, auth.userId]);
    return { keywordId, keywordTypeCd, keyword: kw, mapValue, companyYn: 'Y' };
  });
}

/** PUT /dlv/keywords/delete — 업체 요약어 사용 중지 (시스템 기본은 지울 수 없음) */
export async function deleteKeyword({ auth, roomId, keywordId }) {
  return withTransaction(async (tx) => {
    const ctx = await dlvContext(tx.query, auth, roomId);
    requireManager(ctx);
    const r = await tx.query(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000041, [auth.userId, keywordId, ctx.company.companyId]);
    if (!r.affectedRows) throw new AppError(CODE.NOT_FOUND, '이 업체의 요약어가 아닙니다.', { detailCd: 'KEYWORD_NOT_FOUND' });
    return { keywordId };
  });
}

/** GET /dlv/aliases — 거래처별 별칭 */
export async function getAliases({ auth, roomId }) {
  const ctx = await dlvContext(query, auth, roomId, { requireOpen: false });
  requireManager(ctx);
  const rows = await query(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000015, [ctx.company.companyId]);
  return { partners: partnersOf(rows).map(({ partnerId, partnerNm, partnerTypeCd, aliasRows }) => ({ partnerId, partnerNm, partnerTypeCd, aliases: aliasRows })) };
}

/** POST /dlv/aliases — 거래처 별칭 추가 (지워진 같은 별칭은 복원) */
export async function addAlias({ auth, roomId, partnerId, aliasNm }) {
  const nm = String(aliasNm ?? '').normalize('NFKC').trim();
  const norm = normalizeName(nm);
  if (!ALIAS_RE.test(nm) || !norm) throw new AppError(CODE.BAD_REQUEST, '별칭은 > / @ # 없이 1~30자로 입력해 주세요.', { detailCd: 'ALIAS' });
  return withTransaction(async (tx) => {
    const ctx = await dlvContext(tx.query, auth, roomId);
    requireManager(ctx);
    const { partners } = await loadDictionary(tx.query, ctx.company.companyId);
    const partner = partners.find((p) => p.partnerId === partnerId);
    if (!partner) throw new AppError(CODE.NOT_FOUND, '이 업체의 거래처가 아닙니다.', { detailCd: 'PARTNER_NOT_FOUND' });
    const clash = partners.find((p) => p.partnerId !== partnerId && [normalizeName(p.partnerNm), ...p.aliases.map(normalizeName)].includes(norm));
    if (clash) throw new AppError(CODE.CONFLICT, `'${clash.partnerNm}'의 이름·별칭과 같습니다.`, { detailCd: 'DUPLICATE' });
    const aliasId = await nextId(tx, 'TB_DLV_PARTNER_ALIAS');
    await tx.query(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000042, [aliasId, ctx.company.companyId, partnerId, nm, norm, auth.userId, auth.userId]);
    return { partnerId, aliasNm: nm };
  });
}

/** PUT /dlv/aliases/delete — 거래처 별칭 삭제 */
export async function deleteAlias({ auth, roomId, aliasId }) {
  return withTransaction(async (tx) => {
    const ctx = await dlvContext(tx.query, auth, roomId);
    requireManager(ctx);
    const r = await tx.query(Q.Query_W_Dawon_CHT_ROM_DTL_020000_000043, [auth.userId, aliasId, ctx.company.companyId]);
    if (!r.affectedRows) throw new AppError(CODE.NOT_FOUND, '별칭을 찾을 수 없습니다.', { detailCd: 'ALIAS_NOT_FOUND' });
    return { aliasId };
  });
}
