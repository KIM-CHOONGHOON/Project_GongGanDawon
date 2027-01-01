// Service_W_Dawon_DLV_REQ_REG_030100 — 배송·반품 요청 등록 (WEB 일반 사용자, 2026-12-26, D-39)
// 거래별 MD: docs/Web/Dawon/W_Dawon_DLV_REQ_REG_030100 (배송·반품 요청 등록).md §3
// 자기 Query 파일만 호출합니다. 자동 등록은 하지 않고 사용자가 확정한 값만 등록합니다(D-06).
// - 등록할 수 있는 사람: 업체의 활동 사장·관리자(대신 등록), 거래처의 수락·활동 소속, 같은 사업자등록번호로 직원 확인을 마친 판매점·구매점 회원
// - 배송일자는 오늘만, 시간은 받지 않습니다(D-34). 같은 날·같은 구간이 있으면 같은 건 확인 또는 추가 요청을 고르게 합니다
// - 대화방이 아니므로 출발·도착 회원은 등록한 사람의 거래처 쪽만 저장하고, 모르는 쪽은 비워 둡니다
// - 등록하면 출발·도착 거래처의 거래처 방에 배송 카드 메시지를 남기고, 소켓 발신은 커밋 뒤에 합니다
import { query, withTransaction, withTransactionRetry } from '../../../../../common/db.js';
import { nextId } from '../../../../../common/idGenerator.js';
import { AppError, CODE } from '../../../../../common/response.js';
import { PARSER_VER, buildDictionary, normalizeName, parsePromise, typeBySide } from '../../../../../common/dlv/promiseParser.js';
import { emitToRoom, emitToUser } from '../../../../../socket/socketServer.js';
import * as Q from '../../../../../queries/web/user/dawon/dlv/Query_W_Dawon_DLV_REQ_REG_030100.js';

const BAG_NM = { L: '대', M: '중', S: '소' };
const PRODUCT_NM = { CLOTHES: '의류', WOMEN: '여성의류', MEN: '남성의류', KIDS: '아동복', SHOES: '신발', BAG: '가방', ACC: '잡화', ETC: '기타' };
const SIDE_NM = { RETAIL: '소매점', WHOLESALE: '도매점', COMPANY: '배송업체' };
const MEMO_MAX = 200;
const RETURN_MONTHS = 3; // 배송 완료 뒤 반품할 수 있는 기간 (D-34)
const INQUIRY_MONTHS = 3; // 조회할 수 있는 기간 (D-45)
const TYPE_NM = { DELIVERY: '배송', PURCHASE: '매입', RETURN: '반품' };
function monthsAgo(n) {
  const d = new Date(`${todayKst()}T00:00:00Z`);
  d.setUTCMonth(d.getUTCMonth() - n);
  return d.toISOString().slice(0, 10);
}

const nowKst = () => new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 19).replace('T', ' ');
const todayKst = () => nowKst().slice(0, 10);
const slipDispNo = (dlvDt, slipNo) => `${String(dlvDt).slice(5, 7)}${String(dlvDt).slice(8, 10)}-${slipNo}`;
const itemsOf = (txt) => String(txt ?? '').split(',').filter(Boolean).map((s) => {
  const [bagSizeCd, qty] = s.split(':');
  return { bagSizeCd, qty: Number(qty) };
});
const itemsLabel = (items) => items.map((i) => `${BAG_NM[i.bagSizeCd] ?? i.bagSizeCd}${i.qty}`).join(' ');
const parseJson = (v) => (typeof v === 'string' ? JSON.parse(v) : v);
const isLate = (company) => (company.cutoffTm && nowKst().slice(11, 16) >= String(company.cutoffTm).slice(0, 5) ? 'Y' : 'N');
const bad = (msg, detailCd) => new AppError(CODE.BAD_REQUEST, msg, { detailCd });

/**
 * 업체 문맥 — 운영 중인 업체이고, 내가 사장·관리자이거나 이 업체에 내 거래처가 있어야 합니다.
 * 등록 트랜잭션은 lock=true 로 업체 행부터 잠급니다(같은 업체의 등록을 한 줄로 세움).
 */
