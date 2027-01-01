// W_Dawon_DLV_REQ_LST_030000 — 배송 요청 통합 목록 (WEB 일반 사용자, 2026-12-26, D-40)
// 거래별 MD: docs/Web/Dawon/W_Dawon_DLV_REQ_LST_030000 (배송 요청 통합 목록).md
// 업체 사장·관리자가 들어온 배송·반품 요청을 전체·소매점별·도매점별로 보고 접수합니다.
// 화면이 보이는 동안 30초마다 다시 조회합니다. 취소는 상세 화면(030200)에서 합니다.
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { IconArrowBackUp, IconArrowRight } from '@tabler/icons-react';
import Card from '../../../components/common/Card.jsx';
import Button from '../../../components/common/Button.jsx';
import EmptyState from '../../../components/common/EmptyState.jsx';
import Pagination from '../../../components/common/Pagination.jsx';
import SlidePanel from '../../../components/common/SlidePanel.jsx';
import { useAuth } from '../../../router/useAuth.js';
import { DLV_COMPANY_PATH, DLV_GROUP_PATH, DLV_REQUEST_DTL_PATH, DLV_REQUEST_PATH, DLV_REQUEST_REG_PATH, DLV_STATUS_PATH, LOGIN_PATH } from '../../../router/paths.js';
import { getCompanies, getDetail, getRequests, getSummary, putAccept } from '../../../api/W_Dawon_DLV_REQ_LST_030000.api.js';
import styles from './W_Dawon_DLV_REQ_LST_030000.module.css';

const REFRESH_MS = 30000;
const BAG_NM = { L: '대', M: '중', S: '소' };
const PRODUCT_NM = { CLOTHES: '의류', WOMEN: '여성의류', MEN: '남성의류', KIDS: '아동복', SHOES: '신발', BAG: '가방', ACC: '잡화', ETC: '기타' };
const TYPE_NM = { DELIVERY: '배송', PURCHASE: '매입', RETURN: '반품' };
const SIDE_NM = { RETAIL: '소매점', WHOLESALE: '도매점', COMPANY: '업체' };
const VIEWS = [['DATE', '전체'], ['RETAIL', '소매점별'], ['WHOLESALE', '도매점별']];
const STS = {
  WAIT_SELLER: ['판매점 확인 대기', 'stsWait'],
  REQUESTED: ['요청', 'stsRequested'], ACCEPTED: ['접수', 'stsAccepted'], ASSIGNED: ['배차', 'stsAssigned'],
  PICKED_UP: ['수거', 'stsPicked'], DELIVERED: ['배송 완료', 'stsDelivered'], CANCELED: ['취소', 'stsCanceled'],
};
const NOT_ACTIVE = {
  PENDING: '승인 대기 중인 업체입니다. 승인되면 배송 요청을 받을 수 있습니다.',
  SUSPENDED: '정지된 업체입니다. 배송 요청 목록을 쓸 수 없습니다.',
};
const INIT = { dlvDt: '', viewCd: 'DATE', partnerId: '', dlvStsCd: '', dlvTypeCd: '', slipNo: '', page: 1, size: 50 };

function StsChip({ cd }) {
  const [nm, cls] = STS[cd] ?? [cd, 'stsRequested'];
  return <span className={`${styles.sts} ${styles[cls]}`}>{nm}</span>;
}
function TypeBadge({ cd }) {
  const Icon = cd === 'RETURN' ? IconArrowBackUp : IconArrowRight;
  return <span className={styles.badge}><Icon size={12} aria-hidden="true" /> {TYPE_NM[cd]}</span>;
}
function Bags({ items }) {
  return <span className={styles.bags}>{items.map((i) => <span key={i.bagSizeCd} className={styles.bag}>{BAG_NM[i.bagSizeCd]} <b>{i.qty}</b></span>)}</span>;
}
const productsOf = (r) => r.products.map((p) => PRODUCT_NM[p] ?? p).join('·');
const bagText = (b) => `대 ${b.L} · 중 ${b.M} · 소 ${b.S}`;

