// Service_W_Dawon_DLV_GRP_MNG_040000 — 배송 묶음 조정·기사 배정 (WEB 일반 사용자, 2026-12-26, D-41)
// 거래별 MD: docs/Web/Dawon/W_Dawon_DLV_GRP_MNG_040000 (배송 묶음 조정·기사 배정).md §3
// 자기 Query 파일만 호출합니다. 변경은 업체 행부터 잠근 한 트랜잭션이고, 하나라도 어긋나면 전부 되돌립니다. 소켓 발신은 커밋 뒤.
// - 묶음 상태: 편성 중(DRAFT) → 배차 확정(DISPATCHED) → 안의 요청이 모두 끝나면 마감(CLOSED). 요청이 모두 빠지면 다시 편성 중
// - 요청을 배차된 묶음에 넣으면 그 기사에게 바로 배정되고, 빼거나 편성 중 묶음으로 옮기면 배차가 풀립니다(수거 전만)
// - 자동 묶음은 묶음에 없는 요청을 최종으로 받는 곳(도착 거래처) 기준으로 나눕니다: 거래처에 정해 둔 권역 → 좌표로 가장 가까운 권역 → 권역 밖은 서로 가까운 곳끼리(D-48)
// - 배차·추가·해제가 저장되면 맡은 직원에게 푸시(못 받으면 문자)로 알립니다(D-49)
import { query, withTransactionRetry } from '../../../../../common/db.js';
import { nextId } from '../../../../../common/idGenerator.js';
import { AppError, CODE } from '../../../../../common/response.js';
import { emitToRoom, emitToUser } from '../../../../../socket/socketServer.js';
import { distanceM } from '../../../../../common/geo/geocoder.js';
import { notifyDelivery } from '../../../../../common/dlv/dlvNotifier.js';
import * as Q from '../../../../../queries/web/user/dawon/dlv/Query_W_Dawon_DLV_GRP_MNG_040000.js';

const MOVABLE = new Set(['REQUESTED', 'ACCEPTED', 'ASSIGNED']);
const NO_ZONE_NM = '권역 미지정'; // 권역도 좌표도 없는 거래처
const OUT_ZONE_NM = '권역 밖'; // 좌표는 있지만 가까운 권역이 없는 거래처

const todayKst = () => new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10);
const slipDispNo = (dlvDt, slipNo) => `${String(dlvDt).slice(5, 7)}${String(dlvDt).slice(8, 10)}-${slipNo}`;
const conflict = (msg, detailCd) => new AppError(CODE.CONFLICT, msg, { detailCd });
const changed = () => conflict('다른 관리자가 먼저 바꿨습니다. 새로 불러온 내용을 확인해 주세요.', 'VERSION');

const geoOf = (x) => (x.lat != null && x.lng != null ? { lat: Number(x.lat), lng: Number(x.lng) } : null);
const bagSum = (rows) => rows.reduce((n, r) => n + r.totalBagQty, 0);

/** 요청마다 배송지 권역 정하기 — 정해 둔 권역(SET) → 반경 안에서 가장 가까운 권역(NEAR) → 없음 */
function withZone(rows, zones, groupRadiusM) {
  const centers = zones.map((z) => ({ ...z, geo: geoOf(z) })).filter((z) => z.geo);
  return rows.map((r) => {
    const geo = geoOf(r);
    if (r.zoneId || !geo) return { ...r, geo, zoneByCd: r.zoneId ? 'SET' : null };
    const near = centers.map((z) => ({ z, m: distanceM(geo, z.geo) })).filter((x) => x.m <= (x.z.radiusM ?? groupRadiusM)).sort((a, b) => a.m - b.m)[0]?.z;
    return near ? { ...r, geo, zoneId: near.zoneId, zoneNm: near.zoneNm, zoneSortOrd: near.sortOrd, zoneByCd: 'NEAR' } : { ...r, geo, zoneByCd: null };
  });
}

