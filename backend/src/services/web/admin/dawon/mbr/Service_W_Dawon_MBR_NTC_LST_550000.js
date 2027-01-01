// Service_W_Dawon_MBR_NTC_LST_550000 — 알림 발송 현황 (WEB 관리자, 조회만)
// 거래별 MD: docs/Web/Dawon/W_Dawon_MBR_NTC_LST_550000 (알림 발송 현황).md §3 · 2027-01-01 작성 (D-66)
import { query } from '../../../../../common/db.js';
import { codeNamer, codesOf } from '../../../../../common/code.js';
import { assertStaff, daysBetween, limitOf } from '../../../../../common/adminInput.js';
import { maskName } from '../../../../../common/crypto.js';
import * as Q from '../../../../../queries/web/admin/dawon/mbr/Query_W_Dawon_MBR_NTC_LST_550000.js';

/** 제목 맨 앞의 회원 이름('홍길동님이 …')을 가림 — 누가 누구와 친구인지 드러나지 않게 함 */
export const maskTitle = (title) => String(title ?? '').replace(/^(.{1,50}?)님(?=[이과의을께 ])/u, (_, nm) => `${maskName(nm)}님`);

/** 3.1 발송 현황 */
export async function getList({ auth, fromDt, toDt, noticeTypeCd, readYn, ...paging }) {
  await assertStaff(auth);
  const p = [fromDt, toDt, noticeTypeCd, noticeTypeCd, readYn, readYn];
  const [sums, rows, [cnt], types, typeNm] = await Promise.all([
    query(Q.Query_W_Dawon_MBR_NTC_LST_550000_000001, [fromDt, toDt]), query(Q.Query_W_Dawon_MBR_NTC_LST_550000_000002, [...p, ...limitOf(paging)]),
    query(Q.Query_W_Dawon_MBR_NTC_LST_550000_000003, p), codesOf('NOTICE_TYPE'), codeNamer('NOTICE_TYPE'),
  ]);
  const add = (list) => list.reduce((a, r) => ({ sendCnt: a.sendCnt + Number(r.sendCnt), readCnt: a.readCnt + Number(r.readCnt) }), { sendCnt: 0, readCnt: 0 });
  return {
    ...paging, totalCnt: Number(cnt.totalCnt), types, kpi: add(sums),
    days: daysBetween(fromDt, toDt).map((dt) => { const d = add(sums.filter((r) => r.regDt === dt)); return { dt, readCnt: d.readCnt, unreadCnt: d.sendCnt - d.readCnt }; }),
    byType: [...new Set(sums.map((r) => r.noticeTypeCd))].map((cd) => ({ noticeTypeCd: cd, noticeTypeNm: typeNm(cd), ...add(sums.filter((r) => r.noticeTypeCd === cd)) })).sort((a, b) => b.sendCnt - a.sendCnt),
    list: rows.map((r) => ({ ...r, noticeTitle: maskTitle(r.noticeTitle), noticeTypeNm: typeNm(r.noticeTypeCd), rcvUserNm: maskName(r.rcvUserNm) })),
  };
}