async function companyContext(run, auth, companyId, { lock = false } = {}) {
  const [company] = await run(lock ? Q.Query_W_Dawon_DLV_REQ_REG_030100_000019 : Q.Query_W_Dawon_DLV_REQ_REG_030100_000002, [companyId]);
  const [manager] = await run(Q.Query_W_Dawon_DLV_REQ_REG_030100_000020, [auth.userId, companyId, companyId]);
  const mine = await run(Q.Query_W_Dawon_DLV_REQ_REG_030100_000001, [auth.userId, companyId, companyId, auth.userId, companyId, companyId]);
  // 없는 업체와 권한 없는 업체를 구분해 알려 주지 않습니다
  if (!company || (!manager && !mine.length)) {
    throw new AppError(CODE.FORBIDDEN, '이 배송업체에 배송을 요청할 수 없습니다.', { detailCd: 'NOT_DLV_MEMBER' });
  }
  if (company.companyStsCd !== 'ACTIVE') {
    throw new AppError(CODE.FORBIDDEN, '운영 중인 배송업체가 아닙니다.', { detailCd: 'COMPANY_NOT_ACTIVE' });
  }
  return {
    company,
    managerYn: manager ? 'Y' : 'N',
    myPartners: mine.map((p) => ({ partnerId: p.partnerId, partnerNm: p.partnerNm, partnerTypeCd: p.partnerTypeCd })),
  };
}
const isMine = (ctx, partnerId) => ctx.myPartners.some((p) => p.partnerId === partnerId);

/** 요청한 쪽 — 내 거래처가 소매점이면 RETAIL, 도매점이면 WHOLESALE, 아니면(업체 관리자) COMPANY */
function sideOf(ctx, retailId, wholesaleId) {
  if (isMine(ctx, retailId)) return 'RETAIL';
  if (isMine(ctx, wholesaleId)) return 'WHOLESALE';
  return 'COMPANY';
}

/** 요청한 쪽에 맞는 유형 (D-45) — 구매점이 올린 배송은 매입, 판매점이 올린 매입은 배송. 업체 관리자는 고른 그대로 */
function typeFor(ctx, dlvTypeCd, retailId, wholesaleId) {
  if (ctx.managerYn === 'Y') return dlvTypeCd;
  return typeBySide(dlvTypeCd, { retailMine: isMine(ctx, retailId), wholesaleMine: isMine(ctx, wholesaleId) });
}
const mineList = (ctx) => (ctx.managerYn === 'Y' ? null : ctx.myPartners.map((p) => p.partnerId).join(','));
const toRow = ({ itemsTxt, slipNo, ...r }) => ({ ...r, slipDispNo: slipDispNo(r.dlvDt, slipNo), items: itemsOf(itemsTxt) });

/** 조회 (D-45) — 그날 등록한 내 거래처의 배송·매입·반품. 업체 사장·관리자는 업체 전체 */
async function inquire(ctx, companyId, { inquiryDt, dlvTypeCd }) {
  const base = { inquiryDt, dlvTypeCd: dlvTypeCd ?? null, list: [], sums: [] };
  if (inquiryDt > todayKst() || inquiryDt < monthsAgo(INQUIRY_MONTHS)) return { ...base, rangeErrorYn: 'Y' };
  const mine = mineList(ctx);
  const list = (await query(Q.Query_W_Dawon_DLV_REQ_REG_030100_000032, [companyId, inquiryDt, inquiryDt, dlvTypeCd ?? null, dlvTypeCd ?? null, mine, mine, mine])).map(toRow);
  const sums = Object.keys(TYPE_NM).map((cd) => {
    const rows = list.filter((r) => r.dlvTypeCd === cd && r.dlvStsCd !== 'CANCELED');
    return { dlvTypeCd: cd, reqCnt: rows.length, bagQty: rows.reduce((n, r) => n + r.items.reduce((m, i) => m + i.qty, 0), 0) };
  });
  return { ...base, list, sums };
}

/** 3.8 GET /inquiry — 날짜로 조회 */
export async function getInquiry({ auth, companyId, inquiryDt, dlvTypeCd }) {
  const ctx = await companyContext(query, auth, companyId);
  const d = await inquire(ctx, companyId, { inquiryDt: inquiryDt ?? todayKst(), dlvTypeCd });
  if (d.rangeErrorYn) throw bad(`조회는 오늘부터 ${INQUIRY_MONTHS}개월 전까지 할 수 있습니다.`, 'RANGE');
  return d;
}

/** 3.9 GET /waiting — 판매점이 확인할 오늘 매입 요청 (사장·관리자는 업체 전체) */
export async function getWaiting({ auth, companyId }) {
  const ctx = await companyContext(query, auth, companyId);
  const mine = mineList(ctx);
  return { list: (await query(Q.Query_W_Dawon_DLV_REQ_REG_030100_000031, [companyId, todayKst(), mine, mine])).map(toRow) };
}