/** 가까운 곳부터 이어지게 줄 세우기 — 시작점에서 가장 가까운 곳, 그다음 가까운 곳… 좌표가 없는 곳은 뒤로 */
function nearestOrder(list, start) {
  const rest = list.filter((c) => c.geo);
  const out = [];
  let at = start ?? rest[0]?.geo;
  while (rest.length) {
    let best = 0;
    for (let i = 1; i < rest.length; i += 1) if (distanceM(at, rest[i].geo) < distanceM(at, rest[best].geo)) best = i;
    const [c] = rest.splice(best, 1);
    out.push(c);
    at = c.geo;
  }
  return [...out, ...list.filter((c) => !c.geo)];
}

/** GET /companies — 내가 사장·관리자인 업체 */
export async function getCompanies({ auth }) {
  return { list: await query(Q.Query_W_Dawon_DLV_GRP_MNG_040000_000023, [auth.userId]) };
}

/** 3.1 GET / — 묶음 보드. 요청은 한 목록으로 주고 화면이 dlvGroupId 로 나눕니다(null = 미배정) */
export async function getBoard({ company, dlvDt }) {
  const day = dlvDt ?? todayKst();
  const [groups, raw, driverRows, [conf], zones, notis] = await Promise.all([
    query(Q.Query_W_Dawon_DLV_GRP_MNG_040000_000001, [company.companyId, day]),
    query(Q.Query_W_Dawon_DLV_GRP_MNG_040000_000002, [company.companyId, day]),
    query(Q.Query_W_Dawon_DLV_GRP_MNG_040000_000004, [day, company.companyId]),
    query(Q.Query_W_Dawon_DLV_GRP_MNG_040000_000024, [company.companyId]),
    query(Q.Query_W_Dawon_DLV_GRP_MNG_040000_000025, [company.companyId]),
    query(Q.Query_W_Dawon_DLV_GRP_MNG_040000_000026, [company.companyId, day]),
  ]);
  const rows = withZone(raw, zones, conf.groupRadiusM);
  const drivers = driverRows.map(({ zoneIdsTxt, ...d }) => ({ ...d, assignedCnt: Number(d.assignedCnt), zoneIds: String(zoneIdsTxt ?? '').split(',').filter(Boolean) }));
  // 추천 직원 — 이 권역을 맡은 직원 가운데 오늘 배정이 가장 적은 사람 (D-46)
  const recommendOf = (zoneId) => (zoneId ? drivers.filter((d) => d.zoneIds.includes(zoneId)).sort((a, b) => a.assignedCnt - b.assignedCnt)[0]?.userId ?? null : null);
  return {
    dlvDt: day,
    today: todayKst(),
    groupMaxBag: conf.groupMaxBag,
    groups: groups.map((g) => ({ ...g, recommendDriverUserId: recommendOf(g.zoneId), noti: g.driverUserId ? notis.find((n) => n.dlvGroupId === g.dlvGroupId) ?? null : null })),
    zones: zones.map(({ zoneId, zoneNm }) => ({ zoneId, zoneNm })),
    requests: rows.map(({ itemsTxt, productsTxt, slipNo, zoneSortOrd, lat, lng, geo, ...r }) => ({
      ...r,
      geoYn: geo ? 'Y' : 'N',
      slipDispNo: slipDispNo(r.dlvDt, slipNo),
      items: String(itemsTxt ?? '').split(',').filter(Boolean).map((s) => ({ bagSizeCd: s.split(':')[0], qty: Number(s.split(':')[1]) })),
      products: String(productsTxt ?? '').split(',').filter(Boolean),
      // 추천 묶음 — 같은 권역의 묶음 (배차된 묶음 먼저: 지금 넣으면 바로 그 기사에게 갑니다)
      recommendGroupId: r.dlvGroupId || !r.zoneId ? null
        : (groups.find((g) => g.zoneId === r.zoneId && g.groupStsCd === 'DISPATCHED') ?? groups.find((g) => g.zoneId === r.zoneId))?.dlvGroupId ?? null,
    })),
    drivers,
  };
}