export default function W_Dawon_DLV_REQ_LST_030000() {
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
      <EmptyState title="로그인이 필요합니다" description="배송 요청을 보려면 로그인해 주세요."
        action={<Button onClick={() => navigate(LOGIN_PATH, { state: { returnTo: DLV_REQUEST_PATH } })}>로그인</Button>} />
    );
  }
  if (!companies) {
    return error ? <EmptyState symbol="noWay" title={error} action={<Button variant="secondary" onClick={loadCompanies}>다시 불러오기</Button>} /> : null;
  }
  if (!companies.length) {
    return (
      <EmptyState symbol="noTalk" title="관리하는 배송업체가 없어요" description="배송업체의 사장·관리자만 들어온 배송 요청을 볼 수 있습니다."
        action={<Button variant="secondary" onClick={() => navigate(DLV_REQUEST_REG_PATH)}>배송 요청하기</Button>} />
    );
  }
  const wanted = params.get('companyId');
  const company = companies.find((c) => c.companyId === wanted) ?? (wanted ? null : companies[0]);
  if (!company) {
    return (
      <EmptyState symbol="noWay" title="이 배송업체의 사장·관리자가 아닙니다"
        action={<Button variant="secondary" onClick={() => navigate(DLV_REQUEST_PATH, { replace: true })}>내 업체 보기</Button>} />
    );
  }
  const search = `?companyId=${company.companyId}`;
  return (
    <div className={styles.page}>
      <div className={styles.topRow}>
        <div>
          <h1 className={styles.title}>배송 요청 목록</h1>
          {companies.length === 1 && <p className={styles.caption}>{company.companyNm}</p>}
        </div>
        <div className={styles.inline}>
          {companies.length > 1 && (
            <select className={styles.input} aria-label="배송업체 선택" value={company.companyId} onChange={(e) => navigate(`${DLV_REQUEST_PATH}?companyId=${e.target.value}`)}>
              {companies.map((c) => <option key={c.companyId} value={c.companyId}>{c.companyNm}</option>)}
            </select>
          )}
          <Button size="sm" variant="secondary" onClick={() => navigate(`${DLV_COMPANY_PATH}${search}`)}>배송업체 설정</Button>
          {company.companyStsCd === 'ACTIVE' && <Button size="sm" variant="secondary" onClick={() => navigate(`${DLV_STATUS_PATH}${search}`)}>배송 현황</Button>}
          {company.companyStsCd === 'ACTIVE' && <Button size="sm" variant="secondary" onClick={() => navigate(`${DLV_GROUP_PATH}${search}`)}>묶음·배차</Button>}
          {company.companyStsCd === 'ACTIVE' && <Button size="sm" variant="secondary" onClick={() => navigate(`${DLV_REQUEST_REG_PATH}${search}`)}>+ 대신 등록</Button>}
        </div>
      </div>
      {company.companyStsCd === 'ACTIVE'
        ? <RequestBoard key={company.companyId} companyId={company.companyId} />
        : <p className={styles.band} role="status">{NOT_ACTIVE[company.companyStsCd]}</p>}
    </div>
  );
}

