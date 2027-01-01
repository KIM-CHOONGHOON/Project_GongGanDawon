// Route_W_Dawon_CHT_ROM_DTL_020000 — 실시간 대화방 메인 (WEB 일반 사용자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_CHT_ROM_DTL_020000 (실시간 대화방 메인).md §3·§5
// 접근: REST 는 requireAuth + requirePgmAuth, 소켓은 접속 인증(공통 socketServer) + 이 화면 권한을 이벤트마다 확인.
// 참여 여부·방 운영은 Service 가 매번 다시 확인합니다(F-06). 배송 API(2026-12-25, F-17)는 아래 2단계 절.
import { Router } from 'express';
import { AppError, CODE, ok } from '../../../../../common/response.js';
import { requireAuth, requirePgmAuth } from '../../../../../common/auth.js';
import { registerSocketHandler } from '../../../../../socket/socketServer.js';
import * as service from '../../../../../services/web/user/dawon/cht/Service_W_Dawon_CHT_ROM_DTL_020000.js';

const PGM_ID = 'W_Dawon_CHT_ROM_DTL_020000';
export const basePath = '/api/web/dawon/cht/rom/dtl/020000';
export const router = Router();
const pgmAuth = requirePgmAuth(PGM_ID);
router.use(requireAuth, pgmAuth);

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

/** 3.1 GET /?roomId= — 초기 정보 */
router.get('/', async (req, res) => {
  const data = await service.getRoom({ auth: req.auth, roomId: roomIdOf(req.query.roomId) });
  res.set('Cache-Control', 'no-store');
  return ok(res, data);
});

/** 3.2 GET /messages?roomId=&beforeMsgId=|afterMsgId= */
router.get('/messages', async (req, res) => {
  const beforeMsgId = msgIdOf(req.query.beforeMsgId, { optional: true });
  const afterMsgId = msgIdOf(req.query.afterMsgId, { optional: true });
  if (beforeMsgId && afterMsgId) throw bad('beforeMsgId 와 afterMsgId 는 함께 쓸 수 없습니다.');
  const data = await service.getMessages({ auth: req.auth, roomId: roomIdOf(req.query.roomId), beforeMsgId, afterMsgId });
  res.set('Cache-Control', 'no-store');
  return ok(res, data);
});

/** PUT /read — 읽음 위치 (소켓이 끊겼을 때) */
router.put('/read', async (req, res) => {
  const { roomId, lastReadMsgId } = req.body || {};
  const data = await service.markRead({ auth: req.auth, roomId: roomIdOf(roomId), lastReadMsgId: msgIdOf(lastReadMsgId) });
  return ok(res, data);
});

/** PUT /nick — 내 대화명 (이 방·기본) D-32 */
router.put('/nick', async (req, res) => {
  const { roomId, roomNickNm, nickNm } = req.body || {};
  const data = await service.updateNick({
    auth: req.auth,
    roomId: roomIdOf(roomId),
    roomNickNm: nickOf(roomNickNm ?? null),
    nickNm: nickOf(nickNm),
  });
  return ok(res, data, '대화명을 저장했습니다.');
});

/** PUT /room-name — 방 이름 변경 (방장, D-34) */
router.put('/room-name', async (req, res) => {
  const { roomId, roomNm } = req.body || {};
  if (typeof roomNm !== 'string' || !roomNm.trim() || [...roomNm.trim()].length > 100 || /[\p{Cc}\p{Cf}]/u.test(roomNm)) {
    throw bad('방 이름은 1~100자로 입력해 주세요.');
  }
  const data = await service.renameRoom({ auth: req.auth, roomId: roomIdOf(roomId), roomNm: roomNm.trim() });
  return ok(res, data, '방 이름을 바꿨습니다.');
});

/** PUT /leave — 대화방 나가기 D-32 */
router.put('/leave', async (req, res) => {
  const data = await service.leave({ auth: req.auth, roomId: roomIdOf((req.body || {}).roomId) });
  return ok(res, data, '대화방을 나갔습니다.');
});

// ---------------------------------------------------------------------
// 소켓 이벤트 (WEB 채널) — 이벤트마다 이 화면 권한(requirePgmAuth)을 다시 확인합니다
// ---------------------------------------------------------------------
function checkPgmAuth(auth) {
  return new Promise((resolve, reject) => {
    pgmAuth({ auth }, null, (err) => (err ? reject(err) : resolve()));
  });
}

