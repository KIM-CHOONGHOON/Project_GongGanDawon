// 소켓 서버 — 공통 인프라 (PROJECT_GUIDE.md §8, .claude/rules/02 §3) · 2026-12-25 작성 (대화방 CHT_ROM, D-32)
// - 경로 /api/socket.io (개발 중 Vite 의 /api 프록시가 그대로 넘김)
// - 접속 때 Access JWT + 세션·회원 ACTIVE 확인(common/auth.js verifyAccessToken), 개인 채널 user:{USER_ID}·세션 채널 session:{SESSION_ID}·구분 채널 usertype:{USER_TYPE_CD} 자동 입장
// - 화면 BE 가 이벤트 처리기를 등록합니다(registerSocketHandler). 업무 로직은 이 파일에 넣지 않습니다.
//   같은 이벤트 이름을 채널(WEB/ANDROID/IOS)마다 다른 BE 가 처리하도록 채널 + 이벤트로 나눕니다(격리 원칙).
// - 발신은 DB 저장(커밋)이 끝난 뒤에만 합니다(emitToUser·emitToRoom 을 커밋 뒤에 부름).
// - 로그에 메시지 본문·개인정보를 남기지 않습니다.
import { Server } from 'socket.io';
import { env } from '../common/env.js';
import { verifyAccessToken } from '../common/auth.js';
import { AppError, CODE } from '../common/response.js';

export const SOCKET_PATH = '/api/socket.io';
const CHANNELS = new Set(['WEB', 'ANDROID', 'IOS']);
const USER_TYPE_CHANNELS = ['GENERAL', 'STAFF', 'PLATFORM_PARTNER'];
const RECHECK_MS = 60 * 1000; // 이벤트 처리 전 세션 재확인 간격
const RATE_WINDOW_MS = 10 * 1000; // 이벤트 요청 한도: 10초에 30건
const RATE_MAX = 30;

let io = null;
const handlers = new Map(); // `${channel}:${event}` → async (ctx, payload) => data

/**
 * 화면 BE 의 소켓 이벤트 처리기 등록 — Route 파일이 불러올 때 등록합니다.
 * handler(ctx, payload) 가 돌려준 값은 ack { ok:true, data } 로, AppError 는 { ok:false, error, reason, message } 로 응답합니다.
 * ctx = { auth, socket, joinRoom(roomId), leaveRoom(roomId) }
 */
export function registerSocketHandler({ channel, event, handler }) {
  if (!CHANNELS.has(channel)) throw new Error(`소켓 채널이 올바르지 않습니다: ${channel}`);
  const key = `${channel}:${event}`;
  if (handlers.has(key)) throw new Error(`소켓 이벤트가 이미 등록되었습니다: ${key}`);
  handlers.set(key, handler);
}

/** 개인 채널 발신 (커밋 뒤) */
export function emitToUser(userId, event, payload) {
  if (io && userId) io.to(`user:${userId}`).emit(event, payload);
}

/** 대화방 채널 발신 (커밋 뒤) */
export function emitToRoom(roomId, event, payload) {
  if (io && roomId) io.to(`room:${roomId}`).emit(event, payload);
}

/**
 * 새 알림 발신 (커밋 뒤, 2027-01-01 D-60) — TB_NOTICE_MSG 를 저장한 BE 가 받은 사람마다 부릅니다.
 * 내용은 보내지 않고 제목만 보냅니다. 화면(종 모양 알림·알림함)이 받아 건수를 다시 읽습니다.
 * @param {{ userId: string, noticeId: string, noticeTitle: string }[]} notices
 */
export function emitNotices(notices) {
  (notices ?? []).forEach((n) => emitToUser(n.userId, 'notice:new', { noticeId: n.noticeId, noticeTitle: n.noticeTitle }));
}

/**
 * 화면 권한이 바뀜 (커밋 뒤, D-24·D-60) — 받은 화면이 토큰을 갱신해 메뉴를 새로 받습니다.
 * userTypeCd: 그 구분의 모든 회원 / userIds: 그 회원들만. newTypeCd 를 주면 그 회원의 구분 채널도 옮깁니다.
 */
export function emitPgmChanged({ userTypeCd = null, userIds = [], newTypeCd = null }) {
  if (!io) return;
  if (userTypeCd) io.to(`usertype:${userTypeCd}`).emit('auth:pgm-changed', {});
  for (const userId of userIds) {
    if (newTypeCd) {
      USER_TYPE_CHANNELS.forEach((t) => io.in(`user:${userId}`).socketsLeave(`usertype:${t}`));
      io.in(`user:${userId}`).socketsJoin(`usertype:${newTypeCd}`);
    }
    emitToUser(userId, 'auth:pgm-changed', {});
  }
}

