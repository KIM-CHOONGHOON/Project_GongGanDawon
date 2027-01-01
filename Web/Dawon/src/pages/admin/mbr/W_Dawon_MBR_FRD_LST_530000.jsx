// W_Dawon_MBR_FRD_LST_530000 — 친구 요청·신고 현황 (WEB 관리자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_MBR_FRD_LST_530000 (친구 요청·신고 현황).md · 2027-01-01 작성 (D-68)
// 누가 누구와 친구인지는 받지 않습니다. 화면이 보일 때 60초마다 다시 읽습니다.
import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../../../components/common/Button.jsx';
import Card from '../../../components/common/Card.jsx';
import { DayChart, KpiCards, lastDays, PeriodFields } from '../../../components/common/DayChart.jsx';
import Pagination from '../../../components/common/Pagination.jsx';
import ReasonModal from '../../../components/common/ReasonModal.jsx';
import useFetch from '../../../components/common/useFetch.js';
import ui from '../../../components/common/AdminPage.module.css';
import { pgmPath } from '../../../router/paths.js';
import { getReports, getStats, processReport } from '../../../api/W_Dawon_MBR_FRD_LST_530000.api.js';

const OPT = { everyMs: 60 * 1000, failText: '친구 현황을 불러오지 못했습니다.' };
const STS = { RECEIVED: ui.badgeWarn, REVIEWED: ui.badgeOk };
const pct = (n, total) => (total ? `${Math.round((n / total) * 100)}%` : '-');