async function loadPartners(run, companyId) {
  const map = new Map();
  for (const r of await run(Q.Query_W_Dawon_DLV_REQ_REG_030100_000003, [companyId])) {
    if (!map.has(r.partnerId)) map.set(r.partnerId, { partnerId: r.partnerId, partnerNm: r.partnerNm, partnerTypeCd: r.partnerTypeCd, aliases: [] });
    if (r.aliasNm) map.get(r.partnerId).aliases.push(r.aliasNm);
  }
  return [...map.values()];
}

async function findDuplicates(run, companyId, dlvDt, fromId, toId, dlvTypeCd) {
  const rows = await run(Q.Query_W_Dawon_DLV_REQ_REG_030100_000021, [companyId, dlvDt, fromId, toId, dlvTypeCd]);
  return rows.map(({ itemsTxt, ...r }) => ({ ...r, slipDispNo: slipDispNo(r.dlvDt, r.slipNo), items: itemsOf(itemsTxt), reqSideNm: SIDE_NM[r.reqSideCd] ?? null }));
}

/** 3.5 GET /companies — 내가 요청할 수 있는 업체 (사장·관리자 + 내 거래처가 있는 업체) */
export async function getCompanies({ auth }) {
  const [managed, mine] = await Promise.all([
    query(Q.Query_W_Dawon_DLV_REQ_REG_030100_000020, [auth.userId, null, null]),
    query(Q.Query_W_Dawon_DLV_REQ_REG_030100_000001, [auth.userId, null, null, auth.userId, null, null]),
  ]);
  const map = new Map(managed.map((c) => [c.companyId, { ...c, managerYn: 'Y' }]));
  for (const p of mine) {
    if (!map.has(p.companyId)) map.set(p.companyId, { companyId: p.companyId, companyNm: p.companyNm, companyStsCd: p.companyStsCd, managerYn: 'N' });
  }
  return { list: [...map.values()].sort((a, b) => a.companyNm.localeCompare(b.companyNm, 'ko')) };
}

/** 3.1 GET /init — 업체 설정·내 거래처·고를 수 있는 거래처(이름·유형만) */
export async function getInit({ auth, companyId }) {
  const ctx = await companyContext(query, auth, companyId);
  const partners = await loadPartners(query, companyId);
  return {
    company: { companyId, companyNm: ctx.company.companyNm, cutoffTm: ctx.company.cutoffTm ? String(ctx.company.cutoffTm).slice(0, 5) : null },
    managerYn: ctx.managerYn,
    myPartners: ctx.myPartners,
    partners: partners.map(({ aliases, ...p }) => p),
    today: todayKst(),
    lateYn: isLate(ctx.company),
  };
}

/** 3.6 GET /recent — 내가 최근 등록한 5건 */
export async function getRecent({ auth, companyId }) {
  await companyContext(query, auth, companyId);
  const rows = await query(Q.Query_W_Dawon_DLV_REQ_REG_030100_000024, [auth.userId, companyId]);
  return {
    list: rows.map(({ itemsTxt, productsTxt, ...r }) => ({
      ...r, slipDispNo: slipDispNo(r.dlvDt, r.slipNo), items: itemsOf(itemsTxt), products: String(productsTxt ?? '').split(',').filter(Boolean),
    })),
  };
}