registerSocketHandler({
  channel: 'WEB',
  event: 'room:join',
  handler: async (ctx, p) => {
    await checkPgmAuth(ctx.auth);
    return service.joinRoom(ctx, { roomId: roomIdOf(p.roomId) });
  },
});

registerSocketHandler({
  channel: 'WEB',
  event: 'room:leave',
  handler: async (ctx, p) => service.leaveSocketRoom(ctx, { roomId: roomIdOf(p.roomId) }),
});

registerSocketHandler({
  channel: 'WEB',
  event: 'message:send',
  handler: async (ctx, p) => {
    await checkPgmAuth(ctx.auth);
    const roomId = roomIdOf(p.roomId);
    if (typeof p.msgCn !== 'string' || !p.msgCn.trim()) throw bad('메시지를 입력해 주세요.');
    if ([...p.msgCn].length > MSG_MAX) throw bad(`메시지는 ${MSG_MAX}자 이하로 입력해 주세요.`);
    const clientMsgKey = typeof p.clientMsgKey === 'string' ? p.clientMsgKey.slice(0, 40) : null;
    // 입력 구분 (D-34): TALK 대화 / ORDER 주문 / 없으면 자동 감지
    const inputModeCd = ['TALK', 'ORDER'].includes(p.inputModeCd) ? p.inputModeCd : null;
    return service.sendMessage({ auth: ctx.auth, roomId, msgCn: p.msgCn, clientMsgKey, inputModeCd });
  },
});

registerSocketHandler({
  channel: 'WEB',
  event: 'message:read',
  handler: async (ctx, p) => {
    await checkPgmAuth(ctx.auth);
    return service.markRead({ auth: ctx.auth, roomId: roomIdOf(p.roomId), lastReadMsgId: msgIdOf(p.lastReadMsgId) });
  },
});

// ---------------------------------------------------------------------
// 2단계 배송 (2026-12-25, D-33·F-17) — 업체 확인·역할 확인은 Service 가 방에서 찾은 업체로 합니다
// ---------------------------------------------------------------------
const PARSE_LOG_ID_RE = /^X\d{11}$/;
const DLV_REQ_ID_RE = /^D\d{11}$/;
const COMPANY_ID_RE = /^B\d{9}$/;
const PARTNER_ID_RE = /^P\d{9}$/;
const USER_ID_RE = /^\d{15}$/;
const KEYWORD_ID_RE = /^W\d{9}$/;
const ALIAS_ID_RE = /^A\d{11}$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const DLV_STS = ['WAIT_SELLER', 'REQUESTED', 'ACCEPTED', 'ASSIGNED', 'PICKED_UP', 'DELIVERED', 'CANCELED'];

function idOf(v, re, name, { optional = false } = {}) {
  if (optional && (v === undefined || v === null || v === '')) return null;
  if (typeof v !== 'string' || !re.test(v)) throw bad(`${name}이(가) 올바르지 않습니다.`);
  return v;
}
function dateOf(v, name) {
  if (v === undefined || v === null || v === '') return null;
  if (typeof v !== 'string' || !DATE_RE.test(v) || Number.isNaN(Date.parse(`${v}T00:00:00Z`))) throw bad(`${name}이(가) 올바르지 않습니다.`);
  return v;
}
function textOf(v, name, min, max, { optional = false } = {}) {
  if (optional && (v === undefined || v === null || String(v).trim() === '')) return null;
  if (typeof v !== 'string') throw bad(`${name}을(를) 입력해 주세요.`);
  const s = v.trim();
  const len = [...s].length;
  if (len < min || len > max) throw bad(`${name}은(는) ${min}~${max}자로 입력해 주세요.`);
  return s;
}
const noStore = (res) => res.set('Cache-Control', 'no-store');

/** GET /dlv/info?roomId= — 배송 탭 초기 정보 */
router.get('/dlv/info', async (req, res) => {
  noStore(res);
  return ok(res, await service.getDlvInfo({ auth: req.auth, roomId: roomIdOf(req.query.roomId) }));
});

/** PUT /dlv/company — 직원 상담방 배송업체 연결 (companyId null 이면 해제) */
router.put('/dlv/company', async (req, res) => {
  const { roomId, companyId } = req.body || {};
  const data = await service.linkCompany({ auth: req.auth, roomId: roomIdOf(roomId), companyId: idOf(companyId, COMPANY_ID_RE, '배송업체', { optional: true }) });
  return ok(res, data, data.companyId ? '배송업체를 연결했습니다.' : '배송업체 연결을 해제했습니다.');
});