/**
 * 세션 종료 안내 (커밋 뒤, 2027-01-01 D-62) — 받은 화면이 바로 로그인 전 상태로 바뀌고, 서버도 그 세션의 연결을 끊습니다.
 * 같은 브라우저에서 다시 로그인해 끝난 세션에는 보내지 않습니다(새 로그인 쿠키와 겹침).
 */
export function emitSessionLogout(sessionIds, reasonCd) {
  if (!io) return;
  for (const id of sessionIds ?? []) {
    io.to(`session:${id}`).emit('auth:logout', { reasonCd });
    io.in(`session:${id}`).disconnectSockets(true);
  }
}

/** 대화방 채널에서 특정 회원의 소켓을 모두 내보냄 (나가기·강제 퇴장 뒤) */
export function removeUserFromRoom(userId, roomId) {
  if (io && userId && roomId) io.in(`user:${userId}`).socketsLeave(`room:${roomId}`);
}

function toAckError(err) {
  if (err instanceof AppError) {
    return { ok: false, error: err.code, reason: err.detailCd || null, message: err.message };
  }
  console.error('[SOCKET] 처리 오류', err && err.stack ? err.stack : err);
  return { ok: false, error: CODE.SERVER_ERROR, reason: null, message: '서버 오류가 발생했습니다.' };
}

/** 서버를 끌 때 소켓 접속을 모두 끊음 — 화면은 서버가 다시 켜지면 스스로 다시 붙음 (D-69) */
export const closeSocketServer = () => io?.close();

/** HTTP 서버에 소켓 서버를 붙입니다 (server.js 에서 한 번) */
export function initSocketServer(httpServer) {
  io = new Server(httpServer, {
    path: SOCKET_PATH,
    cors: { origin: env.corsOrigins.length ? env.corsOrigins : false, credentials: true },
    maxHttpBufferSize: 64 * 1024, // 메시지 2,000자 + 여유
    serveClient: false,
  });

  // 접속 인증 — 실패하면 접속 거부(connect_error data: { code, detailCd })
  io.use(async (socket, next) => {
    const { token, channel } = socket.handshake.auth || {};
    if (!CHANNELS.has(channel)) {
      const err = new Error('채널이 올바르지 않습니다.');
      err.data = { code: CODE.BAD_REQUEST, detailCd: 'BAD_CHANNEL' };
      return next(err);
    }
    try {
      socket.data.auth = await verifyAccessToken(typeof token === 'string' ? token : '');
      socket.data.channel = channel;
      socket.data.checkedAt = Date.now();
      socket.data.rate = [];
      return next();
    } catch (e) {
      const err = new Error(e.message || '로그인이 필요합니다.');
      err.data = { code: e.code || CODE.UNAUTHORIZED, detailCd: e.detailCd || null };
      return next(err);
    }
  });

  io.on('connection', (socket) => {
    const { auth, channel } = socket.data;
    socket.join(`user:${auth.userId}`);
    socket.join(`session:${auth.sessionId}`);
    socket.join(`usertype:${auth.userTypeCd}`);

    const ctx = {
      auth,
      socket,
      joinRoom: (roomId) => socket.join(`room:${roomId}`),
      leaveRoom: (roomId) => socket.leave(`room:${roomId}`),
    };

    socket.onAny(async (event, payload, ack) => {
      const reply = typeof ack === 'function' ? ack : () => {};
      const handler = handlers.get(`${channel}:${event}`);
      if (!handler) return reply({ ok: false, error: CODE.NOT_FOUND, reason: 'NO_EVENT', message: '없는 이벤트입니다.' });

      // 요청 한도
      const now = Date.now();
      socket.data.rate = socket.data.rate.filter((t) => now - t < RATE_WINDOW_MS);
      if (socket.data.rate.length >= RATE_MAX) {
        return reply({ ok: false, error: CODE.CONFLICT, reason: 'TOO_MANY', message: '잠시 후 다시 시도해 주세요.' });
      }
      socket.data.rate.push(now);

      try {
        // 세션 재확인 — 로그아웃·강제 종료·Access 만료 뒤에는 접속을 끊고 화면이 새 토큰으로 다시 붙습니다
        if (now - socket.data.checkedAt > RECHECK_MS) {
          try {
            socket.data.auth = await verifyAccessToken(socket.handshake.auth?.token || '');
            ctx.auth = socket.data.auth;
            socket.data.checkedAt = now;
          } catch (e) {
            reply(toAckError(e));
            socket.emit('auth:reconnect', { detailCd: e.detailCd || null });
            socket.disconnect(true);
            return undefined;
          }
        }
        const data = await handler(ctx, payload && typeof payload === 'object' ? payload : {});
        return reply({ ok: true, data: data ?? {} });
      } catch (err) {
        return reply(toAckError(err));
      }
    });
  });

  console.log(`[SOCKET] ${SOCKET_PATH}`);
  return io;
}