/** 3.2 POST /parse — 약속어 규칙 분석 (한 줄 = 카드 1장 = 분석 이력 1행). AI 분석은 쓰지 않습니다 */
export async function parse({ auth, companyId, rawText, senderPartnerId }) {
  const ctx = await companyContext(query, auth, companyId);
  const [partners, keywords] = await Promise.all([
    loadPartners(query, companyId),
    query(Q.Query_W_Dawon_DLV_REQ_REG_030100_000004, [companyId]),
  ]);
  const byId = new Map(partners.map((p) => [p.partnerId, p]));
  let sender = senderPartnerId;
  if (sender && !(ctx.managerYn === 'Y' ? byId.has(sender) : isMine(ctx, sender))) {
    throw new AppError(CODE.FORBIDDEN, '요청 거래처를 다시 골라 주세요.', { detailCd: 'NOT_OWN_PARTNER' });
  }
  if (!sender && ctx.managerYn !== 'Y' && ctx.myPartners.length === 1) sender = ctx.myPartners[0].partnerId;

  const started = Date.now();
  const today = todayKst();
  const parsed = parsePromise(rawText, buildDictionary({ keywords, partners }), { today, nowDt: nowKst(), senderPartnerId: sender });
  const sideCard = (side) => ({
    text: side.text ?? null,
    partnerId: side.partnerId ?? null,
    partnerNm: byId.get(side.partnerId)?.partnerNm ?? null,
    candidates: (side.candidates ?? []).map((id) => byId.get(id)).filter(Boolean).map(({ aliases, ...p }) => p),
  });

  const cards = [];
  for (const r of parsed.requests) {
    if (r.action === 'INQUIRY') {
      cards.push({ actionCd: 'INQUIRY', rawLine: r.rawLine, ...(await inquire(ctx, companyId, r)) });
      continue;
    }
    if (r.action === 'CANCEL') {
      // 취소는 이 화면에서 하지 않고 상세 화면(030200)으로 안내합니다 (분석 이력도 남기지 않음)
      const { dlvDt, slipNo } = r.cancelTarget;
      const [t] = await query(Q.Query_W_Dawon_DLV_REQ_REG_030100_000018, [companyId, dlvDt, slipNo]);
      const own = t && (ctx.managerYn === 'Y' || isMine(ctx, t.fromPartnerId) || isMine(ctx, t.toPartnerId));
      cards.push({
        actionCd: 'CANCEL',
        rawLine: r.rawLine,
        slipDispNo: slipDispNo(dlvDt, slipNo),
        cancelTarget: own ? { dlvReqId: t.dlvReqId, dlvTypeCd: t.dlvTypeCd, dlvStsCd: t.dlvStsCd, fromPartnerNm: t.fromPartnerNm, toPartnerNm: t.toPartnerNm } : null,
      });
      continue;
    }
    const fromPartner = sideCard(r.fromPartner);
    const toPartner = sideCard(r.toPartner);
    const [retail, wholesale] = r.dlvTypeCd === 'RETURN' ? [fromPartner, toPartner] : [toPartner, fromPartner];
    const dlvTypeCd = typeFor(ctx, r.dlvTypeCd, retail?.partnerId, wholesale?.partnerId);
    cards.push({
      actionCd: dlvTypeCd,
      rawLine: r.rawLine,
      dlvTypeCd,
      fromPartner,
      toPartner,
      items: r.items,
      products: r.products,
      memo: r.memo,
      missingFields: r.missingFields.filter((x) => x !== 'hope_dt'),
      warnings: [...(r.warnings ?? []), ...(r.dlvModeCd === 'RESERVED' || r.hopeDt ? ['TIME_IGNORED'] : [])],
      confidence: r.confidence,
      reqSideCd: sideOf(ctx, retail.partnerId, wholesale.partnerId),
      duplicates: fromPartner.partnerId && toPartner.partnerId
        ? await findDuplicates(query, companyId, today, fromPartner.partnerId, toPartner.partnerId, r.dlvTypeCd)
        : [],
    });
  }

  const elapsed = Date.now() - started;
  await withTransactionRetry(async (tx) => {
    const log = async (raw, result, confidence, stsCd) => {
      const id = await nextId(tx, 'TB_DLV_PARSE_LOG');
      await tx.query(Q.Query_W_Dawon_DLV_REQ_REG_030100_000005, [
        id, companyId, sender ?? null, raw.slice(0, 2000), PARSER_VER, result ? JSON.stringify(result) : null, confidence, elapsed, stsCd, auth.userId, auth.userId,
      ]);
      return id;
    };
    if (!parsed.requests.length) await log(rawText, null, null, 'FAILED');
    for (const c of cards) {
      if (['CANCEL', 'INQUIRY'].includes(c.actionCd)) continue;
      const { parseLogId, ...result } = c; // 다시 실행돼도 이전 번호를 결과에 넣지 않습니다
      c.parseLogId = await log(c.rawLine, result, c.confidence, 'PARSED');
    }
  });
  return { detectedYn: parsed.detectedYn, parseMethodCd: 'RULE', cards };
}