/** GET /dlv/cards?roomId= — 확정 전 확인 카드 */
router.get('/dlv/cards', async (req, res) => {
  noStore(res);
  return ok(res, await service.getCards({ auth: req.auth, roomId: roomIdOf(req.query.roomId) }));
});

/** GET /dlv?roomId=&dlvDt= — 배송 탭 목록 */
router.get('/dlv', async (req, res) => {
  noStore(res);
  return ok(res, await service.getDlvList({ auth: req.auth, roomId: roomIdOf(req.query.roomId), dlvDt: dateOf(req.query.dlvDt, '배송일자') }));
});

/** POST /dlv — 확인 카드 확정 등록·직접 등록·반품 */
router.post('/dlv', async (req, res) => {
  const b = req.body || {};
  const f = b.final;
  if (!f || typeof f !== 'object') throw bad('등록할 내용이 없습니다.');
  const final = {
    dlvTypeCd: f.dlvTypeCd,
    dlvModeCd: f.dlvModeCd ?? 'IMMEDIATE',
    hopeDt: f.hopeDt ?? null,
    fromPartnerId: idOf(f.fromPartnerId, PARTNER_ID_RE, '출발 거래처'),
    toPartnerId: idOf(f.toPartnerId, PARTNER_ID_RE, '도착 거래처'),
    // 출발·도착 회원 (D-34 보완) — 비우면 서버가 대화방 별명·거래처로 찾습니다
    fromUserId: idOf(f.fromUserId, USER_ID_RE, '출발 회원', { optional: true }),
    toUserId: idOf(f.toUserId, USER_ID_RE, '도착 회원', { optional: true }),
    items: Array.isArray(f.items) ? f.items.slice(0, 3).map((i) => ({ bagSizeCd: i?.bagSizeCd, qty: Number(i?.qty) })) : [],
    products: Array.isArray(f.products) ? f.products.slice(0, 5) : [],
    memo: textOf(f.memo, '메모', 1, 200, { optional: true }),
  };
  const data = await service.registerDlv({
    auth: req.auth,
    roomId: roomIdOf(b.roomId),
    parseLogId: idOf(b.parseLogId, PARSE_LOG_ID_RE, '확인 카드', { optional: true }),
    orgDlvReqId: idOf(b.orgDlvReqId, DLV_REQ_ID_RE, '원 배송 요청', { optional: true }),
    learnYn: b.learnYn === 'Y' ? 'Y' : 'N',
    final,
    // 중복 요청 선택 (D-34): SAME 같은 건(기존 요청에 상대 확인) / ADD 추가 요청(사유)
    dupActionCd: ['SAME', 'ADD'].includes(b.dupActionCd) ? b.dupActionCd : null,
    dupDlvReqId: idOf(b.dupDlvReqId, DLV_REQ_ID_RE, '같은 건 요청', { optional: true }),
    dupReason: textOf(b.dupReason, '추가 요청 사유', 2, 100, { optional: true }),
  });
  if (data.sameYn === 'Y') return ok(res, data, `${data.slipDispNo} 요청과 같은 건으로 확인했습니다.`);
  return ok(res, data, `${data.slipDispNo} 요청을 등록했습니다.`);
});

/** PUT /dlv/reject — 확인 카드 무시 */
router.put('/dlv/reject', async (req, res) => {
  const { roomId, parseLogId } = req.body || {};
  return ok(res, await service.rejectCard({ auth: req.auth, roomId: roomIdOf(roomId), parseLogId: idOf(parseLogId, PARSE_LOG_ID_RE, '확인 카드') }));
});

/** GET /dlv/detail?roomId=&dlvReqId= — 요청 상세 (취소 전 확인, D-34) */
router.get('/dlv/detail', async (req, res) => {
  noStore(res);
  return ok(res, await service.getDlvDetail({ auth: req.auth, roomId: roomIdOf(req.query.roomId), dlvReqId: idOf(req.query.dlvReqId, DLV_REQ_ID_RE, '배송 요청') }));
});