async function lockGroup(tx, companyId, dlvGroupId, versionNo) {
  const [g] = await tx.query(Q.Query_W_Dawon_DLV_GRP_MNG_040000_000008, [dlvGroupId, companyId]);
  if (!g) throw conflict('묶음이 없어졌습니다. 새로 불러온 내용을 확인해 주세요.', 'GROUP_GONE');
  if (versionNo !== undefined && g.versionNo !== versionNo) throw changed();
  return g;
}
async function lockDriver(tx, companyId, driverUserId) {
  const [d] = await tx.query(Q.Query_W_Dawon_DLV_GRP_MNG_040000_000022, [companyId, driverUserId]);
  if (!d) throw conflict('활동 중인 기사가 아닙니다. 다른 기사를 골라 주세요.', 'DRIVER_INACTIVE');
  return d;
}

/** 요청 하나의 묶음·기사 변경 + 이력. 기사를 주면 배차(ASSIGNED), 없으면 배차 해제 */
async function placeRequest(tx, { me, companyId, r, groupId, driverUserId, memo }) {
  const stsCd = driverUserId ? 'ASSIGNED' : r.dlvStsCd === 'ASSIGNED' ? 'ACCEPTED' : r.dlvStsCd;
  await tx.query(Q.Query_W_Dawon_DLV_GRP_MNG_040000_000012, [groupId, stsCd, driverUserId, driverUserId, stsCd, me, r.dlvReqId, companyId]);
  if (stsCd !== r.dlvStsCd || driverUserId !== r.driverUserId) {
    const logId = await nextId(tx, 'TB_DLV_STATUS_LOG');
    await tx.query(Q.Query_W_Dawon_DLV_GRP_MNG_040000_000016, [logId, companyId, r.dlvReqId, r.dlvStsCd, stsCd, groupId, driverUserId ?? r.driverUserId, memo, me, me]);
  }
}

/** 안의 요청을 보고 묶음 상태를 맞춤 — 비면 편성 중, 모두 끝났으면 마감, 아니면 배차. 버전도 올립니다 */
async function settleGroup(tx, { me, companyId, group }) {
  let { groupStsCd: sts, driverUserId } = group;
  if (sts !== 'DRAFT') {
    const live = await tx.query(Q.Query_W_Dawon_DLV_GRP_MNG_040000_000021, [group.dlvGroupId, companyId]);
    if (!live.length) { sts = 'DRAFT'; driverUserId = null; } else sts = live.every((r) => r.dlvStsCd === 'DELIVERED') ? 'CLOSED' : 'DISPATCHED';
  }
  await tx.query(Q.Query_W_Dawon_DLV_GRP_MNG_040000_000013, [sts, driverUserId, 'N', sts, me, group.dlvGroupId, companyId]);
}

/** 기사 알림 — 기사마다 하나 */
async function notify(tx, { me, companyId, userId, title, rows, refId }) {
  if (userId === me) return null;
  const slips = rows.map((r) => slipDispNo(r.dlvDt, r.slipNo));
  const noticeId = await nextId(tx, 'TB_NOTICE_MSG');
  const cn = `전표: ${slips.slice(0, 20).join(', ')}${slips.length > 20 ? ` 외 ${slips.length - 20}건` : ''}`;
  await tx.query(Q.Query_W_Dawon_DLV_GRP_MNG_040000_000018, [noticeId, userId, title, cn, refId, me, me]);
  return { userId, noticeId, noticeTitle: title, companyId, dlvGroupId: refId, body: cn, by: me };
}
function afterCommit({ notices, rows }) {
  for (const n of notices.filter(Boolean)) {
    emitToUser(n.userId, 'notice:new', { noticeId: n.noticeId, noticeTitle: n.noticeTitle });
    notifyDelivery({ companyId: n.companyId, userId: n.userId, dlvGroupId: n.dlvGroupId, title: n.noticeTitle, body: n.body, by: n.by }); // 기다리지 않음
  }
  // 대화방에서 올린 요청은 그 방의 배송 탭도 새로 고치게 합니다
  for (const r of rows) if (r.roomId) emitToRoom(r.roomId, 'dlv:changed', { roomId: r.roomId, reasonCd: 'ASSIGNED', dlvReqId: r.dlvReqId, slipDispNo: slipDispNo(r.dlvDt, r.slipNo) });
}

