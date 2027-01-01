// Service_W_Dawon_HOM_STF_DSH_530000 — 앱 링크 문자 발송 현황 (WEB 관리자, 조회만)
// 거래별 MD: docs/Web/Dawon/W_Dawon_HOM_STF_DSH_530000 (앱 링크 문자 발송 현황).md §3 · 2027-01-01 작성 (D-65)
import { query } from '../../../../../common/db.js';
import { env } from '../../../../../common/env.js';
import { CODE } from '../../../../../common/response.js';
import { msgError } from '../../../../../common/message.js';
import { codeNamer, codesOf } from '../../../../../common/code.js';
import * as Q from '../../../../../queries/web/admin/dawon/hom/Query_W_Dawon_HOM_STF_DSH_530000.js';

async function assertStaff(auth) {
  if (auth?.userTypeCd !== 'STAFF') throw await msgError(CODE.FORBIDDEN, 'COM_E_0006');
}
const FAIL_NM = { LIMIT_MOBILE: '같은 번호로 하루 3회를 넘음', LIMIT_IP: '같은 곳에서 너무 많이 요청함', BOT: '자동 요청으로 판단', PROVIDER: '문자 업체 발송 실패', DISABLED: '발송 중지' };
const failNm = (cd) => (cd ? FAIL_NM[cd] ?? cd : null);
const cond = ({ fromDt, toDt, platformId, channelCd }) => [fromDt, toDt, platformId, platformId, channelCd, channelCd];

/** 3.1 발송 현황 집계 — 빈 날짜는 0 으로 채움 */
export async function getStats({ auth, ...c }) {
  await assertStaff(auth);
  const p = cond(c);
  const [rows, reasons, sources, platforms, sendStss, channels, stsNm] = await Promise.all([
    query(Q.Query_W_Dawon_HOM_STF_DSH_530000_000001, p), query(Q.Query_W_Dawon_HOM_STF_DSH_530000_000002, p), query(Q.Query_W_Dawon_HOM_STF_DSH_530000_000003, p), query(Q.Query_W_Dawon_HOM_STF_DSH_530000_000006),
    codesOf('HOM_SMS_STS'), codesOf('CHANNEL'), codeNamer('HOM_SMS_STS'),
  ]);
  const days = [];
  for (let d = new Date(`${c.fromDt}T00:00:00Z`), dt; (dt = d.toISOString().slice(0, 10)) <= c.toDt; d.setUTCDate(d.getUTCDate() + 1)) {
    const r = rows.find((x) => x.dt === dt);
    days.push({ dt, sentCnt: Number(r?.sentCnt ?? 0), failedCnt: Number(r?.failedCnt ?? 0), blockedCnt: Number(r?.blockedCnt ?? 0) });
  }
  const sum = (k) => days.reduce((n, d) => n + d[k], 0);
  return {
    smsEnabledYn: env.homSmsEnabled ? 'Y' : 'N', platforms, sendStss, channels, days,
    kpi: { sentCnt: sum('sentCnt'), failedCnt: sum('failedCnt'), blockedCnt: sum('blockedCnt') },
    reasons: reasons.map((r) => ({ sendStsNm: stsNm(r.sendStsCd), failCd: r.failCd, failNm: failNm(r.failCd) ?? '사유 없음', cnt: Number(r.cnt) })),
    sources: sources.map((s) => ({ ...s, reqCnt: Number(s.reqCnt), blockedCnt: Number(s.blockedCnt) })),
  };
}

/** 3.2 발송 목록 */
export async function getLogs({ auth, sendStsCd, page, size, ...c }) {
  await assertStaff(auth);
  const p = [...cond(c), sendStsCd, sendStsCd];
  const [rows, [cnt], stsNm, channelNm] = await Promise.all([
    query(Q.Query_W_Dawon_HOM_STF_DSH_530000_000004, [...p, String(size), String((page - 1) * size)]), query(Q.Query_W_Dawon_HOM_STF_DSH_530000_000005, p), codeNamer('HOM_SMS_STS'), codeNamer('CHANNEL'),
  ]);
  return { page, size, totalCnt: Number(cnt.totalCnt), list: rows.map((r) => ({ ...r, sendStsNm: stsNm(r.sendStsCd), channelNm: channelNm(r.channelCd), failNm: failNm(r.failCd) })) };
}
