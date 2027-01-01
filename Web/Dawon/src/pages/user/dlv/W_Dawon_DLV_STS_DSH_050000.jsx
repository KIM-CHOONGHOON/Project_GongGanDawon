// W_Dawon_DLV_STS_DSH_050000 — 당일 실시간 배송 현황 (WEB 일반 사용자, 2026-12-26, D-44)
// 거래별 MD: docs/Web/Dawon/W_Dawon_DLV_STS_DSH_050000 (당일 실시간 배송 현황).md
// 업체 사장·관리자가 요청·수거·배송 완료와 미배차, 기사별 진행을 한눈에 봅니다. 화면이 보이는 동안 30초마다 다시 조회합니다.
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import Card from '../../../components/common/Card.jsx';
import Button from '../../../components/common/Button.jsx';
import EmptyState from '../../../components/common/EmptyState.jsx';
import { useAuth } from '../../../router/useAuth.js';
import { DLV_GROUP_PATH, DLV_REQUEST_DTL_PATH, DLV_REQUEST_PATH, DLV_REQUEST_REG_PATH, DLV_STATUS_PATH, DLV_WORK_PATH, LOGIN_PATH } from '../../../router/paths.js';
import { getCompanies, getStatus } from '../../../api/W_Dawon_DLV_STS_DSH_050000.api.js';
import styles from './W_Dawon_DLV_STS_DSH_050000.module.css';

const REFRESH_MS = 30000;
const TYPE_NM = { DELIVERY: '배송', PURCHASE: '매입', RETURN: '반품' };
const STS_NM = { REQUESTED: '요청', ACCEPTED: '접수' };
const NOT_ACTIVE = { PENDING: '승인 대기 중인 업체입니다. 승인되면 배송 현황을 볼 수 있습니다.', SUSPENDED: '정지된 업체입니다. 배송 현황을 볼 수 없습니다.' };
const pct = (n, total) => (total ? Math.round((n / total) * 100) : 0);

export default function W_Dawon_DLV_STS_DSH_050000() {
  const { ready, isLoggedIn } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [companies, setCompanies] = useState(null);
  const [error, setError] = useState('');

  const loadCompanies = useCallback(async () => {
    setError('');
    try {
      setCompanies((await getCompanies()).list);
    } catch (e) {
      setError(e.message || '배송업체를 불러오지 못했습니다.');
    }
  }, []);
  useEffect(() => { if (isLoggedIn) loadCompanies(); }, [isLoggedIn, loadCompanies]);

  if (!ready) return null;
  if (!isLoggedIn) {
    return (
      <EmptyState title="로그인이 필요합니다" description="배송 현황을 보려면 로그인해 주세요."
        action={<Button onClick={() => navigate(LOGIN_PATH, { state: { returnTo: DLV_STATUS_PATH } })}>로그인</Button>} />
    );
  }
  if (!companies) {
    return error ? <EmptyState symbol="noWay" title={error} action={<Button variant="secondary" onClick={loadCompanies}>다시 불러오기</Button>} /> : null;
  }
  if (!companies.length) {
    return (
      <EmptyState symbol="noTalk" title="관리하는 배송업체가 없어요" description="배송업체의 사장·관리자만 배송 현황을 볼 수 있습니다."
        action={<Button variant="secondary" onClick={() => navigate(DLV_REQUEST_REG_PATH)}>배송 요청하기</Button>} />
    );
  }
  const wanted = params.get('companyId');
  const company = companies.find((c) => c.companyId === wanted) ?? (wanted ? null : companies[0]);
  if (!company) {
    return (
      <EmptyState symbol="noWay" title="이 배송업체의 사장·관리자가 아닙니다"
        action={<Button variant="secondary" onClick={() => navigate(DLV_STATUS_PATH, { replace: true })}>내 업체 보기</Button>} />
    );
  }
  const search = `?companyId=${company.companyId}`;
  return (
    <div className={styles.page}>
      <div className={styles.topRow}>
        <div>
          <h1 className={styles.title}>배송 현황</h1>
          {companies.length === 1 && <p className={styles.caption}>{company.companyNm}</p>}
        </div>
        <div className={styles.inline}>
          {companies.length > 1 && (
            <select className={styles.input} aria-label="배송업체 선택" value={company.companyId} onChange={(e) => navigate(`${DLV_STATUS_PATH}?companyId=${e.target.value}`)}>
              {companies.map((c) => <option key={c.companyId} value={c.companyId}>{c.companyNm}</option>)}
            </select>
          )}
          <Button size="sm" variant="secondary" onClick={() => navigate(`${DLV_REQUEST_PATH}${search}`)}>요청 목록</Button>
          <Button size="sm" variant="secondary" onClick={() => navigate(`${DLV_GROUP_PATH}${search}`)}>묶음·배차</Button>
          <Button size="sm" variant="secondary" onClick={() => navigate(`${DLV_WORK_PATH}${search}`)}>기사별 목록</Button>
        </div>
      </div>
      {company.companyStsCd === 'ACTIVE'
        ? <Dashboard key={company.companyId} companyId={company.companyId} />
        : <p className={styles.band} role="status">{NOT_ACTIVE[company.companyStsCd]}</p>}
    </div>
  );
}

