// W_Dawon_HOM_STF_DSH_530000 — 앱 링크 문자 발송 현황 (WEB 관리자, 조회만)
// 거래별 MD: docs/Web/Dawon/W_Dawon_HOM_STF_DSH_530000 (앱 링크 문자 발송 현황).md · 2027-01-01 작성 (D-65)
// 휴대전화 번호는 저장하지 않으므로 어디에도 나오지 않습니다. 화면이 보일 때 60초마다 다시 읽습니다.
import { useCallback, useEffect, useState } from 'react';
import { IconAlertCircle, IconBan, IconCheck } from '@tabler/icons-react';
import Button from '../../../components/common/Button.jsx';
import Card from '../../../components/common/Card.jsx';
import Pagination from '../../../components/common/Pagination.jsx';
import ui from '../../../components/common/AdminPage.module.css';
import { getSmsLogs, getSmsStats } from '../../../api/W_Dawon_HOM_STF_DSH_530000.api.js';
import styles from './W_Dawon_HOM_STF_DSH_530000.module.css';

const day = (offset) => new Date(Date.now() + 9 * 3600 * 1000 + offset * 86400 * 1000).toISOString().slice(0, 10);
const initial = () => ({ fromDt: day(-29), toDt: day(0), platformId: '', channelCd: '', sendStsCd: '' });
const SERIES = [['sentCnt', '발송', 'sent', IconCheck], ['failedCnt', '실패', 'failed', IconAlertCircle], ['blockedCnt', '차단', 'blocked', IconBan]];

