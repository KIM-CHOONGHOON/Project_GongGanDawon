// Service_W_Dawon_DLV_STS_DSH_050000 — 당일 실시간 배송 현황 (WEB 일반 사용자, 2026-12-26, D-44)
// 거래별 MD: docs/Web/Dawon/W_Dawon_DLV_STS_DSH_050000 (당일 실시간 배송 현황).md §3
// 자기 Query 파일만 호출합니다. 조회만 하며, 업체 소켓 채널이 없어 화면이 30초마다 다시 조회합니다.
import { query } from '../../../../../common/db.js';
import * as Q from '../../../../../queries/web/user/dawon/dlv/Query_W_Dawon_DLV_STS_DSH_050000.js';

const nowKst = () => new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 19).replace('T', ' ');
const numbers = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, Number(v)]));

/** 3.2 GET /companies — 내가 사장·관리자인 업체 */
export async function getCompanies({ auth }) {
  return { list: await query(Q.Query_W_Dawon_DLV_STS_DSH_050000_000006, [auth.userId]) };
}

/** 3.1 GET / — 현황. dlvDt 를 비우면 오늘 */
export async function getStatus({ company, dlvDt }) {
  const today = nowKst().slice(0, 10);
  const day = dlvDt ?? today;
  const key = [company.companyId, day];
  const [[cnt], bags, drivers, unassigned, hourly] = await Promise.all([
    query(Q.Query_W_Dawon_DLV_STS_DSH_050000_000001, key),
    query(Q.Query_W_Dawon_DLV_STS_DSH_050000_000002, key),
    query(Q.Query_W_Dawon_DLV_STS_DSH_050000_000003, key),
    query(Q.Query_W_Dawon_DLV_STS_DSH_050000_000004, key),
    query(Q.Query_W_Dawon_DLV_STS_DSH_050000_000005, [...key, ...key]),
  ]);
  const c = numbers(cnt);
  const bagOf = (k) => Object.fromEntries(['L', 'M', 'S'].map((s) => [s, Number(bags.find((b) => b.bagSizeCd === s)?.[k] ?? 0)]));
  return {
    dlvDt: day,
    today,
    refreshedDt: nowKst(),
    requestCnt: { total: c.total, delivery: c.delivery, purchase: c.purchase, return: c.returnCnt, waitSeller: c.waitSeller, canceled: c.canceled, bag: bagOf('requested') },
    unassignedCnt: c.unassigned,
    pickup: { reqCnt: c.pickedUp, bag: bagOf('pickedUp') },
    delivered: { reqCnt: c.delivered, bag: bagOf('delivered') },
    byDriver: drivers.map((d) => ({ driverUserId: d.driverUserId, driverNm: d.driverNm, assigned: Number(d.assigned), pickedUp: Number(d.pickedUp), delivered: Number(d.delivered) })),
    hourly: hourly.map((h) => ({ hour: Number(h.hr), requested: Number(h.requested), delivered: Number(h.delivered) })),
    unassigned: unassigned.map(({ slipNo, ...u }) => ({ ...u, slipDispNo: `${u.dlvDt.slice(5, 7)}${u.dlvDt.slice(8, 10)}-${slipNo}` })),
  };
}