function Dashboard({ companyId }) {
  const [dlvDt, setDlvDt] = useState(''); // '' = 오늘
  const [d, setD] = useState(null);
  const [error, setError] = useState('');
  const seq = useRef(0);

  const load = useCallback(async () => {
    seq.current += 1;
    const mine = seq.current;
    try {
      const next = await getStatus(companyId, dlvDt);
      if (mine === seq.current) { setD(next); setError(''); }
    } catch (e) {
      if (mine === seq.current) setError(e.message || '배송 현황을 불러오지 못했습니다.');
    }
  }, [companyId, dlvDt]);
  useEffect(() => {
    load();
    const refresh = () => { if (!document.hidden) load(); };
    const timer = setInterval(refresh, REFRESH_MS);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      seq.current += 1;
      clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [load]);

  if (!d) return error ? <p className={styles.error} role="alert">{error}</p> : null;
  const { requestCnt: rq } = d;
  const groupUrl = `${DLV_GROUP_PATH}?companyId=${companyId}${dlvDt ? `&dlvDt=${dlvDt}` : ''}`;

  return (
    <>
      <div className={styles.inline}>
        <input type="date" aria-label="배송일자" className={styles.input} value={d.dlvDt} onChange={(e) => { if (e.target.value) setDlvDt(e.target.value === d.today ? '' : e.target.value); }} />
        {dlvDt && <Button size="sm" variant="secondary" onClick={() => setDlvDt('')}>오늘</Button>}
        <span className={styles.caption}>{d.refreshedDt.slice(11, 16)} 기준 · 30초마다 새로 확인합니다</span>
      </div>
      {error && <p className={styles.error} role="alert">{error}</p>}

      <div className={styles.kpis}>
        <Kpi cls="kpiRequest" nm="요청" cnt={rq.total} sub={`배송 ${rq.delivery} · 매입 ${rq.purchase} · 반품 ${rq.return}${rq.waitSeller ? ` (판매점 확인 대기 ${rq.waitSeller})` : ''}`} bag={rq.bag}
          extra={rq.canceled > 0 && <span className={styles.canceled}>취소 {rq.canceled}</span>}
          badge={d.unassignedCnt > 0 && <Link className={styles.badge} to={groupUrl}>미배차 {d.unassignedCnt}</Link>} />
        <Kpi cls="kpiPickup" nm="수거" cnt={d.pickup.reqCnt} sub={`요청의 ${pct(d.pickup.reqCnt, rq.total)}%`} bag={d.pickup.bag} />
        <Kpi cls="kpiDone" nm="배송 완료" cnt={d.delivered.reqCnt} sub={`요청의 ${pct(d.delivered.reqCnt, rq.total)}%`} bag={d.delivered.bag} />
      </div>

      <div className={styles.twoCol}>
        <Card className={styles.block}><Hourly rows={d.hourly} /></Card>
        <Card className={styles.block}>
          <h2 className={styles.h2}>기사별 진행</h2>
          {d.byDriver.length ? (
            <table className={styles.table}>
              <thead><tr><th>기사</th><th className={styles.num}>맡음</th><th className={styles.num}>수거</th><th className={styles.num}>완료</th><th>완료율</th></tr></thead>
              <tbody>
                {d.byDriver.map((x) => (
                  <tr key={x.driverUserId}>
                    <td>{x.driverNm}</td><td className={styles.num}>{x.assigned}</td><td className={styles.num}>{x.pickedUp}</td><td className={styles.num}>{x.delivered}</td>
                    <td><span className={styles.inline}><span className={styles.track} aria-hidden="true"><span style={{ width: `${pct(x.delivered, x.assigned)}%` }} /></span>{pct(x.delivered, x.assigned)}%</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : <p className={styles.none}>배차한 기사가 없습니다.</p>}
        </Card>
      </div>

      <Card className={styles.block}>
        <div className={styles.topRow}>
          <h2 className={styles.h2}>미배차 {d.unassignedCnt}건{d.unassignedCnt > d.unassigned.length ? ` (오래된 ${d.unassigned.length}건)` : ''}</h2>
          {d.unassignedCnt > 0 && <Link className={styles.link} to={groupUrl}>묶음·배차로 가기</Link>}
        </div>
        {d.unassigned.length ? (
          <table className={styles.table}>
            <thead><tr><th>전표</th><th>상태</th><th>유형</th><th>출발 → 도착</th><th className={styles.num}>봉투</th><th>등록</th></tr></thead>
            <tbody>
              {d.unassigned.map((r) => (
                <tr key={r.dlvReqId}>
                  <td><Link className={styles.link} to={`${DLV_REQUEST_DTL_PATH}?companyId=${companyId}&dlvReqId=${r.dlvReqId}`}>{r.slipDispNo}</Link></td>
                  <td>{STS_NM[r.dlvStsCd]}</td><td>{TYPE_NM[r.dlvTypeCd]}</td><td>{r.fromPartnerNm} → {r.toPartnerNm}</td>
                  <td className={styles.num}>{r.totalBagQty}</td><td>{r.regDt.slice(11, 16)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : <p className={styles.none}>{rq.total ? '모두 배차했습니다.' : '이 날 배송 요청이 없습니다.'}</p>}
      </Card>
    </>
  );
}

function Kpi({ cls, nm, cnt, sub, bag, extra, badge }) {
  return (
    <section className={`${styles.kpi} ${styles[cls]}`} aria-label={nm}>
      <div className={styles.topRow}><h2 className={styles.h2}>{nm}</h2>{badge}</div>
      <p className={styles.big}>{cnt}<small>건</small></p>
      <p className={styles.caption}>{sub} {extra}</p>
      <dl className={styles.bags}>{[['대', bag.L], ['중', bag.M], ['소', bag.S]].map(([k, n]) => <div key={k}><dt>{k}</dt><dd>{n}</dd></div>)}</dl>
    </section>
  );
}

/** 시간대별 요청·배송 완료 — 한 축의 묶은 막대. 숫자는 막대에 올리면 보이고, 화면 낭독기에는 표로 읽힙니다 */
function Hourly({ rows }) {
  const [at, setAt] = useState(null);
  if (!rows.length) return <><h2 className={styles.h2}>시간대별 추이</h2><p className={styles.none}>아직 표시할 내용이 없습니다.</p></>;
  // 요청이 있는 시간의 앞뒤를 채워 적어도 8칸을 보여 줍니다
  const first = Math.max(0, Math.min(rows[0].hour, 16));
  const last = Math.max(rows[rows.length - 1].hour, first + 7);
  const hours = Array.from({ length: last - first + 1 }, (_, i) => rows.find((r) => r.hour === first + i) ?? { hour: first + i, requested: 0, delivered: 0 });
  const max = Math.max(...hours.flatMap((h) => [h.requested, h.delivered]));
  const step = [1, 2, 5, 10, 20, 50, 100, 200, 500].find((s) => max / s <= 4) ?? Math.ceil(max / 4);
  const top = Math.ceil(max / step) * step;
  const ticks = Array.from({ length: top / step + 1 }, (_, i) => i * step);
  const tip = hours.find((h) => h.hour === at);
  return (
    <>
      <div className={styles.topRow}>
        <h2 className={styles.h2}>시간대별 추이</h2>
        <span className={styles.legend}><i className={styles.barRequest} /> 요청 <i className={styles.barDone} /> 배송 완료</span>
      </div>
      <div className={styles.chart} aria-hidden="true" onMouseLeave={() => setAt(null)}>
        {ticks.map((t) => <span key={t} className={styles.tick} style={{ bottom: `${(t / top) * 100}%` }}><em>{t}</em></span>)}
        <div className={styles.bars}>
          {hours.map((h) => (
            <div key={h.hour} className={`${styles.hour} ${at === h.hour ? styles.hourOn : ''}`} onMouseEnter={() => setAt(h.hour)}>
              <span className={styles.barRequest} style={{ height: `${(h.requested / top) * 100}%` }} />
              <span className={styles.barDone} style={{ height: `${(h.delivered / top) * 100}%` }} />
              <em>{h.hour}</em>
            </div>
          ))}
        </div>
      </div>
      <p className={styles.caption} aria-hidden="true">{tip ? `${tip.hour}시 — 요청 ${tip.requested}건 · 배송 완료 ${tip.delivered}건` : '가로축은 시각(시), 세로축은 건수입니다. 막대에 올리면 건수가 보입니다.'}</p>
      <table className={styles.srOnly}>
        <caption>시간대별 요청과 배송 완료 건수</caption>
        <thead><tr><th>시각</th><th>요청</th><th>배송 완료</th></tr></thead>
        <tbody>{hours.map((h) => <tr key={h.hour}><td>{h.hour}시</td><td>{h.requested}</td><td>{h.delivered}</td></tr>)}</tbody>
      </table>
    </>
  );
}