async function insertGroup(tx, { me, companyId, dlvDt, groupNm, zoneId, sortOrd }) {
  const id = await nextId(tx, 'TB_DLV_GROUP');
  await tx.query(Q.Query_W_Dawon_DLV_GRP_MNG_040000_000007, [id, companyId, dlvDt, groupNm, zoneId, sortOrd, me, me]);
  return id;
}

/**
 * 3.2 POST /auto — 자동 묶음: 묶음에 없는 요청을 최종 배송지 권역별 편성 중 묶음에 넣습니다. 권역 안에서는 가까운 곳부터 이어서 담습니다.
 * 같은 배송지 요청은 나누지 않고, 봉투 상한을 넘으면 "권역 2"처럼 새 묶음을 만듭니다. 직접 옮긴 요청과 배차된 묶음은 건드리지 않습니다.
 */
export async function autoGroup({ auth, company, dlvDt }) {
  const me = auth.userId;
  const { companyId } = company;
  return withTransactionRetry(async (tx) => {
    const [{ groupMaxBag, groupRadiusM }] = await tx.query(Q.Query_W_Dawon_DLV_GRP_MNG_040000_000005, [companyId]);
    const groups = (await tx.query(Q.Query_W_Dawon_DLV_GRP_MNG_040000_000001, [companyId, dlvDt])).map((g) => ({ ...g, bag: 0, partners: new Set(), geos: [], touched: false }));
    const zones = await tx.query(Q.Query_W_Dawon_DLV_GRP_MNG_040000_000025, [companyId]);
    const all = withZone(await tx.query(Q.Query_W_Dawon_DLV_GRP_MNG_040000_000002, [companyId, dlvDt]), zones, groupRadiusM);
    for (const r of all) {
      const g = groups.find((x) => x.dlvGroupId === r.dlvGroupId);
      if (g) { g.bag += r.totalBagQty; g.partners.add(r.basePartnerId); if (r.geo) g.geos.push(r.geo); }
    }

    const chunks = new Map(); // 배송지(최종으로 받는 곳)마다 한 덩어리
    for (const r of all) {
      if (r.dlvGroupId || !['REQUESTED', 'ACCEPTED'].includes(r.dlvStsCd)) continue;
      const c = chunks.get(r.basePartnerId) ?? { partnerId: r.basePartnerId, zoneId: r.zoneId, zoneNm: r.zoneNm, geo: r.geo, ord: r.zoneId ? r.zoneSortOrd : Infinity, bag: 0, rows: [] };
      c.bag += r.totalBagQty;
      c.rows.push(r);
      chunks.set(r.basePartnerId, c);
    }

    let createdCnt = 0;
    let assignedReqCnt = 0;
    const names = new Set(groups.map((g) => g.groupNm));
    // 권역 순서대로, 권역 안에서는 중심에서 가까운 곳부터 이어지게. 권역이 없는 곳은 맨 뒤
    const byZone = new Map();
    for (const c of [...chunks.values()].sort((a, b) => (a.ord === b.ord ? 0 : a.ord - b.ord))) byZone.set(c.zoneId, [...(byZone.get(c.zoneId) ?? []), c]);
    const ordered = [...byZone].flatMap(([zoneId, list]) => nearestOrder(list, geoOf(zones.find((z) => z.zoneId === zoneId) ?? {})));
    for (const c of ordered) {
      const base = c.zoneNm ?? (c.geo ? OUT_ZONE_NM : NO_ZONE_NM);
      const open = groups.filter((g) => g.groupStsCd === 'DRAFT' && (c.zoneId ? g.zoneId === c.zoneId
        : !g.zoneId && g.groupNm.startsWith(base) && (!c.geo || !g.geos.length || g.geos.every((x) => distanceM(x, c.geo) <= groupRadiusM * 2))));
      const fits = open.filter((g) => !g.bag || g.bag + c.bag <= groupMaxBag);
      let g = fits.find((x) => x.partners.has(c.partnerId)) ?? fits[0];
      if (!g) {
        let groupNm = base;
        for (let n = 2; names.has(groupNm); n += 1) groupNm = `${base} ${n}`;
        const id = await insertGroup(tx, { me, companyId, dlvDt, groupNm, zoneId: c.zoneId, sortOrd: groups.length + 1 });
        g = { dlvGroupId: id, groupNm, zoneId: c.zoneId, groupStsCd: 'DRAFT', driverUserId: null, bag: 0, partners: new Set(), geos: [], touched: false };
        groups.push(g);
        names.add(groupNm);
        createdCnt += 1;
      } else g.touched = true;
      g.bag += c.bag;
      g.partners.add(c.partnerId);
      if (c.geo) g.geos.push(c.geo);
      for (const row of c.rows) {
        const [r] = await tx.query(Q.Query_W_Dawon_DLV_GRP_MNG_040000_000011, [row.dlvReqId, companyId]);
        if (!r || r.versionNo !== row.versionNo) throw changed();
        await placeRequest(tx, { me, companyId, r, groupId: g.dlvGroupId, driverUserId: null, memo: null });
        assignedReqCnt += 1;
      }
    }
    for (const g of groups.filter((x) => x.touched)) await settleGroup(tx, { me, companyId, group: g });
    return { createdCnt, assignedReqCnt };
  });
}

