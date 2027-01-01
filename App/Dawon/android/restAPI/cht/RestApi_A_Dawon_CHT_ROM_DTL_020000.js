// RestApi_A_Dawon_CHT_ROM_DTL_020000 — 실시간 대화방 메인 (안드로이드, 2027-01-01 D-72)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_CHT_ROM_DTL_020000 (실시간 대화방 메인).md §3
// 접근: REST 는 requireAuth + requirePgmAuth, 소켓은 접속 인증(공통 socketServer) + 이 화면 권한을 이벤트마다 확인.
// 참여 여부·방 운영은 Service 가 매번 다시 확인합니다(F-06).
import { AppError, CHANNEL, CODE, ok, registerSocketHandler, requirePgmAuth } from '../../backend/kit.js';
import * as service from '../../service/cht/Service_A_Dawon_CHT_ROM_DTL_020000.js';

const bad = (msg) => new AppError(CODE.BAD_REQUEST, msg);
const ROOM_ID_RE = /^R\d{9}$/;
const MSG_ID_RE = /^M\d{12}$/;
const NICK_RE = /^[^\p{Cc}\p{Cf}]{1,20}$/u;
const MSG_MAX = 2000;

function roomIdOf(v) {
  if (typeof v !== 'string' || !ROOM_ID_RE.test(v)) throw bad('대화방이 올바르지 않습니다.');
  return v;
}
function msgIdOf(v, { optional = false } = {}) {
  if (optional && (v === undefined || v === null || v === '')) return null;
  if (typeof v !== 'string' || !MSG_ID_RE.test(v)) throw bad('메시지가 올바르지 않습니다.');
  return v;
}
/** 대화명 — undefined 는 그대로(바꾸지 않음), 빈 값은 null(지움) */
function nickOf(v) {
  if (v === undefined) return undefined;
  if (v === null) return null;
  if (typeof v !== 'string') throw bad('대화명이 올바르지 않습니다.');
  const s = v.trim();
  if (!s) return null;
  if (!NICK_RE.test(s)) throw bad('대화명은 1~20자로 입력해 주세요.');
  return s;
}

// ---------------------------------------------------------------------
// 소켓 이벤트 (이 앱의 채널) — 이벤트마다 이 화면 권한(requirePgmAuth)을 다시 확인합니다
// ---------------------------------------------------------------------
const pgmAuth = requirePgmAuth('A_Dawon_CHT_ROM_DTL_020000');
function checkPgmAuth(auth) {
  return new Promise((resolve, reject) => {
    pgmAuth({ auth }, null, (err) => (err ? reject(err) : resolve()));
  });
}

registerSocketHandler({
  channel: CHANNEL,
  event: 'room:join',
  handler: async (ctx, p) => {
    await checkPgmAuth(ctx.auth);
    return service.joinRoom(ctx, { roomId: roomIdOf(p.roomId) });
  },
});

registerSocketHandler({
  channel: CHANNEL,
  event: 'room:leave',
  handler: async (ctx, p) => service.leaveSocketRoom(ctx, { roomId: roomIdOf(p.roomId) }),
});

registerSocketHandler({
  channel: CHANNEL,
  event: 'message:send',
  handler: async (ctx, p) => {
    await checkPgmAuth(ctx.auth);
    const roomId = roomIdOf(p.roomId);
    if (typeof p.msgCn !== 'string' || !p.msgCn.trim()) throw bad('메시지를 입력해 주세요.');
    if ([...p.msgCn].length > MSG_MAX) throw bad(`메시지는 ${MSG_MAX}자 이하로 입력해 주세요.`);
    const clientMsgKey = typeof p.clientMsgKey === 'string' ? p.clientMsgKey.slice(0, 40) : null;
    return service.sendMessage({ auth: ctx.auth, roomId, msgCn: p.msgCn, clientMsgKey });
  },
});

registerSocketHandler({
  channel: CHANNEL,
  event: 'message:read',
  handler: async (ctx, p) => {
    await checkPgmAuth(ctx.auth);
    return service.markRead({ auth: ctx.auth, roomId: roomIdOf(p.roomId), lastReadMsgId: msgIdOf(p.lastReadMsgId) });
  },
});

/** 3.1 GET /?roomId= — 초기 정보 */
export const getRoom = async (req, res) => {
  const data = await service.getRoom({ auth: req.auth, roomId: roomIdOf(req.query.roomId) });
  return ok(res, data);
};

/** 3.2 GET /messages?roomId=&beforeMsgId=|afterMsgId= */
export const getMessages = async (req, res) => {
  const beforeMsgId = msgIdOf(req.query.beforeMsgId, { optional: true });
  const afterMsgId = msgIdOf(req.query.afterMsgId, { optional: true });
  if (beforeMsgId && afterMsgId) throw bad('beforeMsgId 와 afterMsgId 는 함께 쓸 수 없습니다.');
  const data = await service.getMessages({ auth: req.auth, roomId: roomIdOf(req.query.roomId), beforeMsgId, afterMsgId });
  return ok(res, data);
};

/** GET /tasks?roomId=&myYn=&taskStsCd= — 할 일 탭 (2027-01-01, D-63) */
export const getTasks = async (req, res) => {
  const { taskStsCd } = req.query;
  if (taskStsCd && !['PENDING', 'DONE', 'DELAYED', 'INCOMPLETE'].includes(taskStsCd)) throw bad('상태가 올바르지 않습니다.');
  return ok(res, await service.getTasks({ auth: req.auth, roomId: roomIdOf(req.query.roomId), myYn: req.query.myYn === 'Y' ? 'Y' : 'N', taskStsCd: taskStsCd || null }));
};

/** PUT /read — 읽음 위치 (소켓이 끊겼을 때) */
export const markRead = async (req, res) => {
  const { roomId, lastReadMsgId } = req.body || {};
  const data = await service.markRead({ auth: req.auth, roomId: roomIdOf(roomId), lastReadMsgId: msgIdOf(lastReadMsgId) });
  return ok(res, data);
};

/** PUT /nick — 내 대화명 (이 방·기본) D-32 */
export const updateNick = async (req, res) => {
  const { roomId, roomNickNm, nickNm } = req.body || {};
  const data = await service.updateNick({
    auth: req.auth,
    roomId: roomIdOf(roomId),
    roomNickNm: nickOf(roomNickNm ?? null),
    nickNm: nickOf(nickNm),
  });
  return ok(res, data, '대화명을 저장했습니다.');
};

/** PUT /room-name — 방 이름 변경 (방장, D-34) */
export const renameRoom = async (req, res) => {
  const { roomId, roomNm } = req.body || {};
  if (typeof roomNm !== 'string' || !roomNm.trim() || [...roomNm.trim()].length > 100 || /[\p{Cc}\p{Cf}]/u.test(roomNm)) {
    throw bad('방 이름은 1~100자로 입력해 주세요.');
  }
  const data = await service.renameRoom({ auth: req.auth, roomId: roomIdOf(roomId), roomNm: roomNm.trim() });
  return ok(res, data, '방 이름을 바꿨습니다.');
};

/** PUT /leave — 대화방 나가기 D-32 */
export const leave = async (req, res) => {
  const data = await service.leave({ auth: req.auth, roomId: roomIdOf((req.body || {}).roomId) });
  return ok(res, data, '대화방을 나갔습니다.');
};