/** 확정 값 검사 — 거래처는 잠근 행으로 확인합니다 */
function validate(final, ctx, byId) {
  if (!Object.hasOwn(TYPE_NM, final.dlvTypeCd ?? '')) throw bad('배송·매입·반품 가운데 골라 주세요.', 'TYPE');
  const isReturn = final.dlvTypeCd === 'RETURN';
  if ((final.dlvModeCd && final.dlvModeCd !== 'IMMEDIATE') || final.hopeDt) throw bad('배송은 당일만 요청할 수 있고 시간은 입력하지 않습니다.', 'TODAY_ONLY');
  const from = byId.get(final.fromPartnerId);
  const to = byId.get(final.toPartnerId);
  if (!from) throw bad('출발 거래처를 골라 주세요.', 'FROM_PARTNER');
  if (!to) throw bad('도착 거래처를 골라 주세요.', 'TO_PARTNER');
  const [fromType, toType] = isReturn ? ['RETAIL', 'WHOLESALE'] : ['WHOLESALE', 'RETAIL'];
  if (from.partnerTypeCd !== fromType || to.partnerTypeCd !== toType) {
    throw bad(isReturn ? '반품은 구매점(소매점)에서 판매점(도매점)으로 보냅니다.' : '배송·매입은 판매점(도매점)에서 구매점(소매점)으로 보냅니다.', 'DIRECTION');
  }
  if (ctx.managerYn !== 'Y' && !isMine(ctx, from.partnerId) && !isMine(ctx, to.partnerId)) {
    throw new AppError(CODE.FORBIDDEN, '내 거래처가 출발 또는 도착이어야 합니다.', { detailCd: 'NOT_OWN_PARTNER' });
  }
  const items = [];
  for (const i of Array.isArray(final.items) ? final.items : []) {
    if (!Object.hasOwn(BAG_NM, i?.bagSizeCd) || items.some((x) => x.bagSizeCd === i.bagSizeCd)) throw bad('봉투 크기가 올바르지 않습니다.', 'ITEMS');
    if (!Number.isInteger(i.qty) || i.qty < 1 || i.qty > 999) throw bad('봉투 수량은 1~999 입니다.', 'ITEMS');
    items.push({ bagSizeCd: i.bagSizeCd, qty: i.qty });
  }
  if (!items.length) throw bad('봉투 수량을 입력해 주세요.', 'ITEMS');
  const products = Array.isArray(final.products) && final.products.length ? [...new Set(final.products)] : ['ETC'];
  if (products.length > 5 || products.some((p) => !Object.hasOwn(PRODUCT_NM, p))) throw bad('제품 종류가 올바르지 않습니다.', 'PRODUCTS');
  const memo = typeof final.memo === 'string' ? final.memo.trim() : '';
  if ([...memo].length > MEMO_MAX) throw bad(`메모는 ${MEMO_MAX}자까지 입력할 수 있습니다.`, 'MEMO');
  const [retail, wholesale] = isReturn ? [from, to] : [to, from];
  return { dlvTypeCd: typeFor(ctx, final.dlvTypeCd, retail.partnerId, wholesale.partnerId), retail, wholesale, from, to, items, products, memo: memo || null };
}

async function lockCard(tx, { auth, companyId, parseLogId }) {
  const [log] = await tx.query(Q.Query_W_Dawon_DLV_REQ_REG_030100_000023, [parseLogId, companyId, auth.userId]);
  if (!log) throw new AppError(CODE.NOT_FOUND, '확인 카드를 찾을 수 없습니다.', { detailCd: 'CARD_NOT_FOUND' });
  if (log.parseStsCd !== 'PARSED') throw new AppError(CODE.CONFLICT, '이미 처리된 확인 카드입니다.', { detailCd: 'CARD_DONE' });
  return log;
}
async function closeCard(tx, { auth, companyId, parseLogId, stsCd, finalJson = null }) {
  await tx.query(Q.Query_W_Dawon_DLV_REQ_REG_030100_000006, [stsCd, finalJson ? JSON.stringify(finalJson) : null, auth.userId, parseLogId, companyId]);
}

/** 출발·도착 거래처 방에 배송 카드 메시지 — 방이 없거나 닫힌 거래처는 건너뜁니다 */
async function postToRooms(tx, auth, partners, text) {
  const posted = [];
  for (const roomId of [...new Set(partners.map((p) => p.roomId).filter(Boolean))].sort()) {
    const msgId = await nextId(tx, 'TB_CHAT_MSG');
    await tx.query(Q.Query_W_Dawon_DLV_REQ_REG_030100_000010, [msgId, roomId, auth.userId, text, auth.userId, auth.userId]);
    await tx.query(Q.Query_W_Dawon_DLV_REQ_REG_030100_000011, [msgId, auth.userId, roomId]);
    posted.push({ roomId, msgId });
  }
  return posted;
}

/** 관리자 학습 — 약속어에 쓴 이름을 고른 거래처의 별칭으로. 다른 거래처가 이미 쓰는 이름이면 넣지 않습니다 */
async function learnAliases(tx, { auth, companyId, card, v }) {
  const partners = await loadPartners(tx.query, companyId);
  for (const [side, partner] of [[card?.fromPartner, v.from], [card?.toPartner, v.to]]) {
    const text = side?.text?.trim();
    const norm = normalizeName(text);
    if (!text || !norm || [...text].length > 30) continue;
    if (partners.some((p) => [p.partnerNm, ...p.aliases].some((n) => normalizeName(n) === norm))) continue;
    const aliasId = await nextId(tx, 'TB_DLV_PARTNER_ALIAS');
    await tx.query(Q.Query_W_Dawon_DLV_REQ_REG_030100_000014, [aliasId, companyId, partner.partnerId, text, norm, auth.userId, auth.userId]);
  }
}