/** 3.3 POST /group — 새 묶음 */
export async function createGroup({ auth, company, dlvDt, groupNm, zoneId }) {
  return withTransactionRetry(async (tx) => {
    await tx.query(Q.Query_W_Dawon_DLV_GRP_MNG_040000_000005, [company.companyId]);
    if (zoneId) {
      const [z] = await tx.query(Q.Query_W_Dawon_DLV_GRP_MNG_040000_000006, [zoneId, company.companyId]);
      if (!z) throw new AppError(CODE.BAD_REQUEST, '사용 중인 권역을 골라 주세요.');
    }
    const groups = await tx.query(Q.Query_W_Dawon_DLV_GRP_MNG_040000_000001, [company.companyId, dlvDt]);
    if (groups.some((g) => g.groupNm === groupNm)) throw conflict('같은 이름의 묶음이 있습니다.', 'DUP_NAME');
    const dlvGroupId = await insertGroup(tx, { me: auth.userId, companyId: company.companyId, dlvDt, groupNm, zoneId, sortOrd: groups.length + 1 });
    return { dlvGroupId, versionNo: 1 };
  });
}

/** 3.4 PUT /group — 묶음 이름 변경 */
export async function renameGroup({ auth, company, dlvGroupId, versionNo, groupNm }) {
  await withTransactionRetry(async (tx) => {
    await tx.query(Q.Query_W_Dawon_DLV_GRP_MNG_040000_000005, [company.companyId]);
    const g = await lockGroup(tx, company.companyId, dlvGroupId, versionNo);
    const groups = await tx.query(Q.Query_W_Dawon_DLV_GRP_MNG_040000_000001, [company.companyId, g.dlvDt]);
    if (groups.some((x) => x.dlvGroupId !== dlvGroupId && x.groupNm === groupNm)) throw conflict('같은 이름의 묶음이 있습니다.', 'DUP_NAME');
    await tx.query(Q.Query_W_Dawon_DLV_GRP_MNG_040000_000009, [groupNm, auth.userId, dlvGroupId, company.companyId]);
  });
  return { dlvGroupId };
}

