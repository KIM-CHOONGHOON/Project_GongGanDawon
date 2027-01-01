// Service_W_Dawon_AUT_SGN_REG_510000 — 가입·인증 현황 (WEB 관리자, 조회만)
// 거래별 MD: docs/Web/Dawon/W_Dawon_AUT_SGN_REG_510000 (가입·인증 현황).md §3 · 2027-01-01 작성 (D-66)
import { query } from '../../../../../common/db.js';
import { codeNamer, codesOf } from '../../../../../common/code.js';
import { assertStaff, daysBetween, limitOf } from '../../../../../common/adminInput.js';
import { maskEncrypted } from '../../../../../common/crypto.js';
import * as Q from '../../../../../queries/web/admin/dawon/aut/Query_W_Dawon_AUT_SGN_REG_510000.js';

const sum = (rows, k) => rows.reduce((n, r) => n + Number(r[k] ?? 0), 0);

/** 3.1 가입·인증 통계 */
export async function getStats({ auth, fromDt, toDt }) {
  await assertStaff(auth);
  const p = [fromDt, toDt];
  const [joins, sms, ips, agrees, purposes, agreeTypes] = await Promise.all([
    query(Q.Query_W_Dawon_AUT_SGN_REG_510000_000001, p), query(Q.Query_W_Dawon_AUT_SGN_REG_510000_000002, p),
    query(Q.Query_W_Dawon_AUT_SGN_REG_510000_000003, p), query(Q.Query_W_Dawon_AUT_SGN_REG_510000_000004, p), codesOf('SMS_PURPOSE'), codesOf('AGREE_TYPE'),
  ]);
  const joinCnt = sum(joins, 'joinCnt');
  return {
    kpi: { joinCnt, sendCnt: sum(sms, 'sendCnt'), verifyCnt: sum(sms, 'verifyCnt'), failCnt: sum(sms, 'failCnt') + sum(sms, 'expireCnt') },
    daily: daysBetween(fromDt, toDt).map((dt) => {
      const day = sms.filter((r) => r.dt === dt);
      return { dt, joinCnt: Number(joins.find((r) => r.dt === dt)?.joinCnt ?? 0), smsCnt: sum(day, 'sendCnt'), verifyCnt: sum(day, 'verifyCnt') };
    }),
    byPurpose: purposes.map((c) => {
      const mine = sms.filter((r) => r.smsPurposeCd === c.dtlCd);
      return { smsPurposeCd: c.dtlCd, smsPurposeNm: c.dtlNm, sendCnt: sum(mine, 'sendCnt'), verifyCnt: sum(mine, 'verifyCnt'), failCnt: sum(mine, 'failCnt'), expireCnt: sum(mine, 'expireCnt') };
    }),
    topIps: ips.map((r) => ({ ipMasked: maskEncrypted(r.ipEnc, 'IP') || '알 수 없음', sendCnt: Number(r.sendCnt), verifyCnt: Number(r.verifyCnt), lastDt: r.lastDt })),
    agreeRates: agreeTypes.map((c) => {
      const agreeCnt = Number(agrees.find((r) => r.agreeTypeCd === c.dtlCd)?.agreeCnt ?? 0);
      return { agreeTypeCd: c.dtlCd, agreeTypeNm: c.dtlNm, agreeCnt, agreeRate: joinCnt ? Math.round((agreeCnt / joinCnt) * 1000) / 10 : null };
    }),
  };
}

/** 3.2 번호 해제 이력 */
export async function getReleases({ auth, fromDt, toDt, ...paging }) {
  await assertStaff(auth);
  const [rows, [cnt], stsNm] = await Promise.all([
    query(Q.Query_W_Dawon_AUT_SGN_REG_510000_000005, [fromDt, toDt, ...limitOf(paging)]), query(Q.Query_W_Dawon_AUT_SGN_REG_510000_000006, [fromDt, toDt]), codeNamer('USER_STS'),
  ]);
  return { ...paging, totalCnt: Number(cnt.totalCnt), list: rows.map(({ emailEnc, ...r }) => ({ ...r, emailMasked: maskEncrypted(emailEnc, 'EMAIL'), userStsNm: stsNm(r.userStsCd) })) };
}