/** 한 업체의 요청 목록 — 업체를 바꾸면 새로 만듭니다 */
function RequestBoard({ companyId }) {
  const [cond, setCond] = useState(INIT);
  const [slip, setSlip] = useState('');
  const [data, setData] = useState(null);
  const [sum, setSum] = useState(null);
  const [error, setError] = useState('');
  const [picked, setPicked] = useState(() => new Set());
  const [fresh, setFresh] = useState(() => new Set()); // 다시 조회했을 때 새로 들어온 요청
  const [done, setDone] = useState('');
  const [busy, setBusy] = useState(false);
  const [openId, setOpenId] = useState(null);
  const seq = useRef(0); // 늦게 온 이전 응답이 새 목록을 덮지 않게
  const seen = useRef({ cond: null, ids: new Set() });

  const load = useCallback(async () => {
    seq.current += 1;
    const mine = seq.current;
    try {
      const [d, s] = await Promise.all([getRequests(companyId, cond), getSummary(companyId, { dlvDt: cond.dlvDt, viewCd: cond.viewCd })]);
      if (mine !== seq.current) return;
      const ids = d.list.map((r) => r.dlvReqId);
      const again = seen.current.cond === cond && cond.page === 1;
      setFresh(new Set(again ? ids.filter((id) => !seen.current.ids.has(id)) : []));
      seen.current = { cond, ids: new Set(again ? [...seen.current.ids, ...ids] : ids) };
      setData(d);
      setSum(s);
      setError('');
      // 그사이 다른 사람이 처리한 요청은 선택에서 뺍니다
      setPicked((prev) => new Set(d.list.filter((r) => r.dlvStsCd === 'REQUESTED' && prev.has(r.dlvReqId)).map((r) => r.dlvReqId)));
    } catch (e) {
      if (mine === seq.current) setError(e.message || '배송 요청을 불러오지 못했습니다.');
    }
  }, [companyId, cond]);

  useEffect(() => {
    load();
    // 화면이 가려져 있으면 쉬고, 다시 보이면 바로 조회합니다
    const refresh = () => { if (!document.hidden) load(); };
    const timer = setInterval(refresh, REFRESH_MS);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      seq.current += 1;
      clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [load]);

  const change = (next) => { setDone(''); setPicked(new Set()); setCond((p) => ({ ...p, ...next, page: next.page ?? 1 })); };
  const list = data?.list ?? [];
  const waiting = list.filter((r) => r.dlvStsCd === 'REQUESTED');
  const allPicked = waiting.length > 0 && waiting.every((r) => picked.has(r.dlvReqId));
  const toggle = (id) => setPicked((prev) => { const n = new Set(prev); if (!n.delete(id)) n.add(id); return n; });
  const filtered = ['partnerId', 'dlvStsCd', 'dlvTypeCd', 'slipNo'].some((k) => cond[k]);

  const accept = async (rows) => {
    setBusy(true);
    setDone('');
    try {
      const d = await putAccept(companyId, rows.map(({ dlvReqId, versionNo }) => ({ dlvReqId, versionNo })));
      const skipped = d.results.length - d.okCnt;
      setDone([
        d.okCnt ? `${d.okCnt}건을 접수했습니다.` : '',
        skipped ? `${skipped}건은 그사이 바뀌어 접수하지 않았습니다. 최신 상태를 확인해 주세요.` : '',
      ].filter(Boolean).join(' '));
      setPicked(new Set());
      await load();
    } catch (e) {
      setError(e.message || '접수하지 못했습니다.');
    } finally {
      setBusy(false);
    }
  };

  const st = sum?.stats;
  const day = cond.dlvDt || sum?.today || '';
  const past = (sum?.past ?? []).filter((p) => p.dlvDt !== day);
  const partnerNm = sum?.partners.find((p) => p.partnerId === cond.partnerId)?.partnerNm;

  return (
    <>
      {st && (
        <div className={styles.stats} role="group" aria-label={`${day} 현황`}>
          <span className={styles.stat}>요청 <b>{st.reqCnt}</b></span>
          <span className={styles.stat}>접수 전 <b>{st.requestedCnt}</b></span>
          <span className={styles.stat}>미배차 <b>{st.unassignedCnt}</b></span>
          <span className={styles.stat}>수거 <b>{bagText(st.pickup)}</b></span>
          <span className={styles.stat}>배송 완료 <b>{bagText(st.delivered)}</b></span>
          {st.cancelCnt > 0 && <span className={`${styles.stat} ${styles.statCancel}`}>취소 <b>{st.cancelCnt}</b></span>}
        </div>
      )}
      {past.length > 0 && (
        <p className={styles.band}>
          접수하지 않은 지난 요청이 있습니다.
          {past.map((p) => (
            <button type="button" key={p.dlvDt} className={styles.linkButton} onClick={() => { setSlip(''); change({ ...INIT, dlvDt: p.dlvDt, size: cond.size }); }}>
              {p.dlvDt.slice(5)} ({p.cnt}건)
            </button>
          ))}
        </p>
      )}

      <Card as="form" className={styles.search} onSubmit={(e) => { e.preventDefault(); change({ slipNo: slip }); }}>
        <div className={styles.field}>
          <label htmlFor="req-lst-day">배송일자</label>
          <span className={styles.inline}>
            <input id="req-lst-day" type="date" className={styles.input} value={day}
              onChange={(e) => { if (e.target.value) change({ dlvDt: e.target.value === sum?.today ? '' : e.target.value, partnerId: '' }); }} />
            {cond.dlvDt && <Button size="sm" variant="secondary" onClick={() => change({ dlvDt: '', partnerId: '' })}>오늘</Button>}
          </span>
        </div>
        <label className={styles.field}>
          <span>상태</span>
          <select className={styles.input} value={cond.dlvStsCd} onChange={(e) => change({ dlvStsCd: e.target.value })}>
            <option value="">전체</option>
            <option value="REQUESTED,ACCEPTED">미배차 (요청·접수)</option>
            {Object.entries(STS).map(([cd, [nm]]) => <option key={cd} value={cd}>{nm}</option>)}
          </select>
        </label>
        <label className={styles.field}>
          <span>유형</span>
          <select className={styles.input} value={cond.dlvTypeCd} onChange={(e) => change({ dlvTypeCd: e.target.value })}>
            <option value="">전체</option>
            {Object.entries(TYPE_NM).map(([cd, nm]) => <option key={cd} value={cd}>{nm}</option>)}
          </select>
        </label>
        <div className={styles.field}>
          <label htmlFor="req-lst-slip">전표번호</label>
          <span className={styles.inline}>
            <input id="req-lst-slip" className={`${styles.input} ${styles.slipInput}`} inputMode="numeric" placeholder="예: 15" value={slip}
              onChange={(e) => setSlip(e.target.value.replace(/\D/g, '').slice(0, 4))} />
            <Button size="sm" type="submit">검색</Button>
            {(filtered || slip) && (
              <Button size="sm" variant="secondary" onClick={() => { setSlip(''); change({ partnerId: '', dlvStsCd: '', dlvTypeCd: '', slipNo: '' }); }}>초기화</Button>
            )}
          </span>
        </div>
      </Card>

      <div className={styles.tabs} role="group" aria-label="보기 기준">
        {VIEWS.map(([cd, nm]) => (
          <button type="button" key={cd} aria-pressed={cond.viewCd === cd} className={cond.viewCd === cd ? styles.tabOn : ''}
            onClick={() => { if (cd !== cond.viewCd) change({ viewCd: cd, partnerId: '' }); }}>{nm}</button>
        ))}
      </div>

      {error && <p className={styles.error} role="alert">{error}</p>}
      {done && <p className={styles.done} role="status">{done}</p>}

      <div className={cond.viewCd === 'DATE' ? '' : styles.split}>
        {cond.viewCd !== 'DATE' && (
          <Card className={styles.partners}>
            <button type="button" className={`${styles.partner} ${cond.partnerId ? '' : styles.partnerOn}`} aria-pressed={!cond.partnerId} onClick={() => change({ partnerId: '' })}>전체 거래처</button>
            {sum?.partners.map((p) => (
              <button type="button" key={p.partnerId} aria-pressed={cond.partnerId === p.partnerId}
                className={`${styles.partner} ${cond.partnerId === p.partnerId ? styles.partnerOn : ''}`} onClick={() => change({ partnerId: p.partnerId })}>
                <span className={styles.partnerNm}>
                  {p.partnerNm}
                  {p.requestedCnt > 0 && <span className={styles.newBadge} aria-label={`접수 전 ${p.requestedCnt}건`}>{p.requestedCnt}</span>}
                </span>
                <span className={styles.caption}>{p.reqCnt}건 · 봉투 {p.bagQty} · 미배차 {p.unassignedCnt}</span>
              </button>
            ))}
            {sum && !sum.partners.length && <p className={styles.caption}>이 날 요청한 거래처가 없습니다.</p>}
          </Card>
        )}
        <div className={styles.main}>
          <div className={styles.actions}>
            <span className={styles.caption}>{partnerNm ? `${partnerNm} · ` : ''}30초마다 새로 확인합니다</span>
            {waiting.length > 0 && (
              <Button size="sm" disabled={busy || !picked.size} onClick={() => accept(list.filter((r) => picked.has(r.dlvReqId)))}>
                {busy ? '접수 중…' : `선택 접수${picked.size ? ` (${picked.size})` : ''}`}
              </Button>
            )}
          </div>
          <Card className={styles.tableCard}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>
                    <input type="checkbox" aria-label="접수할 요청 모두 선택" disabled={!waiting.length} checked={allPicked}
                      onChange={() => setPicked(allPicked ? new Set() : new Set(waiting.map((r) => r.dlvReqId)))} />
                  </th>
                  <th>전표</th><th>상태</th><th>유형</th><th>출발 → 도착</th><th>봉투</th><th>종류</th><th>요청</th><th>등록</th>
                </tr>
              </thead>
              <tbody>
                {list.map((r) => (
                  <tr key={r.dlvReqId} className={fresh.has(r.dlvReqId) ? styles.fresh : ''} onClick={() => setOpenId(r.dlvReqId)}>
                    <td onClick={(e) => e.stopPropagation()}>
                      {r.dlvStsCd === 'REQUESTED' && <input type="checkbox" aria-label={`${r.slipDispNo} 선택`} checked={picked.has(r.dlvReqId)} onChange={() => toggle(r.dlvReqId)} />}
                    </td>
                    <td><button type="button" className={styles.slip}>{r.slipDispNo}</button></td>
                    <td><StsChip cd={r.dlvStsCd} /></td>
                    <td><TypeBadge cd={r.dlvTypeCd} /></td>
                    <td className={styles.route} title={`${r.fromPartnerNm} → ${r.toPartnerNm}`}>{r.fromPartnerNm} → {r.toPartnerNm}</td>
                    <td><Bags items={r.items} /></td>
                    <td className={styles.products} title={productsOf(r)}>{productsOf(r)}</td>
                    <td>{SIDE_NM[r.reqSideCd] ?? '-'}</td>
                    <td className={styles.time}>{r.regDt.slice(11, 16)}{r.lateYn === 'Y' && <span className={styles.late}>마감 후</span>}</td>
                  </tr>
                ))}
                {data && !list.length && <tr><td colSpan={9} className={styles.none}>{filtered ? '조건에 맞는 요청이 없습니다.' : '이 날 들어온 배송 요청이 없습니다.'}</td></tr>}
              </tbody>
            </table>
          </Card>
          {data && data.totalCnt > 0 && <Pagination page={cond.page} size={cond.size} totalCnt={data.totalCnt} onChange={change} />}
        </div>
      </div>

      {openId && (
        <DetailPanel key={openId} companyId={companyId} dlvReqId={openId} busy={busy} onClose={() => setOpenId(null)}
          onAccept={async (r) => { await accept([r]); setOpenId(null); }} />
      )}
    </>
  );
}

/** 요청 상세 — 품목·메모·상태 이력. 취소·반품은 상세 화면에서 합니다 */
function DetailPanel({ companyId, dlvReqId, busy, onClose, onAccept }) {
  const [d, setD] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    let alive = true;
    getDetail(companyId, dlvReqId)
      .then((r) => { if (alive) setD(r); })
      .catch((e) => { if (alive) setError(e.message || '요청을 불러오지 못했습니다.'); });
    return () => { alive = false; };
  }, [companyId, dlvReqId]);
  const r = d?.req;
  return (
    <SlidePanel open title={r ? `배송 요청 ${r.slipDispNo}` : '배송 요청'} onClose={onClose}
      footer={r?.dlvStsCd === 'REQUESTED' ? <Button onClick={() => onAccept(r)} disabled={busy}>{busy ? '접수 중…' : '접수'}</Button> : null}>
      {error && <p className={styles.error} role="alert">{error}</p>}
      {r && (
        <div className={styles.detail}>
          <div className={styles.inline}><StsChip cd={r.dlvStsCd} /><TypeBadge cd={r.dlvTypeCd} />{r.lateYn === 'Y' && <span className={styles.late}>마감 후</span>}</div>
          <dl className={styles.dl}>
            <dt>배송일자</dt><dd>{r.dlvDt}</dd>
            <dt>출발</dt><dd>{r.fromPartnerNm}</dd>
            <dt>도착</dt><dd>{r.toPartnerNm}</dd>
            <dt>봉투</dt><dd><Bags items={r.items} /></dd>
            <dt>종류</dt><dd>{productsOf(r)}</dd>
            <dt>메모</dt><dd className={styles.memo}>{r.reqMemo || '-'}</dd>
            <dt>요청</dt><dd>{SIDE_NM[r.reqSideCd] ?? '-'} · {r.reqUserDispNm ?? '-'}</dd>
            {r.driverUserNm && <><dt>기사</dt><dd>{r.driverUserNm}</dd></>}
            {r.dlvStsCd === 'CANCELED' && <><dt>취소 사유</dt><dd className={styles.memo}>{r.cancelReason || '-'}</dd></>}
          </dl>
          <h3 className={styles.h3}>상태 이력</h3>
          <ol className={styles.logs}>
            {d.logs.map((l) => (
              <li key={l.dlvStsLogId}>
                <div className={styles.inline}><StsChip cd={l.afterStsCd} /><span>{l.regDt.slice(5, 16)}</span><span className={styles.caption}>{l.regUserDispNm ?? '시스템'}</span></div>
                {l.stsMemo && <p className={styles.caption}>{l.stsMemo}</p>}
              </li>
            ))}
          </ol>
          <Link className={styles.link} to={`${DLV_REQUEST_DTL_PATH}?companyId=${companyId}&dlvReqId=${r.dlvReqId}`}>{r.cancelableYn === 'Y' ? '전체 보기·취소' : '전체 보기'}</Link>
        </div>
      )}
    </SlidePanel>
  );
}