function Chart({ days }) {
  const max = Math.max(1, ...days.map((d) => d.sentCnt + d.failedCnt + d.blockedCnt));
  const step = Math.ceil(days.length / 10);
  return (
    <div>
      {days.some((d) => d.sentCnt + d.failedCnt + d.blockedCnt) ? <p className={ui.caption}>막대가 가장 높은 날 {max}건</p> : <p className={ui.caption}>이 기간에는 발송 기록이 없습니다</p>}
      <div className={styles.chart} role="img" aria-label="일자별 발송·실패·차단 건수. 자세한 값은 아래 발송 목록에서 볼 수 있습니다.">
        {days.map((d, i) => (
          <div key={d.dt} className={styles.col} title={`${d.dt} · 발송 ${d.sentCnt} · 실패 ${d.failedCnt} · 차단 ${d.blockedCnt}`}>
            <div className={styles.track}>{[...SERIES].reverse().map(([k, , cls]) => d[k] > 0 && <span key={k} className={styles[cls]} style={{ height: `${(d[k] / max) * 100}%` }} />)}</div>
            <span className={styles.tick}>{i % step === 0 ? d.dt.slice(5) : ''}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function W_Dawon_HOM_STF_DSH_530000() {
  const [draft, setDraft] = useState(initial);
  const [cond, setCond] = useState(draft);
  const [paging, setPaging] = useState({ page: 1, size: 20 });
  const [stats, setStats] = useState(null);
  const [logs, setLogs] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(async (signal) => {
    try {
      const { sendStsCd, ...base } = cond;
      const [s, l] = await Promise.all([getSmsStats(base, { signal }), getSmsLogs({ ...base, sendStsCd, ...paging }, { signal })]);
      setStats(s);
      setLogs(l);
      setError('');
    } catch (e) {
      if (e.name !== 'AbortError') setError(e.message || '현황을 불러오지 못했습니다.');
    }
  }, [cond, paging]);
  useEffect(() => {
    const ac = new AbortController();
    load(ac.signal);
    const timer = setInterval(() => { if (document.visibilityState === 'visible') load(ac.signal); }, 60 * 1000);
    return () => { ac.abort(); clearInterval(timer); };
  }, [load]);

  const search = (next) => { setDraft(next); setCond(next); setPaging((p) => ({ ...p, page: 1 })); };
  const set = (k) => (e) => setDraft({ ...draft, [k]: e.target.value });
  const total = stats ? stats.kpi.sentCnt + stats.kpi.failedCnt + stats.kpi.blockedCnt : 0;

  return (
    <div className={ui.page}>
      <Card as="form" className={ui.search} onSubmit={(e) => { e.preventDefault(); search(draft); }}>
        <label className={ui.field}><span className={ui.fieldLabel}>시작일</span><input className={ui.input} type="date" required value={draft.fromDt} max={draft.toDt} onChange={set('fromDt')} /></label>
        <label className={ui.field}><span className={ui.fieldLabel}>종료일 (최대 90일)</span><input className={ui.input} type="date" required value={draft.toDt} min={draft.fromDt} onChange={set('toDt')} /></label>
        <label className={ui.field}><span className={ui.fieldLabel}>플랫폼</span><select className={ui.select} value={draft.platformId} onChange={set('platformId')}><option value="">전체</option>{(stats?.platforms ?? []).map((p) => <option key={p.platformId} value={p.platformId}>{p.platformNm}</option>)}</select></label>
        <label className={ui.field}><span className={ui.fieldLabel}>채널</span><select className={ui.select} value={draft.channelCd} onChange={set('channelCd')}><option value="">전체</option>{(stats?.channels ?? []).map((c) => <option key={c.dtlCd} value={c.dtlCd}>{c.dtlNm}</option>)}</select></label>
        <label className={ui.field}><span className={ui.fieldLabel}>결과 (목록만)</span><select className={ui.select} value={draft.sendStsCd} onChange={set('sendStsCd')}><option value="">전체</option>{(stats?.sendStss ?? []).map((c) => <option key={c.dtlCd} value={c.dtlCd}>{c.dtlNm}</option>)}</select></label>
        <div className={ui.searchButtons}><Button type="submit" size="sm">검색</Button><Button variant="secondary" size="sm" onClick={() => search(initial())}>초기화</Button></div>
      </Card>
      {error && <p className={ui.error} role="alert">{error}</p>}
      {stats && (
        <>
          {stats.smsEnabledYn === 'N' && <p className={styles.off} role="status"><IconBan size={18} aria-hidden="true" />지금은 문자 발송이 꺼져 있습니다. 홈페이지에는 QR과 링크만 보입니다.</p>}
          <div className={styles.kpis}>
            {SERIES.map(([k, nm, cls, Icon]) => (
              <Card key={k} className={styles.kpi}><span className={`${styles.bar} ${styles[cls]}`} aria-hidden="true" /><p className={ui.caption}><Icon size={16} aria-hidden="true" /> {nm}</p><p className={styles.number}>{stats.kpi[k].toLocaleString('ko-KR')}</p><p className={ui.caption}>{total ? `${Math.round((stats.kpi[k] / total) * 100)}%` : '-'}</p></Card>
            ))}
          </div>
          <Card>
            <h2 className={ui.h2}>일자별 건수</h2>
            <p className={styles.legend}>{SERIES.map(([k, nm, cls]) => <span key={k}><i className={styles[cls]} aria-hidden="true" />{nm}</span>)}</p>
            <Chart days={stats.days} />
          </Card>
          <div className={styles.two}>
            <Card>
              <h2 className={ui.h2}>실패·차단 사유</h2>
              <table className={ui.table}><thead><tr><th>결과</th><th>사유</th><th className={ui.num}>건수</th></tr></thead>
                <tbody>{stats.reasons.map((r) => <tr key={`${r.sendStsNm}${r.failCd}`}><td>{r.sendStsNm}</td><td>{r.failNm}</td><td className={ui.num}>{r.cnt}</td></tr>)}{!stats.reasons.length && <tr><td colSpan={3} className={ui.empty}>없음</td></tr>}</tbody></table>
            </Card>
            <Card>
              <h2 className={ui.h2}>반복 요청한 곳</h2>
              <table className={ui.table}><thead><tr><th>구분값</th><th className={ui.num}>요청</th><th className={ui.num}>차단</th><th>마지막</th></tr></thead>
                <tbody>{stats.sources.map((s) => <tr key={s.ipHashPrefix}><td className={ui.mono}>{s.ipHashPrefix}</td><td className={ui.num}>{s.reqCnt}</td><td className={ui.num}>{s.blockedCnt}</td><td className={ui.nowrap}>{s.lastDt.slice(5, 16)}</td></tr>)}{!stats.sources.length && <tr><td colSpan={4} className={ui.empty}>없음</td></tr>}</tbody></table>
              <p className={ui.info}>구분값은 접속한 곳을 알아볼 수 없게 바꾼 값의 앞 8자리입니다.</p>
            </Card>
          </div>
        </>
      )}
      {logs && (
        <Card>
          <h2 className={ui.h2}>발송 목록</h2>
          <div className={ui.tableWrap}>
            <table className={ui.table}><thead><tr><th>일시</th><th>플랫폼</th><th>채널</th><th>결과</th><th>사유</th></tr></thead>
              <tbody>{logs.list.map((l) => <tr key={l.homSmsLogId}><td className={ui.nowrap}>{l.regDt.slice(0, 16)}</td><td>{l.platformNm}</td><td>{l.channelNm}</td><td>{l.sendStsNm}</td><td>{l.failNm ?? '-'}</td></tr>)}{!logs.list.length && <tr><td colSpan={5} className={ui.empty}>이 기간에는 발송 기록이 없습니다</td></tr>}</tbody></table>
          </div>
          <Pagination page={paging.page} size={paging.size} totalCnt={logs.totalCnt} onChange={(p) => setPaging((v) => ({ ...v, ...p }))} />
          <p className={ui.info}>휴대전화 번호는 저장하지 않습니다. 기록은 1년 뒤 자동으로 삭제됩니다.</p>
        </Card>
      )}
    </div>
  );
}