/** 3.5 PUT /group/delete — 빈 묶음 삭제 */
export async function deleteGroup({ auth, company, dlvGroupId, versionNo }) {
  await withTransactionRetry(async (tx) => {
    await tx.query(Q.Query_W_Dawon_DLV_GRP_MNG_040000_000005, [company.companyId]);
    await lockGroup(tx, company.companyId, dlvGroupId, versionNo);
    const live = await tx.query(Q.Query_W_Dawon_DLV_GRP_MNG_040000_000021, [dlvGroupId, company.companyId]);
    if (live.length) throw conflict('요청이 남아 있는 묶음은 지울 수 없습니다. 먼저 다른 곳으로 옮겨 주세요.', 'NOT_EMPTY');
    await tx.query(Q.Query_W_Dawon_DLV_GRP_MNG_040000_000010, [auth.userId, dlvGroupId, company.companyId]);
  });
  return { dlvGroupId };
}

/** 3.6 PUT /move — 요청 이동. toGroupId 가 없으면 미배정으로(배차 해제 포함) */
export async function moveRequests({ auth, company, items, toGroupId, toGroupVersionNo, applyZoneYn }) {
  const me = auth.userId;
  const { companyId } = company;
  const saved = await withTransactionRetry(async (tx) => {
    await tx.query(Q.Query_W_Dawon_DLV_GRP_MNG_040000_000005, [companyId]);
    const to = toGroupId ? await lockGroup(tx, companyId, toGroupId, toGroupVersionNo) : null;
    const driverUserId = to && to.groupStsCd !== 'DRAFT' ? to.driverUserId : null;
    if (driverUserId) await lockDriver(tx, companyId, driverUserId);

    const rows = [];
    for (const { dlvReqId, versionNo } of [...items].sort((a, b) => a.dlvReqId.localeCompare(b.dlvReqId))) {
      const [r] = await tx.query(Q.Query_W_Dawon_DLV_GRP_MNG_040000_000011, [dlvReqId, companyId]);
      if (!r) throw new AppError(CODE.NOT_FOUND, '배송 요청을 찾을 수 없습니다.');
      if (r.versionNo !== versionNo) throw changed();
      if (!MOVABLE.has(r.dlvStsCd)) throw conflict(`${slipDispNo(r.dlvDt, r.slipNo)}은(는) 이미 수거했거나 취소되어 옮길 수 없습니다.`, 'NOT_MOVABLE');
      if (to && r.dlvDt !== to.dlvDt) throw new AppError(CODE.BAD_REQUEST, '배송일자가 다른 묶음으로는 옮길 수 없습니다.');
      if ((r.dlvGroupId ?? null) !== (toGroupId ?? null)) rows.push(r);
    }
    if (!rows.length) return { rows, notices: [] };

    for (const r of rows) {
      const memo = driverUserId ? `묶음 배차: ${to.groupNm}` : r.driverUserId ? '배차 해제' : null;
      await placeRequest(tx, { me, companyId, r, groupId: toGroupId ?? null, driverUserId, memo });
    }
    if (applyZoneYn === 'Y' && to?.zoneId) {
      for (const partnerId of new Set(rows.map((r) => r.basePartnerId))) await tx.query(Q.Query_W_Dawon_DLV_GRP_MNG_040000_000017, [to.zoneId, me, partnerId, companyId]);
    }
    for (const id of [...new Set(rows.map((r) => r.dlvGroupId).filter(Boolean))].sort()) await settleGroup(tx, { me, companyId, group: await lockGroup(tx, companyId, id) });
    if (to) await settleGroup(tx, { me, companyId, group: to });

    const notices = [];
    if (driverUserId) notices.push(await notify(tx, { me, companyId, userId: driverUserId, title: `${to.groupNm} 배송 ${rows.length}건 추가 · 봉투 ${bagSum(rows)}개`, rows, refId: toGroupId }));
    for (const id of new Set(rows.map((r) => r.driverUserId).filter((d) => d && d !== driverUserId))) {
      const out = rows.filter((r) => r.driverUserId === id);
      notices.push(await notify(tx, { me, companyId, userId: id, title: `배송 ${out.length}건 배차 해제`, rows: out, refId: null }));
    }
    return { rows, notices };
  });
  afterCommit(saved);
  return { movedCnt: saved.rows.length };
}