/** 반품할 원 배송 확인 — 같은 업체의 배송 완료 건, 3개월 이내, 도착 → 출발 방향 (D-34) */
async function assertReturnOf(tx, companyId, orgDlvReqId, v) {
  const [org] = await tx.query(Q.Query_W_Dawon_DLV_REQ_REG_030100_000027, [orgDlvReqId, companyId]);
  if (!org || org.dlvTypeCd === 'RETURN' || org.dlvStsCd !== 'DELIVERED') throw bad('배송 완료된 배송 요청만 반품할 수 있습니다.', 'ORG_NOT_DELIVERED');
  const limit = new Date(`${todayKst()}T00:00:00Z`);
  limit.setUTCMonth(limit.getUTCMonth() - RETURN_MONTHS);
  if (org.dlvDt < limit.toISOString().slice(0, 10)) throw bad(`${RETURN_MONTHS}개월이 지난 배송은 반품할 수 없습니다.`, 'ORG_TOO_OLD');
  if (v.dlvTypeCd !== 'RETURN' || org.toPartnerId !== v.from.partnerId || org.fromPartnerId !== v.to.partnerId) throw bad('원 배송의 도착지에서 출발지로 반품해 주세요.', 'ORG_MISMATCH');
}

/** 3.3 POST / — 요청 1건 등록 */
export async function register({ auth, companyId, parseLogId, final, orgDlvReqId, learnYn, dupActionCd, dupDlvReqId, dupReason }) {
  const saved = await withTransactionRetry(async (tx) => {
    const ctx = await companyContext(tx.query, auth, companyId, { lock: true });
    const log = parseLogId ? await lockCard(tx, { auth, companyId, parseLogId }) : null;
    const rows = await tx.query(Q.Query_W_Dawon_DLV_REQ_REG_030100_000013, [companyId, final.fromPartnerId ?? '', final.toPartnerId ?? '']);
    const v = validate(final, ctx, new Map(rows.map((p) => [p.partnerId, p])));
    if (orgDlvReqId) await assertReturnOf(tx, companyId, orgDlvReqId, v);
    const { retail, wholesale } = v;
    const reqSideCd = sideOf(ctx, retail.partnerId, wholesale.partnerId);
    const dlvDt = todayKst();
    const lateYn = isLate(ctx.company);

    // 대화방 등록과도 겹치지 않게 전표 범위를 잠근 뒤 중복을 다시 봅니다
    const [{ maxSlipNo }] = await tx.query(Q.Query_W_Dawon_DLV_REQ_REG_030100_000016, [companyId, dlvDt]);
    const dups = await findDuplicates(tx.query, companyId, dlvDt, v.from.partnerId, v.to.partnerId, v.dlvTypeCd);
    const conflict = (msg) => new AppError(CODE.CONFLICT, msg, { detailCd: 'DUPLICATE', data: { duplicates: dups, reqSideCd } });
    if (dups.length && !dupActionCd) throw conflict('오늘 같은 구간 요청이 이미 있습니다. 같은 건인지 추가 요청인지 골라 주세요.');

    if (dupActionCd === 'SAME') {
      const target = dups.find((d) => d.dlvReqId === dupDlvReqId);
      if (!target) throw conflict('고른 요청이 바뀌었습니다. 다시 확인해 주세요.');
      let confirmedYn = 'N';
      // 구매점이 올린 매입을 판매점·업체가 같은 건으로 고르면 판매점 확인을 마친 것으로 봅니다 (D-45)
      if (target.dlvStsCd === 'WAIT_SELLER' && (reqSideCd === 'WHOLESALE' || ctx.managerYn === 'Y')) {
        const stsCd = ctx.company.autoAcceptYn === 'Y' ? 'ACCEPTED' : 'REQUESTED';
        await tx.query(Q.Query_W_Dawon_DLV_REQ_REG_030100_000028, [stsCd, stsCd, auth.userId, target.dlvReqId, companyId]);
        const logId = await nextId(tx, 'TB_DLV_STATUS_LOG');
        await tx.query(Q.Query_W_Dawon_DLV_REQ_REG_030100_000009, [logId, companyId, target.dlvReqId, 'WAIT_SELLER', stsCd, '판매점 확인 (같은 건으로 확인)', auth.userId, auth.userId]);
        target.dlvStsCd = stsCd;
      }
      if (target.reqSideCd !== reqSideCd && !target.confirmSideDt) {
        const r = await tx.query(Q.Query_W_Dawon_DLV_REQ_REG_030100_000022, [auth.userId, target.dlvReqId, companyId]);
        if (r.affectedRows) {
          confirmedYn = 'Y';
          const logId = await nextId(tx, 'TB_DLV_STATUS_LOG');
          await tx.query(Q.Query_W_Dawon_DLV_REQ_REG_030100_000009, [logId, companyId, target.dlvReqId, target.dlvStsCd, target.dlvStsCd, `${SIDE_NM[reqSideCd]} 같은 건 확인`, auth.userId, auth.userId]);
        }
      }
      if (log) await closeCard(tx, { auth, companyId, parseLogId, stsCd: 'CONFIRMED', finalJson: { sameAsDlvReqId: target.dlvReqId, slipNo: target.slipNo, dlvDt } });
      const text = `[같은 건 확인] ${target.slipDispNo} ${v.from.partnerNm} → ${v.to.partnerNm} · ${itemsLabel(target.items)} · ${SIDE_NM[reqSideCd]}에서 같은 요청으로 확인 (새로 등록하지 않음)`;
      const posted = await postToRooms(tx, auth, [v.from, v.to], text);
      return { posted, text, reasonCd: 'CONFIRMED_SAME', result: { sameYn: 'Y', confirmedYn, dlvReqId: target.dlvReqId, slipDispNo: target.slipDispNo, dlvDt, dlvTypeCd: target.dlvTypeCd, dlvStsCd: target.dlvStsCd, lateYn: 'N', reqSideCd } };
    }

    let addMemo = null;
    if (dups.length) {
      if ([...dupReason].length < 2) throw bad('추가 요청 사유를 2자 이상 입력해 주세요.', 'DUP_REASON');
      addMemo = `추가 요청(${dups.map((d) => d.slipDispNo).join(', ')} 있음): ${dupReason.slice(0, 100)}`;
    }
    const nextSlip = Number(maxSlipNo ?? 0) + 1;
    if (nextSlip > 9999) throw new AppError(CODE.CONFLICT, '오늘의 전표번호를 모두 썼습니다.', { detailCd: 'SLIP_FULL' });
    const slipNo = String(nextSlip).padStart(4, '0');
    // 매입은 판매점이 확인해야 배송사가 접수합니다. 업체가 대신 올렸거나 판매점도 내 거래처면 확인을 건너뜁니다 (D-45)
    const waitYn = v.dlvTypeCd === 'PURCHASE' && ctx.managerYn !== 'Y' && !isMine(ctx, wholesale.partnerId) ? 'Y' : 'N';
    const dlvStsCd = waitYn === 'Y' ? 'WAIT_SELLER' : ctx.company.autoAcceptYn === 'Y' ? 'ACCEPTED' : 'REQUESTED';
    const dlvReqId = await nextId(tx, 'TB_DLV_REQ');
    await tx.query(Q.Query_W_Dawon_DLV_REQ_REG_030100_000007, [
      dlvReqId, companyId, slipNo, v.dlvTypeCd, dlvStsCd, v.from.partnerId, v.to.partnerId, retail.partnerId, dlvDt, auth.userId,
      isMine(ctx, v.from.partnerId) ? auth.userId : null, isMine(ctx, v.to.partnerId) ? auth.userId : null,
      parseLogId ?? null, orgDlvReqId ?? null, reqSideCd, v.items.reduce((s, i) => s + i.qty, 0), v.memo, dlvStsCd === 'ACCEPTED' ? 'Y' : 'N', auth.userId, auth.userId,
    ]);
    for (const [n, i] of v.items.entries()) await tx.query(Q.Query_W_Dawon_DLV_REQ_REG_030100_000008, [dlvReqId, n + 1, i.bagSizeCd, i.qty, auth.userId, auth.userId]);
    for (const [n, p] of v.products.entries()) await tx.query(Q.Query_W_Dawon_DLV_REQ_REG_030100_000017, [dlvReqId, p, companyId, n + 1, auth.userId, auth.userId]);
    const logId = await nextId(tx, 'TB_DLV_STATUS_LOG');
    const stsMemo = ['배송 요청 화면 등록', `${SIDE_NM[reqSideCd]} 요청`, lateYn === 'Y' ? '마감 후 요청' : null, v.dlvTypeCd === 'PURCHASE' && waitYn === 'N' ? '판매점 확인 생략' : null, addMemo].filter(Boolean).join(' · ');
    await tx.query(Q.Query_W_Dawon_DLV_REQ_REG_030100_000009, [logId, companyId, dlvReqId, null, dlvStsCd, stsMemo.slice(0, 500), auth.userId, auth.userId]);

    if (log) {
      await closeCard(tx, {
        auth, companyId, parseLogId, stsCd: 'CONFIRMED',
        finalJson: { dlvTypeCd: v.dlvTypeCd, fromPartnerId: v.from.partnerId, toPartnerId: v.to.partnerId, items: v.items, products: v.products, memo: v.memo, dlvReqId, slipNo, dlvDt },
      });
      if (learnYn === 'Y' && ctx.managerYn === 'Y') await learnAliases(tx, { auth, companyId, card: parseJson(log.resultJson), v });
    }

    const disp = slipDispNo(dlvDt, slipNo);
    const text = `[${TYPE_NM[v.dlvTypeCd]} 요청] ${disp} ${v.from.partnerNm} → ${v.to.partnerNm} · ${itemsLabel(v.items)} · ${v.products.map((p) => PRODUCT_NM[p]).join('·')} · ${lateYn === 'Y' ? '당일 · 마감 후 요청' : '당일'} · ${SIDE_NM[reqSideCd]} 요청${addMemo ? ' · 추가 요청' : ''}${waitYn === 'Y' ? ' · 판매점 확인 대기' : ''}`;
    const posted = await postToRooms(tx, auth, [v.from, v.to], text);
    const notices = [];
    if (waitYn === 'Y') {
      for (const { userId } of await tx.query(Q.Query_W_Dawon_DLV_REQ_REG_030100_000029, [wholesale.partnerId, wholesale.partnerId])) {
        if (userId === auth.userId) continue;
        const noticeId = await nextId(tx, 'TB_NOTICE_MSG');
        const noticeTitle = `매입 요청 ${disp} 확인이 필요합니다`;
        await tx.query(Q.Query_W_Dawon_DLV_REQ_REG_030100_000030, [noticeId, userId, noticeTitle, `${v.to.partnerNm} · ${itemsLabel(v.items)}`, dlvReqId, auth.userId, auth.userId]);
        notices.push({ userId, noticeId, noticeTitle });
      }
    }
    return { posted, notices, text, reasonCd: 'REQUESTED', result: { sameYn: 'N', confirmedYn: 'N', dlvReqId, slipDispNo: disp, dlvDt, dlvTypeCd: v.dlvTypeCd, dlvStsCd, lateYn, reqSideCd } };
  });

  // 저장은 끝났으므로 알림 발신이 실패해도 등록 결과는 그대로 돌려줍니다
  try {
    for (const n of saved.notices ?? []) emitToUser(n.userId, 'notice:new', { noticeId: n.noticeId, noticeTitle: n.noticeTitle });
    for (const m of saved.posted) await announce(auth, m, saved);
  } catch (err) {
    console.error('[DLV_REQ_REG_030100] 거래처 방 알림 발신 실패', err?.message);
  }
  return { ...saved.result, roomCnt: saved.posted.length };
}