/** GET /dlv/cancel-search — 취소·반품 대상 조회 (날짜 없으면 당일, 취소는 오늘 이후·반품은 오늘~3개월 전, D-34 보완) */
router.get('/dlv/cancel-search', async (req, res) => {
  const q = req.query;
  const slipRaw = typeof q.slipNo === 'string' ? q.slipNo.replace(/\D/g, '') : '';
  if (slipRaw.length > 4) throw bad('전표번호는 4자리입니다.');
  if (q.dlvStsCd && !DLV_STS.includes(q.dlvStsCd)) throw bad('상태가 올바르지 않습니다.');
  const modeCd = q.modeCd || 'CANCEL';
  if (!['CANCEL', 'RETURN'].includes(modeCd)) throw bad('조회 구분이 올바르지 않습니다.');
  const page = Math.max(1, Number.parseInt(q.page, 10) || 1);
  const size = [10, 20, 50].includes(Number(q.size)) ? Number(q.size) : 20;
  noStore(res);
  const data = await service.searchCancel({
    auth: req.auth,
    roomId: roomIdOf(q.roomId),
    modeCd,
    fromDt: dateOf(q.fromDt, '시작일'),
    toDt: dateOf(q.toDt, '종료일'),
    partnerId: idOf(q.partnerId, PARTNER_ID_RE, '거래처', { optional: true }),
    slipNo: slipRaw ? slipRaw.padStart(4, '0') : null,
    dlvStsCd: q.dlvStsCd || null,
    page,
    size,
  });
  return ok(res, data);
});

/** PUT /dlv/cancel — 요청 취소 */
router.put('/dlv/cancel', async (req, res) => {
  const b = req.body || {};
  if (!Number.isInteger(b.versionNo) || b.versionNo < 1) throw bad('버전이 올바르지 않습니다.');
  const data = await service.cancelDlv({
    auth: req.auth,
    roomId: roomIdOf(b.roomId),
    dlvReqId: idOf(b.dlvReqId, DLV_REQ_ID_RE, '배송 요청'),
    versionNo: b.versionNo,
    cancelReason: textOf(b.cancelReason, '취소 사유', 10, 500),
    recoverMemo: textOf(b.recoverMemo, '회수 메모', 2, 200, { optional: true }),
    parseLogId: idOf(b.parseLogId, PARSE_LOG_ID_RE, '확인 카드', { optional: true }),
  });
  return ok(res, data, `${data.slipDispNo} 요청을 취소했습니다.`);
});

/** 요약어(키워드) — 목록·추가·사용 중지 */
router.get('/dlv/keywords', async (req, res) => {
  noStore(res);
  return ok(res, await service.getKeywords({ auth: req.auth, roomId: roomIdOf(req.query.roomId) }));
});
router.post('/dlv/keywords', async (req, res) => {
  const { roomId, keywordTypeCd, keyword, mapValue } = req.body || {};
  const data = await service.addKeyword({ auth: req.auth, roomId: roomIdOf(roomId), keywordTypeCd, keyword, mapValue });
  return ok(res, data, '요약어를 추가했습니다.');
});
router.put('/dlv/keywords/delete', async (req, res) => {
  const { roomId, keywordId } = req.body || {};
  const data = await service.deleteKeyword({ auth: req.auth, roomId: roomIdOf(roomId), keywordId: idOf(keywordId, KEYWORD_ID_RE, '요약어') });
  return ok(res, data, '요약어를 지웠습니다.');
});

/** 거래처 별칭 — 목록·추가·삭제 */
router.get('/dlv/aliases', async (req, res) => {
  noStore(res);
  return ok(res, await service.getAliases({ auth: req.auth, roomId: roomIdOf(req.query.roomId) }));
});
router.post('/dlv/aliases', async (req, res) => {
  const { roomId, partnerId, aliasNm } = req.body || {};
  const data = await service.addAlias({ auth: req.auth, roomId: roomIdOf(roomId), partnerId: idOf(partnerId, PARTNER_ID_RE, '거래처'), aliasNm });
  return ok(res, data, '별칭을 추가했습니다.');
});
router.put('/dlv/aliases/delete', async (req, res) => {
  const { roomId, aliasId } = req.body || {};
  const data = await service.deleteAlias({ auth: req.auth, roomId: roomIdOf(roomId), aliasId: idOf(aliasId, ALIAS_ID_RE, '별칭') });
  return ok(res, data, '별칭을 지웠습니다.');
});
