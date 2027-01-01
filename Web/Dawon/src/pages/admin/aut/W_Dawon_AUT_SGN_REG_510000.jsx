// W_Dawon_AUT_SGN_REG_510000 — 가입·인증 현황 (WEB 관리자, 조회만)
// 거래별 MD: docs/Web/Dawon/W_Dawon_AUT_SGN_REG_510000 (가입·인증 현황).md · 2027-01-01 작성 (D-66)
// 화면이 보일 때 60초마다 다시 읽습니다.
import { useCallback, useEffect, useState } from 'react';
import Button from '../../../components/common/Button.jsx';
import Card from '../../../components/common/Card.jsx';
import { DayChart, KpiCards, lastDays, PeriodFields } from '../../../components/common/DayChart.jsx';
import Pagination from '../../../components/common/Pagination.jsx';
import ui from '../../../components/common/AdminPage.module.css';
import { getJoinStats, getReleases } from '../../../api/W_Dawon_AUT_SGN_REG_510000.api.js';

const pct = (n, total) => (total ? `${Math.round((n / total) * 100)}%` : '-');

export default function W_Dawon_AUT_SGN_REG_510000() {
  const [draft, setDraft] = useState(() => lastDays(30));
  const [period, setPeriod] = useState(draft);
  const [paging, setPaging] = useState({ page: 1, size: 20 });
  const [stats, setStats] = useState(null);
  const [releases, setReleases] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(async (signal) => {
    try {
      const [s, r] = await Promise.all([getJoinStats(period, { signal }), getReleases({ ...period, ...paging }, { signal })]);
      setStats(s);
      setReleases(r);
      setError('');
    } catch (e) {
      if (e.name !== 'AbortError') setError(e.message || '현황을 불러오지 못했습니다.');
    }
  }, [period, paging]);
  useEffect(() => {
    const ac = new AbortController();
    load(ac.signal);
    const timer = setInterval(() => { if (document.visibilityState === 'visible') load(ac.signal); }, 60 * 1000);
    return () => { ac.abort(); clearInterval(timer); };
  }, [load]);
  const search = (next) => { setDraft(next); setPeriod(next); setPaging((p) => ({ ...p, page: 1 })); };
  const k = stats?.kpi;

  return (
    <div className={ui.page}>
      <Card as="form" className={ui.search} onSubmit={(e) => { e.preventDefault(); search(draft); }}>
        <PeriodFields value={draft} onChange={setDraft} />
        <div className={ui.searchButtons}><Button type="submit" size="sm">조회</Button><Button variant="secondary" size="sm" onClick={() => search(lastDays(30))}>최근 30일</Button></div>
      </Card>
      {error && <p className={ui.error} role="alert">{error}</p>}
      {stats && (
        <>
          <KpiCards items={[
            { label: '가입', value: k.joinCnt, tone: 'success' },
            { label: '인증번호 발송', value: k.sendCnt, tone: 'text' },
            { label: '인증 성공', value: k.verifyCnt, sub: `발송의 ${pct(k.verifyCnt, k.sendCnt)}`, tone: 'warn' },
            { label: '실패·시간 초과', value: k.failCnt, sub: `발송의 ${pct(k.failCnt, k.sendCnt)}`, tone: 'alert' },
          ]} />
          <DayChart title="일자별 가입" days={stats.daily} series={[['joinCnt', '가입', 'success']]} unit="명" />
          <DayChart title="일자별 인증번호" days={stats.daily.map((d) => ({ ...d, restCnt: d.smsCnt - d.verifyCnt }))} series={[['verifyCnt', '인증 성공', 'success'], ['restCnt', '인증하지 않음', 'gray']]} />
          <div className={ui.two}>
            <Card>
              <h2 className={ui.h2}>용도별 인증번호</h2>
              <table className={ui.table}><thead><tr><th>용도</th><th className={ui.num}>발송</th><th className={ui.num}>성공</th><th className={ui.num}>5번 틀림</th><th className={ui.num}>시간 초과</th></tr></thead>
                <tbody>{stats.byPurpose.map((p) => <tr key={p.smsPurposeCd}><td>{p.smsPurposeNm}</td><td className={ui.num}>{p.sendCnt}</td><td className={ui.num}>{p.verifyCnt}</td><td className={ui.num}>{p.failCnt}</td><td className={ui.num}>{p.expireCnt}</td></tr>)}</tbody></table>
            </Card>
            <Card>
              <h2 className={ui.h2}>약관 동의 (이 기간에 가입한 회원)</h2>
              <table className={ui.table}><thead><tr><th>약관</th><th className={ui.num}>동의</th><th className={ui.num}>비율</th></tr></thead>
                <tbody>{stats.agreeRates.map((a) => <tr key={a.agreeTypeCd}><td>{a.agreeTypeNm}</td><td className={ui.num}>{a.agreeCnt}명</td><td className={ui.num}>{a.agreeRate === null ? '-' : `${a.agreeRate}%`}</td></tr>)}</tbody></table>
            </Card>
          </div>
          <Card>
            <h2 className={ui.h2}>인증번호를 여러 번 요청한 곳</h2>
            <p className={ui.caption}>2건 이상 요청한 곳만 많은 순서로 20개까지 보입니다. 접속 주소는 일부를 가렸습니다.</p>
            <table className={ui.table}><thead><tr><th>접속 주소</th><th className={ui.num}>발송</th><th className={ui.num}>성공</th><th>마지막 요청</th></tr></thead>
              <tbody>{stats.topIps.map((t, i) => <tr key={`${t.ipMasked}${i}`}><td className={ui.mono}>{t.ipMasked}</td><td className={ui.num}>{t.sendCnt}</td><td className={ui.num}>{t.verifyCnt}</td><td>{t.lastDt.slice(0, 16)}</td></tr>)}{!stats.topIps.length && <tr><td colSpan={4} className={ui.empty}>없음</td></tr>}</tbody></table>
          </Card>
        </>
      )}
      {releases && (
        <Card>
          <h2 className={ui.h2}>번호가 해제된 회원</h2>
          <p className={ui.caption}>다른 회원이 같은 휴대전화 번호로 인증하면 먼저 쓰던 회원의 번호가 해제됩니다.</p>
          <table className={ui.table}><thead><tr><th>이름</th><th>이메일</th><th>해제 일시</th><th>지금 번호</th><th>상태</th></tr></thead>
            <tbody>{releases.list.map((r) => <tr key={r.userId}><td>{r.userNm}</td><td>{r.emailMasked}</td><td>{r.mobileReleaseDt.slice(0, 16)}</td><td>{r.mobileYn === 'Y' ? '다시 등록함' : '없음'}</td><td>{r.userStsNm}</td></tr>)}{!releases.list.length && <tr><td colSpan={5} className={ui.empty}>이 기간에 번호가 해제된 회원이 없습니다</td></tr>}</tbody></table>
          <Pagination page={paging.page} size={paging.size} totalCnt={releases.totalCnt} onChange={(p) => setPaging((v) => ({ ...v, ...p }))} />
        </Card>
      )}
      <p className={ui.info}>인증번호 기록은 90일 뒤 자동으로 삭제되므로 그보다 오래된 건수는 나오지 않습니다.</p>
    </div>
  );
}
