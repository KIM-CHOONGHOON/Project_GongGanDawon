// 배송 약속어 규칙 분석기 — 공통 인프라 (docs/Design/05_DLV_PARSER.md §2·§3·§6, 결정 D-17·D-33)
// DB 를 쓰지 않는 순수 함수입니다. 화면 BE 가 자기 Query 로 사전(키워드·거래처·별칭)을 읽어 넘기고, 결과를 받아 확인 카드를 만듭니다.
// 문법 v1.2: [번호.] 출발>도착>수량>종류 [@일시] [#메모]   (1 배송 · 2 취소 · 3 반품 · 4 매입 · 5 조회, 구분 기호 > / -)
// 매입(D-45)은 구매점이 판매점에 요청하는 배송 — 물건은 배송과 같이 판매점 → 구매점으로 갑니다. 거래처 순서를 바꿔 써도 유형으로 바로잡습니다.
// 자동 등록하지 않습니다(D-06) — 이 함수는 분석 결과만 돌려줍니다. 원문·결과를 로그에 남기지 않습니다.

export const PARSER_VER = 'rule-1.2';
const MAX_LINES = 10;
const MAX_QTY = 999;

/** 비교용 정규화 — 전각→반각, 소문자, 공백·기호 제거 */
export function normalizeName(s) {
  return String(s ?? '').normalize('NFKC').toLowerCase().replace(/[\s.,·()\[\]{}'"`~!?]/g, '');
}

function escapeRe(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** 요청한 쪽에 맞는 유형 — 구매점(RETAIL)이 올린 배송은 매입, 판매점(WHOLESALE)이 올린 매입은 배송. 양쪽 모두 내 거래처거나 업체가 올리면 그대로 (D-45) */
export function typeBySide(dlvTypeCd, { retailMine, wholesaleMine }) {
  if (dlvTypeCd === 'DELIVERY' && retailMine && !wholesaleMine) return 'PURCHASE';
  if (dlvTypeCd === 'PURCHASE' && wholesaleMine && !retailMine) return 'DELIVERY';
  return dlvTypeCd;
}

/** 편집 거리 (짧은 이름 비교용) */
function editDistance(a, b) {
  const A = [...a];
  const B = [...b];
  const dp = Array.from({ length: A.length + 1 }, (_, i) => [i, ...Array(B.length).fill(0)]);
  for (let j = 1; j <= B.length; j++) dp[0][j] = j;
  for (let i = 1; i <= A.length; i++) {
    for (let j = 1; j <= B.length; j++) {
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (A[i - 1] === B[j - 1] ? 0 : 1));
    }
  }
  return dp[A.length][B.length];
}

/**
 * 사전 만들기 — keywords: [{ keywordTypeCd, keyword, mapValue, companyYn }], partners: [{ partnerId, partnerNm, partnerTypeCd, aliases: [] }]
 * 업체 키워드가 시스템 기본보다 우선합니다.
 */
export function buildDictionary({ keywords = [], partners = [] }) {
  const maps = { SIZE: new Map(), PRODUCT: new Map(), ACTION: new Map(), TIME: new Map() };
  const sorted = [...keywords].sort((a, b) => (a.companyYn === b.companyYn ? 0 : a.companyYn === 'Y' ? 1 : -1));
  for (const k of sorted) {
    const m = maps[k.keywordTypeCd];
    if (m && k.keyword) m.set(String(k.keyword).normalize('NFKC').toLowerCase(), k.mapValue);
  }
  const sizeKeys = [...maps.SIZE.keys()].sort((a, b) => b.length - a.length).map(escapeRe);
  const sizeRe = sizeKeys.length ? new RegExp(`^(?:(?:${sizeKeys.join('|')})\\d{0,3})+$`, 'i') : null;
  const sizePartRe = sizeKeys.length ? new RegExp(`(${sizeKeys.join('|')})(\\d{0,3})`, 'gi') : null;
  const names = partners.map((p) => ({
    ...p,
    keys: [...new Set([normalizeName(p.partnerNm), ...(p.aliases ?? []).map(normalizeName)].filter(Boolean))],
  }));
  return { maps, sizeRe, sizePartRe, partners: names, byId: new Map(names.map((p) => [p.partnerId, p])) };
}

/** 거래처 찾기 — 정확 일치 → 앞부분 일치 → 편집 거리 2 이하 */
export function matchPartner(dict, text) {
  const key = normalizeName(text);
  if (!key) return { text, partnerId: null, candidates: [] };
  const exact = dict.partners.filter((p) => p.keys.includes(key));
  if (exact.length === 1) return { text, partnerId: exact[0].partnerId, candidates: [exact[0].partnerId] };
  if (exact.length > 1) return { text, partnerId: null, candidates: exact.map((p) => p.partnerId) };
  if ([...key].length >= 2) {
    const prefix = dict.partners.filter((p) => p.keys.some((k) => k.startsWith(key) || key.startsWith(k)));
    if (prefix.length) return { text, partnerId: prefix.length === 1 ? prefix[0].partnerId : null, candidates: prefix.map((p) => p.partnerId) };
  }
  if ([...key].length >= 3) {
    const near = dict.partners.filter((p) => p.keys.some((k) => editDistance(k, key) <= 2));
    if (near.length) return { text, partnerId: null, candidates: near.map((p) => p.partnerId) };
  }
  return { text, partnerId: null, candidates: [] };
}

function isSizeToken(dict, tok) {
  return !!dict.sizeRe && dict.sizeRe.test(tok);
}

function addSizes(dict, tok, items) {
  dict.sizePartRe.lastIndex = 0;
  let m;
  while ((m = dict.sizePartRe.exec(tok)) !== null) {
    const size = dict.maps.SIZE.get(m[1].toLowerCase());
    const qty = m[2] ? Number(m[2]) : 1;
    const hit = items.find((i) => i.bagSizeCd === size);
    if (hit) hit.qty += qty;
    else items.push({ bagSizeCd: size, qty });
  }
}

const pad2 = (n) => String(n).padStart(2, '0');
function ymd(d) {
  return `${d.getUTCFullYear()}-${pad2(d.getUTCMonth() + 1)}-${pad2(d.getUTCDate())}`;
}
function addDays(dateStr, n) {
  const d = new Date(`${dateStr}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return ymd(d);
}

/**
 * @일시 해석 — 'YYYY-MM-DD HH:mm:ss' 또는 { immediate:true } 또는 null(해석 실패)
 * 예: 내일10시, 내일 오후 2시 30분, 12/24 14:00, 12월24일 9시, 14:00, 지금
 */
function parseWhen(dict, expr, today) {
  let s = String(expr ?? '').normalize('NFKC').trim().toLowerCase();
  if (!s) return null;
  let day = null;
  for (const [k, v] of dict.maps.TIME) {
    if (s.startsWith(k)) {
      if (v === 'IMMEDIATE') return { immediate: true };
      const n = Number(String(v).replace(/[^0-9-]/g, '')) || 0;
      day = addDays(today, n);
      s = s.slice(k.length).trim();
      break;
    }
  }
  if (!day) {
    const md = s.match(/^(\d{1,2})\s*[/.-]\s*(\d{1,2})|^(\d{1,2})\s*월\s*(\d{1,2})\s*일?/);
    if (md) {
      const mo = Number(md[1] ?? md[3]);
      const da = Number(md[2] ?? md[4]);
      if (mo < 1 || mo > 12 || da < 1 || da > 31) return null;
      let year = Number(today.slice(0, 4));
      if (`${year}-${pad2(mo)}-${pad2(da)}` < today) year += 1; // 지난 날짜면 내년
      day = `${year}-${pad2(mo)}-${pad2(da)}`;
      s = s.slice(md[0].length).trim();
    }
  }
  let pm = false;
  if (/^오후/.test(s)) { pm = true; s = s.replace(/^오후\s*/, ''); }
  else s = s.replace(/^오전\s*/, '');
  const tm = s.match(/^(\d{1,2})\s*(?::\s*(\d{2})|시\s*(?:(\d{1,2})\s*분|반)?)/);
  if (!tm) return day ? `${day} 09:00:00` : null; // 날짜만 있으면 오전 9시
  let h = Number(tm[1]);
  let mi = tm[2] ? Number(tm[2]) : tm[3] ? Number(tm[3]) : /반/.test(tm[0]) ? 30 : 0;
  if (pm && h < 12) h += 12;
  if (h > 23 || mi > 59) return null;
  return `${day ?? today} ${pad2(h)}:${pad2(mi)}:00`;
}

/** 전표번호 해석 — '0015' | '1219-0015' → { dlvDt, slipNo } (날짜 없으면 오늘, 미래 날짜면 작년) */
function parseSlip(text, today) {
  const m = String(text).match(/(?:^|\s|[.)])(?:(\d{2})(\d{2})\s*-\s*)?(\d{1,4})(?:\s|$)/);
  if (!m) return null;
  let dlvDt = today;
  if (m[1]) {
    let year = Number(today.slice(0, 4));
    const d = `${year}-${m[1]}-${m[2]}`;
    if (d > today) year -= 1;
    dlvDt = `${year}-${m[1]}-${m[2]}`;
  }
  return { dlvDt, slipNo: m[3].padStart(4, '0') };
}

/** 조회 날짜·유형 해석 — '', '오늘', '어제', '12/26', '1226', '12월 26일' + 유형 낱말. 모르는 글자가 있으면 null (미래 날짜는 작년) */
function parseInquiry(dict, text, today) {
  let s = text.trim().toLowerCase();
  let dlvTypeCd = null;
  let inquiryDt = today;
  for (const tok of s.split(/\s+/)) {
    const act = dict.maps.ACTION.get(tok);
    if (['DELIVERY', 'PURCHASE', 'RETURN'].includes(act)) { dlvTypeCd = act; s = s.replace(tok, ' ').trim(); }
  }
  if (s === '어제') inquiryDt = addDays(today, -1);
  else if (s && s !== '오늘') {
    const m = s.match(/^(\d{1,2})\s*(?:[/.-]|월)\s*(\d{1,2})\s*일?$/) ?? s.match(/^(\d{2})(\d{2})$/);
    if (!m) return null;
    let day = `${today.slice(0, 4)}-${pad2(Number(m[1]))}-${pad2(Number(m[2]))}`;
    if (day > today) day = `${Number(today.slice(0, 4)) - 1}${day.slice(4)}`;
    const at = Date.parse(`${day}T00:00:00Z`);
    if (Number.isNaN(at) || new Date(at).toISOString().slice(0, 10) !== day) return null;
    inquiryDt = day;
  }
  return { inquiryDt, dlvTypeCd };
}

/**
 * 한 줄 분석 — 배송 문구가 아니면 null
 * ctx: { today:'YYYY-MM-DD', nowDt:'YYYY-MM-DD HH:mm:ss', senderPartnerId }
 */
function parseLine(dict, line, ctx) {
  let s = line.normalize('NFKC').replace(/\s+/g, ' ').trim();
  if (!s) return null;
  let actionNo = null;
  const num = s.match(/^([1-5])\s*[.)](?!\d{2}:)\s*|^([1-5])\s+(?=\S)/);
  // '1 ' 처럼 점 없는 번호는 구분 기호(> /)가 있을 때만 번호로 봄 — '1 시간 뒤' 같은 대화를 잘못 잡지 않게
  if (num && (num[1] || /[>/]/.test(s))) {
    actionNo = Number(num[1] ?? num[2]);
    s = s.slice(num[0].length).trim();
  }
  let memo = null;
  const hashAt = s.indexOf('#');
  if (hashAt >= 0) { memo = s.slice(hashAt + 1).trim().slice(0, 200) || null; s = s.slice(0, hashAt).trim(); }
  let whenExpr = null;
  const atAt = s.indexOf('@');
  if (atAt >= 0) { whenExpr = s.slice(atAt + 1).trim(); s = s.slice(0, atAt).trim(); }

  // 동작 낱말(배송·취소·반품) — 맨 앞 낱말만 동작으로 봄
  const firstWord = s.split(/[\s>/]/)[0]?.toLowerCase();
  let actionKw = firstWord ? dict.maps.ACTION.get(firstWord) : null;
  if (actionKw) s = s.slice(firstWord.length).trim();

  const isCancel = actionNo === 2 || actionKw === 'CANCEL';
  if (isCancel) {
    const slip = parseSlip(` ${s} `, ctx.today);
    if (!slip) return null;
    return { action: 'CANCEL', cancelTarget: slip, missingFields: [] };
  }
  if (actionNo === 5 || actionKw === 'INQUIRY') {
    const inquiry = parseInquiry(dict, s, ctx.today);
    return inquiry ? { action: 'INQUIRY', ...inquiry, missingFields: [] } : null;
  }
  const dlvTypeCd = actionNo === 3 || actionKw === 'RETURN' ? 'RETURN' : actionNo === 4 || actionKw === 'PURCHASE' ? 'PURCHASE' : 'DELIVERY';

  // 칸 나누기: > / 그리고 앞뒤에 글자가 있는 - (전표·날짜는 이미 뺐음)
  const hasSep = /[>/]|\S\s*-\s*\S/.test(s);
  const segments = s.split(/\s*>\s*|\s*\/\s*|\s+-\s+|(?<=[^\d\s])-(?=[^\d\s])/).filter(Boolean);
  const items = [];
  const products = [];
  const partnerTexts = [];
  let sizeSeen = false;
  let productSeen = false;
  for (const seg of segments) {
    const toks = seg.split(/[,\s]+/).filter(Boolean);
    const rest = [];
    for (const tok of toks) {
      const low = tok.toLowerCase();
      if (isSizeToken(dict, low)) { addSizes(dict, low, items); sizeSeen = true; continue; }
      const prod = dict.maps.PRODUCT.get(low);
      if (prod) { if (!products.includes(prod)) products.push(prod); productSeen = true; continue; }
      rest.push(tok);
    }
    if (rest.length) partnerTexts.push(rest.join(' '));
  }

  const matched = partnerTexts.map((t) => matchPartner(dict, t));
  const anyPartner = matched.some((m) => m.candidates.length);
  // 배송 문구 판정 — 번호가 있거나, 구분 기호 + (크기·종류·거래처), 또는 크기 + 거래처
  const evidence = sizeSeen || productSeen || anyPartner;
  const detected = evidence && (actionNo !== null || !!actionKw || hasSep || (sizeSeen && anyPartner));
  if (!detected) return null;

  // 출발·도착 — 두 곳이면 순서대로, 한 곳이면 보낸 사람 거래처와 거래처 유형으로 판단
  const typeOf = (id) => dict.byId.get(id)?.partnerTypeCd;
  const wholesaleSide = dlvTypeCd === 'RETURN' ? 'to' : 'from';
  const [fromType, toType] = dlvTypeCd === 'RETURN' ? ['RETAIL', 'WHOLESALE'] : ['WHOLESALE', 'RETAIL'];
  const warnings = [];
  let from = { text: null, partnerId: null, candidates: [] };
  let to = { text: null, partnerId: null, candidates: [] };
  const sender = ctx.senderPartnerId ? { text: dict.byId.get(ctx.senderPartnerId)?.partnerNm ?? null, partnerId: ctx.senderPartnerId, candidates: [ctx.senderPartnerId] } : null;
  if (matched.length >= 2) {
    [from, to] = matched;
    // 순서를 바꿔 쓴 경우 — 찾은 거래처의 유형이 반대쪽이면 자리를 바꿉니다
    const [ft, tt] = [typeOf(from.partnerId), typeOf(to.partnerId)];
    if ((ft === toType || !ft) && (tt === fromType || !tt) && (ft || tt)) { [from, to] = [to, from]; warnings.push('SWAPPED'); }
  } else if (matched.length === 1) {
    const only = matched[0];
    if (sender) {
      const senderIsWholesale = typeOf(sender.partnerId) === 'WHOLESALE';
      const senderOnWholesaleSide = senderIsWholesale;
      if ((wholesaleSide === 'from') === senderOnWholesaleSide) { from = sender; to = only; } else { from = only; to = sender; }
    } else {
      const t = only.partnerId ? typeOf(only.partnerId) : null;
      if (t === 'WHOLESALE') { if (wholesaleSide === 'from') from = only; else to = only; }
      else if (t === 'RETAIL') { if (wholesaleSide === 'from') to = only; else from = only; }
      else to = only;
    }
  } else if (sender) {
    if (typeOf(sender.partnerId) === 'WHOLESALE') { if (wholesaleSide === 'from') from = sender; else to = sender; }
    else if (wholesaleSide === 'from') to = sender; else from = sender;
  }

  // 일시
  let dlvModeCd = 'IMMEDIATE';
  let hopeDt = null;
  const missingFields = [];
  if (whenExpr) {
    const w = parseWhen(dict, whenExpr, ctx.today);
    if (w && w.immediate) dlvModeCd = 'IMMEDIATE';
    else if (w && w > ctx.nowDt) { dlvModeCd = 'RESERVED'; hopeDt = w; }
    else { dlvModeCd = 'RESERVED'; missingFields.push('hope_dt'); }
  }
  if (!from.partnerId) missingFields.push('from_partner');
  if (!to.partnerId) missingFields.push('to_partner');
  if (!items.length) missingFields.push('items');
  if (items.some((i) => i.qty < 1 || i.qty > MAX_QTY)) missingFields.push('items');

  // 방향 확인 — 배송·매입: 도매→소매, 반품: 소매→도매
  if (from.partnerId && to.partnerId) {
    if (from.partnerId === to.partnerId) warnings.push('SAME_PARTNER');
    const ft = typeOf(from.partnerId);
    const tt = typeOf(to.partnerId);
    if (ft !== fromType || tt !== toType) warnings.push('DIRECTION');
  }
  const ambiguous = [from, to].filter((p) => !p.partnerId && p.candidates.length > 1).length;
  const confidence = Math.max(0, Math.round((1 - 0.2 * new Set(missingFields).size - 0.1 * ambiguous - 0.1 * warnings.filter((w) => w !== 'SWAPPED').length) * 1000) / 1000);
  return {
    action: 'CREATE',
    dlvTypeCd,
    dlvModeCd,
    hopeDt,
    fromPartner: from,
    toPartner: to,
    items,
    products: products.length ? products : ['ETC'],
    memo,
    missingFields: [...new Set(missingFields)],
    warnings,
    confidence,
  };
}

/**
 * 약속어 분석 — 배송 문구가 한 줄도 없으면 { detectedYn:'N', requests:[] }
 * @param {string} text 원문 (최대 10줄 분석)
 * @param {ReturnType<typeof buildDictionary>} dict
 * @param {{ today:string, nowDt:string, senderPartnerId?:string|null }} ctx
 */
export function parsePromise(text, dict, ctx) {
  const lines = String(text ?? '').split(/\r?\n/).slice(0, MAX_LINES);
  const requests = [];
  lines.forEach((line, i) => {
    const r = parseLine(dict, line, ctx);
    if (r) requests.push({ lineNo: i + 1, rawLine: line.trim().slice(0, 200), ...r });
  });
  return { detectedYn: requests.length ? 'Y' : 'N', parserVer: PARSER_VER, requests };
}
