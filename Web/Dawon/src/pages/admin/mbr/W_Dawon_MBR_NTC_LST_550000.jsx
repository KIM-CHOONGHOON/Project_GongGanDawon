// W_Dawon_MBR_NTC_LST_550000 — 알림 발송 현황 (WEB 관리자, 조회만)
// 거래별 MD: docs/Web/Dawon/W_Dawon_MBR_NTC_LST_550000 (알림 발송 현황).md · 2027-01-01 작성 (D-66)
// 알림 내용은 받지 않습니다. 화면이 보일 때 60초마다 다시 읽습니다.
import { useCallback, useEffect, useState } from 'react';
import Button from '../../../components/common/Button.jsx';
import Card from '../../../components/common/Card.jsx';
import { DayChart, KpiCards, lastDays, PeriodFields } from '../../../components/common/DayChart.jsx';
import Pagination from '../../../components/common/Pagination.jsx';
import ui from '../../../components/common/AdminPage.module.css';
import { getNoticeStats } from '../../../api/W_Dawon_MBR_NTC_LST_550000.api.js';

const initial = () => ({ ...lastDays(7), noticeTypeCd: '', readYn: '' });
const pct = (n, total) => (total ? `${Math.round((n / total) * 100)}%` : '-');

export default function W_Dawon_MBR_NTC_LST_550000() {
  const [draft, setDraft] = useState(initial);
  const [cond, setCond] = useState(draft);
  const [paging, setPaging] = useState({ page: 1, size: 20 });
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(async (signal) => {
    try {
      setData(await getNoticeStats({ ...cond, ...paging }, { signal }));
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
  const k = data?.kpi;

  return (
    <div className={ui.page}>
      <Card as="form" className={ui.search} onSubmit={(e) => { e.preventDefault(); search(draft); }}>
        <PeriodFields value={draft} onChange={setDraft} />
        <label className={ui.field}><span className={ui.fieldLabel}>유형 (목록만)</span><select className={ui.select} value={draft.noticeTypeCd} onChange={(e) => setDraft({ ...draft, noticeTypeCd: e.target.value })}><option value="">전체</option>{(data?.types ?? []).map((t) => <option key={t.dtlCd} value={t.dtlCd}>{t.dtlNm}</option>)}</select></label>
        <label className={ui.field}><span className={ui.fieldLabel}>읽음 (목록만)</span><select className={ui.select} value={draft.readYn} onChange={(e) => setDraft({ ...draft, readYn: e.target.value })}><option value="">전체</option><option value="Y">읽음</option><option value="N">안 읽음</option></select></label>
        <div className={ui.searchButtons}><Button type="submit" size="sm">조회</Button><Button variant="secondary" size="sm" onClick={() => search(initial())}>최근 7일</Button></div>
      </Card>
      {error && <p className={ui.error} role="alert">{error}</p>}
      {data && (
        <>
          <KpiCards items={[
            { label: '보낸 알림', value: k.sendCnt, tone: 'text' },
            { label: '읽음', value: k.readCnt, sub: pct(k.readCnt, k.sendCnt), tone: 'success' },
            { label: '안 읽음', value: k.sendCnt - k.readCnt, sub: pct(k.sendCnt - k.readCnt, k.sendCnt), tone: 'warn' },
          ]} />
          <DayChart title="일자별 알림" days={data.days} series={[['readCnt', '읽음', 'success'], ['unreadCnt', '안 읽음', 'warn']]} />
          <Card>
            <h2 className={ui.h2}>유형별</h2>
            <table className={ui.table}><thead><tr><th>유형</th><th className={ui.num}>보냄</th><th className={ui.num}>읽음</th><th className={ui.num}>읽은 비율</th></tr></thead>
              <tbody>{data.byType.map((t) => <tr key={t.noticeTypeCd}><td>{t.noticeTypeNm}</td><td className={ui.num}>{t.sendCnt}</td><td className={ui.num}>{t.readCnt}</td><td className={ui.num}>{pct(t.readCnt, t.sendCnt)}</td></tr>)}{!data.byType.length && <tr><td colSpan={4} className={ui.empty}>없음</td></tr>}</tbody></table>
          </Card>
          <Card>
            <h2 className={ui.h2}>발송 목록</h2>
            <div className={ui.tableWrap}>
              <table className={ui.table}><thead><tr><th>일시</th><th>유형</th><th>제목</th><th>받은 회원</th><th>읽음</th></tr></thead>
                <tbody>{data.list.map((n) => <tr key={n.noticeId}><td className={ui.nowrap}>{n.regDt.slice(0, 16)}</td><td>{n.noticeTypeNm}</td><td>{n.noticeTitle}</td><td>{n.rcvUserNm || '-'}</td><td>{n.readYn === 'Y' ? '읽음' : <span className={ui.muted}>안 읽음</span>}</td></tr>)}{!data.list.length && <tr><td colSpan={5} className={ui.empty}>조건에 맞는 알림이 없습니다</td></tr>}</tbody></table>
            </div>
            <Pagination page={paging.page} size={paging.size} totalCnt={data.totalCnt} onChange={(p) => setPaging((v) => ({ ...v, ...p }))} />
            <p className={ui.info}>알림 내용은 개인 사정이 들어 있을 수 있어 보여 주지 않고, 회원 이름은 가렸습니다. 알림은 1년 뒤 자동으로 삭제됩니다.</p>
          </Card>
        </>
      )}
    </div>
  );
}