/** 커밋 뒤: 거래처 방 새 메시지·목록 갱신 */
async function announce(auth, { roomId, msgId }, saved) {
  const [me] = await query(Q.Query_W_Dawon_DLV_REQ_REG_030100_000026, [roomId, auth.userId]);
  const regDt = nowKst();
  emitToRoom(roomId, 'message:new', { msgId, roomId, sendUserId: auth.userId, sendDispNm: me?.dispNm ?? '', msgTypeCd: 'DLV', msgCn: saved.text, regDt });
  emitToRoom(roomId, 'dlv:changed', { roomId, reasonCd: saved.reasonCd, dlvReqId: saved.result.dlvReqId, slipDispNo: saved.result.slipDispNo });
  for (const r of await query(Q.Query_W_Dawon_DLV_REQ_REG_030100_000025, [roomId])) {
    emitToUser(r.userId, 'room:updated', { roomId, lastMsgCn: '[배송]', lastMsgDt: regDt, unreadCnt: Number(r.unreadCnt) });
  }
}

/** 3.4 PUT /parse/reject — 확인 카드 제외 (내가 만든 카드만) */
export async function rejectCard({ auth, companyId, parseLogId }) {
  await withTransaction(async (tx) => {
    await lockCard(tx, { auth, companyId, parseLogId });
    await closeCard(tx, { auth, companyId, parseLogId, stsCd: 'REJECTED' });
  });
  return { parseLogId, parseStsCd: 'REJECTED' };
}