export default function W_Dawon_MBR_FRD_LST_530000() {
  const navigate = useNavigate();
  const [draft, setDraft] = useState(() => lastDays(30));
  const [period, setPeriod] = useState(draft);
  const [cond, setCond] = useState({ reportStsCd: 'RECEIVED', reportReasonCd: '', page: 1, size: 20 });
  const [job, setJob] = useState(null); // { report, stsCd }
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [modalError, setModalError] = useState('');
  const { data: stats, error } = useFetch(useCallback((signal) => getStats(period, { signal }), [period]), OPT);
  const { data, error: listError, reload } = useFetch(useCallback((signal) => getReports(cond, { signal }), [cond]), OPT);
  const set = (v) => setCond((c) => ({ ...c, ...v, page: 1 }));
  // 회원번호는 주소가 아니라 화면 내부 상태로 넘김
  const toLimit = (userId, userNm, friendReqLimitDt) => navigate(pgmPath('W_Dawon_MBR_FRD_REG_530100'), { state: { userId, userNm, friendReqLimitDt } });
  const ask = (report, stsCd) => { setModalError(''); setNotice(''); setJob({ report, stsCd }); };

  async function run(reasonCn) {
    setBusy(true);
    setModalError('');
    try {
      await processReport({ reportId: job.report.reportId, reportStsCd: job.stsCd, reasonCn });
      setNotice('신고를 처리하고 신고한 회원에게 결과를 알렸습니다.');
      setJob(null);
      await reload();
    } catch (e) {
      setModalError(e.message || '처리하지 못했습니다.');
    } finally {
      setBusy(false);
    }
  }

  const k = stats?.kpi;
  const done = job?.stsCd === 'REVIEWED';
  return (
    <div className={ui.page}>
      {notice && <p className={ui.success} role="status">{notice}</p>}
      {(error || listError) && <p className={ui.error} role="alert">{error || listError}</p>}
      <Card>
        <div className={ui.bar}>
          <h2 className={`${ui.h2} ${ui.barText}`}>회원 신고 {data?.waitCnt > 0 && <span className={`${ui.badge} ${ui.badgeAlert}`}>처리할 신고 {data.waitCnt}</span>}</h2>
          <select className={ui.select} aria-label="처리 상태" value={cond.reportStsCd} onChange={(e) => set({ reportStsCd: e.target.value })}><option value="">모든 상태</option>{(data?.statuses ?? []).map((t) => <option key={t.dtlCd} value={t.dtlCd}>{t.dtlNm}</option>)}</select>
          <select className={ui.select} aria-label="신고 사유" value={cond.reportReasonCd} onChange={(e) => set({ reportReasonCd: e.target.value })}><option value="">모든 사유</option>{(data?.reasons ?? []).map((r) => <option key={r.dtlCd} value={r.dtlCd}>{r.dtlNm}</option>)}</select>
        </div>
        <div className={ui.tableWrap}>
          <table className={ui.table}>
            <thead><tr><th>신고한 때</th><th>신고한 회원</th><th>신고당한 회원</th><th>사유·내용</th><th>상태</th><th>처리</th></tr></thead>
            <tbody>
              {(data?.list ?? []).map((r) => (
                <tr key={r.reportId}>
                  <td className={ui.nowrap}>{r.regDt.slice(0, 16)}</td><td>{r.reporterNm}</td>
                  <td>{r.targetNm}<br /><span className={ui.muted}>받은 신고 {r.targetReportCnt}건{r.targetLimitDt ? ' · 요청 제한 중' : ''}</span></td>
                  <td>{r.reportReasonNm}{r.reportCn && <><br /><span className={ui.muted}>{r.reportCn}</span></>}</td>
                  <td><span className={`${ui.badge} ${STS[r.reportStsCd] ?? ''}`}>{r.reportStsNm}</span>{r.procDt && <><br /><span className={ui.caption}>{r.procUserNm} · {r.procDt.slice(0, 16)}<br />{r.procCn}</span></>}</td>
                  <td>
                    {r.procAbleYn === 'Y' && <div className={ui.bar} style={{ flexWrap: 'nowrap' }}><Button size="sm" onClick={() => ask(r, 'REVIEWED')}>처리 완료</Button><Button size="sm" variant="secondary" onClick={() => ask(r, 'DISMISSED')}>기각</Button></div>}
                    {r.procAbleYn === 'N' && r.reportStsCd === 'RECEIVED' && <span className={ui.muted}>본인 관련 — 다른 관리자가 처리</span>}
                    {r.procAbleYn === 'Y' && <button type="button" className={`${ui.rowButton} ${ui.nowrap}`} style={{ minHeight: 32 }} onClick={() => toLimit(r.targetUserId, r.targetNm, r.targetLimitDt)}>친구 요청 제한으로</button>}
                  </td>
                </tr>
              ))}
              {data && !data.list.length && <tr><td colSpan={6} className={ui.empty}>{cond.reportStsCd === 'RECEIVED' ? '처리할 신고가 없습니다' : '조건에 맞는 신고가 없습니다'}</td></tr>}
            </tbody>
          </table>
        </div>
        <Pagination page={cond.page} size={cond.size} totalCnt={data?.totalCnt ?? 0} onChange={(p) => setCond((c) => ({ ...c, ...p }))} />
        <p className={ui.info}>처리 결과는 신고한 회원에게만 알립니다. 신고당한 회원에게는 신고 사실을 알리지 않습니다. 대화 내용은 볼 수 없습니다.</p>
      </Card>
      <Card as="form" className={ui.search} onSubmit={(e) => { e.preventDefault(); setPeriod(draft); }}>
        <PeriodFields value={draft} onChange={setDraft} />
        <div className={ui.searchButtons}><Button type="submit" size="sm">통계 조회</Button></div>
      </Card>
      {stats && (
        <>
          <KpiCards items={[{ label: '친구 요청', value: k.requestCnt, tone: 'text' }, { label: '수락', value: k.acceptCnt, tone: 'success' }, { label: '거절', value: k.rejectCnt, tone: 'warn' }, { label: '차단', value: k.blockCnt, tone: 'alert' }]} />
          <DayChart title="일자별 친구 요청" days={stats.days} series={[['requestCnt', '친구 요청', 'primary']]} />
          <Card>
            <h2 className={ui.h2}>요청을 많이 보낸 회원 (최근 7일)</h2>
            <div className={ui.tableWrap}>
              <table className={ui.table}>
                <thead><tr><th>이름</th><th className={ui.num}>보낸 요청</th><th className={ui.num}>거절당함</th><th className={ui.num}>차단당함</th><th>제한</th><th>관리</th></tr></thead>
                <tbody>{stats.topRequesters.map((t) => <tr key={t.userId}><td>{t.userNm}</td><td className={ui.num}>{t.reqCnt7d}</td><td className={ui.num}>{t.rejectCnt} ({pct(t.rejectCnt, t.reqCnt7d)})</td><td className={ui.num}>{t.blockCnt} ({pct(t.blockCnt, t.reqCnt7d)})</td><td className={ui.nowrap}>{t.friendReqLimitDt ? `${t.friendReqLimitDt.slice(0, 16)}까지` : '-'}</td><td className={ui.nowrap}><button type="button" className={ui.rowButton} onClick={() => toLimit(t.userId, t.userNm, t.friendReqLimitDt)}>요청 제한</button></td></tr>)}{!stats.topRequesters.length && <tr><td colSpan={6} className={ui.empty}>최근 7일에 보낸 친구 요청이 없습니다</td></tr>}</tbody>
              </table>
            </div>
            <p className={ui.info}>두 회원의 관계는 마지막 상태만 남으므로, 취소하고 다시 보낸 요청은 한 번으로 셉니다. 초대로 자동 연결된 친구는 뺍니다. 누가 누구와 친구인지는 관리자도 볼 수 없습니다.</p>
          </Card>
        </>
      )}
      <ReasonModal open={Boolean(job)} title={done ? '신고 처리 완료' : '신고 기각'} confirmLabel={done ? '처리 완료' : '기각'} loading={busy} error={modalError} onConfirm={run} onClose={() => setJob(null)} placeholder="어떻게 확인하고 처리했는지 적어 주세요. 관리자만 봅니다"
        description={<p>{job?.report.targetNm}님에 대한 신고를 {done ? '처리 완료로 바꿉니다. 필요한 조치(친구 요청 제한, 회원 상태 변경 등)는 따로 해야 합니다.' : '문제없음으로 기각합니다.'} 처리한 뒤에는 되돌릴 수 없고, 신고한 회원에게는 결과만 알립니다.</p>} />
    </div>
  );
}