/** 3.7 PUT /dispatch — 배차 확정. 배차된 묶음은 수거 전이면 기사를 바꿀 수 있습니다 */
export async function dispatch({ auth, company, dlvGroupId, versionNo, driverUserId }) {
  const me = auth.userId;
  const { companyId } = company;
  const saved = await withTransactionRetry(async (tx) => {
    await tx.query(Q.Query_W_Dawon_DLV_GRP_MNG_040000_000005, [companyId]);
    const g = await lockGroup(tx, companyId, dlvGroupId, versionNo);
    const driver = await lockDriver(tx, companyId, driverUserId);
    if (g.driverUserId === driverUserId) throw new AppError(CODE.BAD_REQUEST, '이미 이 기사에게 배차된 묶음입니다.', { detailCd: 'SAME_DRIVER' });
    const rows = await tx.query(Q.Query_W_Dawon_DLV_GRP_MNG_040000_000021, [dlvGroupId, companyId]);
    if (!rows.length) throw new AppError(CODE.BAD_REQUEST, '요청이 없는 묶음은 배차할 수 없습니다.', { detailCd: 'EMPTY_GROUP' });
    if (rows.some((r) => !MOVABLE.has(r.dlvStsCd))) throw conflict('이미 수거를 시작한 묶음은 기사를 바꿀 수 없습니다. 남은 요청을 다른 묶음으로 옮겨 주세요.', 'PICKED_UP');
    for (const r of rows) await placeRequest(tx, { me, companyId, r, groupId: dlvGroupId, driverUserId, memo: `묶음 배차: ${g.groupNm}` });
    await tx.query(Q.Query_W_Dawon_DLV_GRP_MNG_040000_000013, ['DISPATCHED', driverUserId, 'Y', 'DISPATCHED', me, dlvGroupId, companyId]);
    const notices = [await notify(tx, { me, companyId, userId: driverUserId, title: `${g.groupNm} 배송 ${rows.length}건 · 봉투 ${bagSum(rows)}개`, rows, refId: dlvGroupId })];
    if (g.driverUserId) notices.push(await notify(tx, { me, companyId, userId: g.driverUserId, title: `${g.groupNm} 배송 ${rows.length}건 배차 해제`, rows, refId: null }));
    return { rows, notices, driverUserNm: driver.userNm };
  });
  afterCommit(saved);
  return { assignedCnt: saved.rows.length, driverUserNm: saved.driverUserNm };
}

/** 3.8 POST /noti — 맡은 직원에게 배송 정보 다시 보내기 (푸시, 못 받으면 문자) — D-49 */
export async function resendNoti({ auth, company, dlvGroupId }) {
  const [g] = await query(Q.Query_W_Dawon_DLV_GRP_MNG_040000_000027, [dlvGroupId, company.companyId]);
  if (!g?.driverUserId || g.groupStsCd !== 'DISPATCHED' || !Number(g.reqCnt)) throw conflict('배차되어 진행 중인 묶음만 다시 알릴 수 있습니다.', 'NOT_DISPATCHED');
  const noti = await notifyDelivery({
    companyId: company.companyId, userId: g.driverUserId, dlvGroupId, by: auth.userId,
    title: `${g.groupNm} 배송 ${g.reqCnt}건 · 봉투 ${g.bagQty}개`, body: '맡은 배송을 확인해 주세요.',
  });
  if (!noti) throw new AppError(CODE.SERVER_ERROR, '알림을 보내지 못했습니다. 잠시 뒤 다시 시도해 주세요.');
  return { noti };
}
