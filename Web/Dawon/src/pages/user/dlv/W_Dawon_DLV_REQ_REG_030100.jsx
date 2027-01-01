// W_Dawon_DLV_REQ_REG_030100 — 배송·반품 요청 등록 (WEB 일반 사용자, 2026-12-26, D-39)
// 거래별 MD: docs/Web/Dawon/W_Dawon_DLV_REQ_REG_030100 (배송·반품 요청 등록).md
// 거래처 직원이나 업체 사장·관리자(대신 등록)가 약속어 또는 직접 입력으로 오늘 배송·매입·반품을 요청하고, 날짜로 조회합니다(D-45).
// 구매점이 올린 매입은 판매점이 상세 화면에서 확인한 뒤 배송사가 접수합니다.
// 왼쪽에 입력·최근 등록, 오른쪽에 확인 카드를 둡니다. 카드에서 확정해야 등록됩니다(자동 등록 없음, D-06).
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { IconArrowBackUp, IconArrowRight, IconX } from '@tabler/icons-react';
import Card from '../../../components/common/Card.jsx';
import Button from '../../../components/common/Button.jsx';
import EmptyState from '../../../components/common/EmptyState.jsx';
import { useAuth } from '../../../router/useAuth.js';
import { DLV_REQUEST_DTL_PATH, DLV_REQUEST_PATH, DLV_REQUEST_REG_PATH, INVITE_INBOX_PATH, LOGIN_PATH } from '../../../router/paths.js';
import { getCompanies, getInit, getInquiry, getRecent, getWaiting, postParse, postRequest, putReject } from '../../../api/W_Dawon_DLV_REQ_REG_030100.api.js';
import styles from './W_Dawon_DLV_REQ_REG_030100.module.css';

const SIZES = ['L', 'M', 'S'];
const BAG_NM = { L: '대', M: '중', S: '소' };
const PRODUCT_NM = { CLOTHES: '의류', WOMEN: '여성의류', MEN: '남성의류', KIDS: '아동복', SHOES: '신발', BAG: '가방', ACC: '잡화', ETC: '기타' };
const TYPE_NM = { DELIVERY: '배송', PURCHASE: '매입', RETURN: '반품' };
const PARTNER_TYPE_NM = { RETAIL: '구매점(소매점)', WHOLESALE: '판매점(도매점)' };
const WAIT_POLL_MS = 30000;
const STS = {
  WAIT_SELLER: ['판매점 확인 대기', 'stsWait'], REQUESTED: ['요청', 'stsRequested'], ACCEPTED: ['접수', 'stsAccepted'], ASSIGNED: ['배차', 'stsAssigned'],
  PICKED_UP: ['수거', 'stsPicked'], DELIVERED: ['배송 완료', 'stsDelivered'], CANCELED: ['취소', 'stsCanceled'],
};
const NOT_ACTIVE = { PENDING: '승인 대기 중인 업체입니다. 승인되면 배송을 요청할 수 있습니다.', SUSPENDED: '정지된 업체입니다. 배송을 요청할 수 없습니다.' };
const TEXT_MAX = 2000;
const MEMO_MAX = 200;
const len = (s) => [...s].length;

function BagBadges({ items }) {
  return <span className={styles.bags}>{items.map((i) => <span key={i.bagSizeCd} className={styles.bag}>{BAG_NM[i.bagSizeCd]} <b>{i.qty}</b></span>)}</span>;
}
function StsChip({ cd }) {
  const [nm, cls] = STS[cd] ?? [cd, 'stsRequested'];
  return <span className={`${styles.sts} ${styles[cls]}`}>{nm}</span>;
}
function TypeBadge({ cd }) {
  const Icon = cd === 'RETURN' ? IconArrowBackUp : IconArrowRight;
  return <span className={styles.typeBadge}><Icon size={12} aria-hidden="true" /> {TYPE_NM[cd]}</span>;
}

/** 유형에 맞는 출발·도착 거래처 유형 */
const sideTypes = (dlvTypeCd) => (dlvTypeCd === 'RETURN' ? { from: 'RETAIL', to: 'WHOLESALE' } : { from: 'WHOLESALE', to: 'RETAIL' });

/** 고를 수 있는 유형 — 판매점은 배송, 구매점은 매입, 업체 관리자와 양쪽 거래처를 가진 사람은 모두 */
function typesOf(info) {
  const kinds = new Set(info.myPartners.map((p) => p.partnerTypeCd));
  if (info.managerYn === 'Y' || kinds.size !== 1) return ['DELIVERY', 'PURCHASE', 'RETURN'];
  return [kinds.has('RETAIL') ? 'PURCHASE' : 'DELIVERY', 'RETURN'];
}

/** 고를 수 있는 거래처 — 거래처 직원이 한쪽 유형만 가지면 그 유형 자리는 내 거래처만 */
function optionsOf(info, typeCd) {
  const mine = info.myPartners.filter((p) => p.partnerTypeCd === typeCd);
  if (info.managerYn !== 'Y' && mine.length && mine.length === info.myPartners.length) return mine;
  return info.partners.filter((p) => p.partnerTypeCd === typeCd);
}

let keySeq = 0;
/** 확인 카드 1장의 화면 상태 — src: 분석 카드, 최근 등록, 또는 빈 값(직접 입력) */
function makeCard(info, src = {}) {
  const usable = typesOf(info);
  const dlvTypeCd = usable.includes(src.dlvTypeCd) ? src.dlvTypeCd : usable[0];
  const types = sideTypes(dlvTypeCd);
  const pick = (partnerId, typeCd) => {
    const opts = optionsOf(info, typeCd);
    if (partnerId) return opts.some((p) => p.partnerId === partnerId) ? partnerId : '';
    return opts.length === 1 && info.managerYn !== 'Y' ? opts[0].partnerId : '';
  };
  keySeq += 1;
  return {
    key: `c${keySeq}`,
    parseLogId: src.parseLogId ?? null,
    org: src.org ?? null, // 반품할 원 배송 { dlvReqId, slipDispNo } — 있으면 유형·구간을 바꿀 수 없습니다
    rawLine: src.rawLine ?? null,
    fromPartner: src.fromPartner ?? null,
    toPartner: src.toPartner ?? null,
    timeIgnored: (src.warnings ?? []).includes('TIME_IGNORED'),
    swapped: (src.warnings ?? []).includes('SWAPPED'),
    v: {
      dlvTypeCd,
      fromPartnerId: pick(src.fromPartner?.partnerId ?? src.fromPartnerId, types.from),
      toPartnerId: pick(src.toPartner?.partnerId ?? src.toPartnerId, types.to),
      items: Object.fromEntries(SIZES.map((s) => [s, src.items?.find((i) => i.bagSizeCd === s)?.qty ?? ''])),
      products: src.products?.length ? src.products : ['ETC'],
      memo: src.memo ?? '',
    },
    dups: src.duplicates ?? [],
    dupAction: '',
    dupTarget: '',
    dupReason: '',
    learn: false,
    busy: false,
    err: '',
  };
}
const itemsOf = (c) => SIZES.filter((s) => Number(c.v.items[s]) > 0).map((s) => ({ bagSizeCd: s, qty: Number(c.v.items[s]) }));
const isReady = (c) => !!c.v.fromPartnerId && !!c.v.toPartnerId && itemsOf(c).length > 0
  && (!c.dups.length || (c.dupAction === 'SAME' && !!c.dupTarget) || (c.dupAction === 'ADD' && len(c.dupReason.trim()) >= 2));

export default function W_Dawon_DLV_REQ_REG_030100() {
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
      <EmptyState title="로그인이 필요합니다" description="배송을 요청하려면 로그인해 주세요."
        action={<Button onClick={() => navigate(LOGIN_PATH, { state: { returnTo: DLV_REQUEST_REG_PATH } })}>로그인</Button>} />
    );
  }
  if (!companies) {
    return error ? <EmptyState symbol="noWay" title={error} action={<Button variant="secondary" onClick={loadCompanies}>다시 불러오기</Button>} /> : null;
  }
  if (!companies.length) {
    return (
      <EmptyState symbol="noTalk" title="배송을 요청할 수 있는 업체가 없어요" description="배송업체가 보낸 거래처 초대를 수락하면 배송을 요청할 수 있습니다."
        action={<Button variant="secondary" onClick={() => navigate(INVITE_INBOX_PATH)}>받은 초대 보기</Button>} />
    );
  }
  const wanted = params.get('companyId');
  const company = companies.find((c) => c.companyId === wanted) ?? (wanted ? null : companies.find((c) => c.companyStsCd === 'ACTIVE') ?? companies[0]);
  if (!company) {
    return (
      <EmptyState symbol="noWay" title="이 배송업체에 배송을 요청할 수 없습니다"
        action={<Button variant="secondary" onClick={() => navigate(DLV_REQUEST_REG_PATH, { replace: true })}>내 업체 보기</Button>} />
    );
  }
  return (
    <div className={styles.page}>
      <div className={styles.topRow}>
        <div>
          <h1 className={styles.title}>배송 요청</h1>
          <p className={styles.caption}>{company.companyNm}{company.managerYn === 'Y' ? ' · 대신 등록' : ''}</p>
        </div>
        <div className={styles.topRight}>
          {companies.length > 1 && (
            <select className={styles.input} aria-label="배송업체 선택" value={company.companyId} onChange={(e) => navigate(`${DLV_REQUEST_REG_PATH}?companyId=${e.target.value}`)}>
              {companies.map((c) => <option key={c.companyId} value={c.companyId}>{c.companyNm}</option>)}
            </select>
          )}
          {company.managerYn === 'Y' && <Button size="sm" variant="secondary" onClick={() => navigate(`${DLV_REQUEST_PATH}?companyId=${company.companyId}`)}>요청 목록</Button>}
        </div>
      </div>
      {company.companyStsCd === 'ACTIVE'
        ? <RequestDesk key={company.companyId} companyId={company.companyId} />
        : <p className={styles.band} role="status">{NOT_ACTIVE[company.companyStsCd]}</p>}
    </div>
  );
}

/** 한 업체의 요청 작업대 — 업체를 바꾸면 새로 만듭니다 */
function RequestDesk({ companyId }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [info, setInfo] = useState(null);
  const [recent, setRecent] = useState([]);
  const [error, setError] = useState('');
  const [sender, setSender] = useState('');
  const [text, setText] = useState('');
  const [parsing, setParsing] = useState(false);
  const [parseMsg, setParseMsg] = useState('');
  const [cards, setCards] = useState([]);
  const [cancels, setCancels] = useState([]);
  const [done, setDone] = useState([]); // 등록 결과 문구
  const [allBusy, setAllBusy] = useState(false);
  const [waiting, setWaiting] = useState([]); // 판매점이 확인할 매입
  const [inquiry, setInquiry] = useState(null); // 조회 결과
  const [inqForm, setInqForm] = useState(null); // { inquiryDt, dlvTypeCd }
  const [inqErr, setInqErr] = useState('');
  const alive = useRef(true);
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);

  const loadRecent = useCallback(async () => {
    // 최근 등록을 못 불러와도 요청은 할 수 있으므로 오류는 띄우지 않습니다
    try { const d = await getRecent(companyId); if (alive.current) setRecent(d.list); } catch { /* 무시 */ }
  }, [companyId]);
  const loadWaiting = useCallback(async () => {
    try { const d = await getWaiting(companyId); if (alive.current) setWaiting(d.list); } catch { /* 다음 확인 때 다시 */ }
  }, [companyId]);
  useEffect(() => {
    loadWaiting();
    const t = setInterval(() => { if (document.visibilityState === 'visible') loadWaiting(); }, WAIT_POLL_MS);
    return () => clearInterval(t);
  }, [loadWaiting]);
  const load = useCallback(async () => {
    setError('');
    try {
      const d = await getInit(companyId);
      if (!alive.current) return;
      setInfo(d);
      setInqForm({ inquiryDt: d.today, dlvTypeCd: '' });
      if (d.managerYn !== 'Y' && d.myPartners.length === 1) setSender(d.myPartners[0].partnerId);
      loadRecent();
    } catch (e) {
      if (alive.current) setError(e.message || '배송 요청 정보를 불러오지 못했습니다.');
    }
  }, [companyId, loadRecent]);
  useEffect(() => { load(); }, [load]);

  // 상세 화면의 "반품 요청"으로 들어오면 반대 방향 카드를 미리 채웁니다. 새로 고침 때 또 생기지 않게 state 는 바로 비웁니다
  const returnOf = location.state?.returnOf;
  useEffect(() => {
    if (!info || !returnOf) return;
    const { dlvReqId, slipDispNo, ...rest } = returnOf;
    setCards((prev) => (prev.some((c) => c.org?.dlvReqId === dlvReqId) ? prev : [...prev, makeCard(info, { ...rest, dlvTypeCd: 'RETURN', org: { dlvReqId, slipDispNo } })]));
    navigate(`${location.pathname}${location.search}`, { replace: true, state: null });
  }, [info, returnOf, navigate, location.pathname, location.search]);

  if (!info) {
    return error ? <EmptyState symbol="noWay" title={error} action={<Button variant="secondary" onClick={load}>다시 불러오기</Button>} /> : null;
  }

  const patch = (key, next) => setCards((prev) => prev.map((c) => (c.key === key ? { ...c, ...next } : c)));
  const patchV = (c, next) => {
    const v = { ...c.v, ...next };
    // 구간이나 유형이 바뀌면 앞서 본 중복 안내는 맞지 않으므로 지웁니다. 서버가 등록할 때 다시 확인합니다
    const moved = ['dlvTypeCd', 'fromPartnerId', 'toPartnerId'].some((k) => v[k] !== c.v[k]);
    patch(c.key, { v, err: '', ...(moved ? { dups: [], dupAction: '', dupTarget: '', dupReason: '' } : {}) });
  };
  const showInquiry = (d) => {
    setInqForm({ inquiryDt: d.inquiryDt, dlvTypeCd: d.dlvTypeCd ?? '' });
    setInqErr(d.rangeErrorYn === 'Y' ? '조회는 오늘부터 3개월 전까지 할 수 있습니다.' : '');
    setInquiry(d.rangeErrorYn === 'Y' ? null : d);
  };
  const search = async () => {
    setInqErr('');
    try {
      const d = await getInquiry(companyId, inqForm);
      if (alive.current) showInquiry(d);
    } catch (e) {
      if (alive.current) { setInquiry(null); setInqErr(e.message || '조회하지 못했습니다.'); }
    }
  };
  const addCard = (src) => { setDone([]); setCards((prev) => [...prev, makeCard(info, src)]); };

  const analyze = async () => {
    if (parsing || !text.trim()) return;
    setParsing(true);
    setParseMsg('');
    setDone([]);
    try {
      const d = await postParse(companyId, { rawText: text, senderPartnerId: sender || undefined });
      if (!alive.current) return;
      if (d.detectedYn !== 'Y') {
        setParseMsg('배송 내용을 읽지 못했습니다. 예시처럼 다시 쓰거나 직접 입력해 주세요.');
        return;
      }
      const lines = text.split(/\r?\n/).filter((l) => l.trim()).length;
      if (d.cards.length < lines) setParseMsg(`${lines}줄 가운데 ${d.cards.length}줄만 읽었습니다. 빠진 줄이 없는지 확인해 주세요.`);
      else setText('');
      setCards((prev) => [...prev, ...d.cards.filter((c) => !['CANCEL', 'INQUIRY'].includes(c.actionCd)).map((c) => makeCard(info, c))]);
      setCancels(d.cards.filter((c) => c.actionCd === 'CANCEL'));
      const inq = d.cards.findLast((c) => c.actionCd === 'INQUIRY');
      if (inq) showInquiry(inq);
    } catch (e) {
      if (alive.current) setParseMsg(e.message || '배송 내용을 읽지 못했습니다.');
    } finally {
      if (alive.current) setParsing(false);
    }
  };

  /** 카드 1장 등록 — 성공하면 true */
  const register = async (c) => {
    patch(c.key, { busy: true, err: '' });
    try {
      const d = await postRequest(companyId, {
        parseLogId: c.parseLogId ?? undefined,
        orgDlvReqId: c.org?.dlvReqId,
        dlvTypeCd: c.v.dlvTypeCd, fromPartnerId: c.v.fromPartnerId, toPartnerId: c.v.toPartnerId,
        items: itemsOf(c), products: c.v.products, memo: c.v.memo.trim() || null,
        learnYn: c.learn ? 'Y' : 'N',
        dupActionCd: c.dups.length ? c.dupAction : undefined,
        dupDlvReqId: c.dupAction === 'SAME' ? c.dupTarget : undefined,
        dupReason: c.dupAction === 'ADD' ? c.dupReason.trim() : undefined,
      });
      if (!alive.current) return true;
      const msg = d.sameYn === 'Y'
        ? `${d.slipDispNo} 요청과 같은 건으로 확인했습니다. 새로 등록하지 않았습니다.`
        : `${d.slipDispNo} ${TYPE_NM[d.dlvTypeCd]} 요청을 등록했습니다.${d.lateYn === 'Y' ? ' (마감 후 요청)' : ''}${d.dlvStsCd === 'WAIT_SELLER' ? ' 판매점이 확인하면 배송사가 접수합니다.' : ''}`;
      setDone((prev) => [...prev, msg]);
      setCards((prev) => prev.filter((x) => x.key !== c.key));
      return true;
    } catch (e) {
      if (!alive.current) return false;
      const dup = e.detailCd === 'DUPLICATE' && Array.isArray(e.data?.duplicates);
      patch(c.key, { busy: false, err: e.message || '등록하지 못했습니다.', ...(dup ? { dups: e.data.duplicates, dupAction: '', dupTarget: '' } : {}) });
      return false;
    }
  };
  const registerOne = async (c) => { setDone([]); if (await register(c)) loadRecent(); };
  const registerAll = async () => {
    setAllBusy(true);
    setDone([]);
    // 한 건씩 차례로 — 한 건이 막혀도 나머지는 등록하고, 막힌 카드는 이유와 함께 남깁니다
    for (const c of cards.filter(isReady)) await register(c);
    if (alive.current) { setAllBusy(false); loadRecent(); }
  };
  const drop = (c) => {
    setCards((prev) => prev.filter((x) => x.key !== c.key));
    if (c.parseLogId) putReject(companyId, c.parseLogId).catch(() => {}); // 이미 처리된 카드여도 화면에서는 닫습니다
  };

  const manager = info.managerYn === 'Y';
  const senderOptions = manager ? info.partners : info.myPartners;
  const readyCnt = cards.filter(isReady).length;
  const buyer = typesOf(info)[0] === 'PURCHASE';

  return (
    <div className={styles.desk}>
      <div className={styles.left}>
        <Card className={styles.block}>
          {senderOptions.length > 1 || manager ? (
            <label className={styles.field}>
              <span>요청 거래처{manager ? ' (선택)' : ''}</span>
              <select className={styles.input} value={sender} onChange={(e) => setSender(e.target.value)}>
                <option value="">{manager ? '정하지 않음' : '고르세요'}</option>
                {senderOptions.map((p) => <option key={p.partnerId} value={p.partnerId}>{p.partnerNm} · {PARTNER_TYPE_NM[p.partnerTypeCd]}</option>)}
              </select>
            </label>
          ) : (
            <p className={styles.mine}><span className={styles.caption}>내 거래처</span> {info.myPartners[0]?.partnerNm} · {PARTNER_TYPE_NM[info.myPartners[0]?.partnerTypeCd]}</p>
          )}
          <label className={styles.field}>
            <span className={styles.between}>배송 내용 <span>{len(text)}/{TEXT_MAX}</span></span>
            <textarea className={styles.textarea} rows={5} value={text} maxLength={TEXT_MAX} placeholder={'동대문A>강남슈즈>대2 중1>신발'}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); analyze(); } }} />
          </label>
          {parseMsg && <p className={styles.warn} role="alert">{parseMsg}</p>}
          <div className={styles.buttons}>
            <Button size="sm" onClick={analyze} disabled={parsing || !text.trim()}>{parsing ? '읽는 중…' : '내용 읽기'}</Button>
            <Button size="sm" variant="secondary" onClick={() => addCard()}>직접 입력</Button>
          </div>
          <div className={styles.help}>
            <p className={styles.helpTitle}>이렇게 써 주세요</p>
            <p className={styles.helpLine}>출발 &gt; 도착 &gt; 봉투 수량 &gt; 종류 #메모</p>
            {!buyer && <p className={styles.helpLine}><b>배송</b> 1.동대문A&gt;강남슈즈&gt;대2 중1&gt;신발</p>}
            {(buyer || manager) && <p className={styles.helpLine}><b>매입</b> 4.동대문A&gt;강남슈즈&gt;대2&gt;신발 — 구매점이 판매점에 요청</p>}
            <p className={styles.helpLine}><b>반품</b> 3.강남슈즈&gt;동대문A&gt;소1&gt;신발 #불량</p>
            <p className={styles.helpLine}><b>조회</b> 5. 또는 조회 12/26 · <b>취소</b> 2.0015</p>
            <p className={styles.helpLine}>한 줄에 한 건, 줄바꿈은 Shift+Enter. 오늘 배송만 됩니다.</p>
          </div>
        </Card>

        <Card className={styles.block}>
          <h2 className={styles.h2}>등록 조회</h2>
          <div className={styles.inqForm}>
            <label className={styles.field}><span>등록한 날짜</span>
              <input type="date" className={styles.input} value={inqForm?.inquiryDt ?? ''} max={info.today} onChange={(e) => setInqForm((p) => ({ ...p, inquiryDt: e.target.value }))} /></label>
            <label className={styles.field}><span>유형</span>
              <select className={styles.input} value={inqForm?.dlvTypeCd ?? ''} onChange={(e) => setInqForm((p) => ({ ...p, dlvTypeCd: e.target.value }))}>
                <option value="">전체</option>
                {Object.entries(TYPE_NM).map(([k, nm]) => <option key={k} value={k}>{nm}</option>)}
              </select></label>
            <Button size="sm" variant="secondary" onClick={search} disabled={!inqForm?.inquiryDt}>조회</Button>
          </div>
          {inqErr && <p className={styles.error} role="alert">{inqErr}</p>}
        </Card>

        <Card className={styles.block}>
          <h2 className={styles.h2}>최근 등록</h2>
          {!recent.length && <p className={styles.caption}>아직 등록한 요청이 없습니다.</p>}
          <ul className={styles.recent}>
            {recent.map((r) => (
              <li key={r.dlvReqId}>
                <div className={styles.recentHead}><Link className={styles.link} to={`${DLV_REQUEST_DTL_PATH}?companyId=${companyId}&dlvReqId=${r.dlvReqId}`}>{r.slipDispNo}</Link><TypeBadge cd={r.dlvTypeCd} /><StsChip cd={r.dlvStsCd} />
                  <button type="button" className={styles.again} onClick={() => addCard({ ...r, memo: r.memo ?? '' })}>다시 쓰기</button>
                </div>
                <p className={styles.caption}>{r.fromPartnerNm} → {r.toPartnerNm} · {r.items.map((i) => `${BAG_NM[i.bagSizeCd]}${i.qty}`).join(' ')}</p>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <div className={styles.right}>
        {waiting.length > 0 && (
          <Card className={styles.block}>
            <h2 className={styles.h2}>확인할 매입 요청 {waiting.length}건</h2>
            <p className={styles.caption}>구매점이 요청했습니다. 판매점이 확인해야 배송사가 접수합니다.</p>
            <RequestRows companyId={companyId} rows={waiting} action="확인하기" />
          </Card>
        )}
        {inquiry && <InquiryCard companyId={companyId} d={inquiry} manager={manager} onClose={() => setInquiry(null)} />}
        {info.lateYn === 'Y' && <p className={styles.band} role="status">접수 마감 시각({info.company.cutoffTm})이 지났습니다. 오늘 요청으로 받고 &quot;마감 후 요청&quot;으로 표시합니다.</p>}
        {done.length > 0 && <div className={styles.done} role="status">{done.map((t) => <p key={t}>{t}</p>)}</div>}
        {cancels.map((c, i) => <CancelNote key={`${c.slipDispNo}-${i}`} companyId={companyId} card={c} onClose={() => setCancels((prev) => prev.filter((x) => x !== c))} />)}
        {cards.map((c) => (
          <RequestCard key={c.key} c={c} info={info} disabled={c.busy || allBusy} onPatch={(n) => patch(c.key, n)} onValue={(n) => patchV(c, n)}
            onRegister={() => registerOne(c)} onDrop={() => drop(c)} />
        ))}
        {!cards.length && !cancels.length && !done.length && !inquiry && !waiting.length && (
          <Card className={styles.empty}>
            <p className={styles.emptyTitle}>확인할 요청이 없습니다</p>
            <p className={styles.caption}>왼쪽에 배송 내용을 쓰거나 &quot;직접 입력&quot;을 누르면 여기서 확인하고 등록합니다.</p>
          </Card>
        )}
        {cards.length > 1 && (
          <div className={styles.allRow}>
            <span className={styles.caption}>{cards.length}건 가운데 {readyCnt}건 등록 가능</span>
            <Button onClick={registerAll} disabled={allBusy || !readyCnt || cards.some((c) => c.busy)}>{allBusy ? '등록 중…' : `${readyCnt}건 모두 등록`}</Button>
          </div>
        )}
      </div>
    </div>
  );
}

/** 요청 줄 목록 — 확인할 매입, 조회 결과 */
function RequestRows({ companyId, rows, action }) {
  return (
    <ul className={styles.recent}>
      {rows.map((r) => {
        const to = `${DLV_REQUEST_DTL_PATH}?companyId=${companyId}&dlvReqId=${r.dlvReqId}`;
        return (
          <li key={r.dlvReqId} className={styles.reqRow}>
            <div className={styles.reqMain}>
              <div className={styles.recentHead}>{action ? <b>{r.slipDispNo}</b> : <Link className={styles.link} to={to}>{r.slipDispNo}</Link>}<TypeBadge cd={r.dlvTypeCd} /><StsChip cd={r.dlvStsCd} /></div>
              <p className={styles.body}>{r.fromPartnerNm} → {r.toPartnerNm}</p>
              <p className={styles.caption}>{r.reqUserDispNm ?? '-'} · {r.regDt.slice(11, 16)} 등록</p>
            </div>
            <BagBadges items={r.items} />
            {action && <Link className={styles.rowAction} to={to}>{action}</Link>}
          </li>
        );
      })}
    </ul>
  );
}

/** 조회 결과 (D-45) — 유형별 합계(취소 제외)와 목록 */
function InquiryCard({ companyId, d, manager, onClose }) {
  return (
    <section className={styles.card} aria-label="조회 결과">
      <header className={styles.cardHead}>
        <h2 className={styles.h2}>{d.inquiryDt.slice(5).replace('-', '월 ')}일 등록 내역</h2>
        <span className={styles.caption}>{manager ? '업체 전체' : '내 거래처'}{d.dlvTypeCd ? ` · ${TYPE_NM[d.dlvTypeCd]}` : ''}</span>
        <button type="button" className={styles.iconButton} aria-label="조회 결과 닫기" onClick={onClose}><IconX size={18} aria-hidden="true" /></button>
      </header>
      <div className={styles.sums}>
        {d.sums.filter((s) => !d.dlvTypeCd || s.dlvTypeCd === d.dlvTypeCd).map((s) => <span key={s.dlvTypeCd}>{TYPE_NM[s.dlvTypeCd]} <b>{s.reqCnt}</b>건 · 봉투 <b>{s.bagQty}</b></span>)}
      </div>
      {d.list.length ? <RequestRows companyId={companyId} rows={d.list} /> : <p className={styles.caption}>이날 등록한 요청이 없습니다.</p>}
      {d.list.length === 200 && <p className={styles.caption}>최근 200건까지만 보여 줍니다. 유형을 골라 좁혀 주세요.</p>}
    </section>
  );
}

function RequestCard({ c, info, disabled, onPatch, onValue, onRegister, onDrop }) {
  const { v } = c;
  const types = sideTypes(v.dlvTypeCd);
  const items = itemsOf(c);
  const manager = info.managerYn === 'Y';
  const partnerField = (label, key, typeCd, side) => {
    const opts = optionsOf(info, typeCd);
    const cands = (side?.candidates ?? []).filter((p) => opts.some((o) => o.partnerId === p.partnerId));
    return (
      <div className={styles.field}>
        <label className={styles.field}>
          <span>{label} · {PARTNER_TYPE_NM[typeCd]}</span>
          <select className={`${styles.input} ${v[key] ? '' : styles.need}`} value={v[key]} disabled={disabled || !!c.org} onChange={(e) => onValue({ [key]: e.target.value })}>
            <option value="">고르세요</option>
            {opts.map((p) => <option key={p.partnerId} value={p.partnerId}>{p.partnerNm}</option>)}
          </select>
        </label>
        {!v[key] && <span className={styles.needText}>확인 필요{side?.text ? ` — "${side.text}"` : ''}</span>}
        {!v[key] && cands.length > 0 && (
          <span className={styles.picks}>
            {cands.map((p) => <button type="button" key={p.partnerId} className={styles.pick} disabled={disabled} onClick={() => onValue({ [key]: p.partnerId })}>{p.partnerNm}</button>)}
          </span>
        )}
      </div>
    );
  };

  return (
    <section className={styles.card} aria-label={`${TYPE_NM[v.dlvTypeCd]} 요청 확인`}>
      <header className={styles.cardHead}>
        <h2 className={styles.h2}>{TYPE_NM[v.dlvTypeCd]} 요청 확인</h2>
        <span className={styles.caption}>오늘 {info.today.slice(5)}</span>
        <button type="button" className={styles.iconButton} aria-label="이 요청 제외" onClick={onDrop} disabled={disabled}><IconX size={18} aria-hidden="true" /></button>
      </header>
      {c.rawLine && <p className={styles.raw}>“{c.rawLine}”</p>}
      {c.org && <p className={styles.caption}>{c.org.slipDispNo} 배송의 반품입니다. 돌려보낼 봉투 수량을 확인해 주세요.</p>}
      {c.swapped && <p className={styles.caption}>유형에 맞게 출발과 도착을 바꿔 두었습니다. 맞는지 확인해 주세요.</p>}
      {c.timeIgnored && <p className={styles.caption}>입력한 날짜·시간은 쓰지 않고 오늘 배송으로 등록합니다.</p>}
      <div className={styles.seg} role="group" aria-label="유형">
        {typesOf(info).map((t) => (
          <button type="button" key={t} aria-pressed={v.dlvTypeCd === t} className={v.dlvTypeCd === t ? styles.segOn : ''} disabled={disabled || !!c.org}
            onClick={() => {
              if (t === v.dlvTypeCd) return;
              const flip = (t === 'RETURN') !== (v.dlvTypeCd === 'RETURN'); // 배송과 매입은 방향이 같습니다
              onValue({ dlvTypeCd: t, ...(flip ? { fromPartnerId: v.toPartnerId, toPartnerId: v.fromPartnerId } : {}) });
            }}>{TYPE_NM[t]}</button>
        ))}
      </div>
      <div className={styles.twoCol}>
        {partnerField('출발', 'fromPartnerId', types.from, c.fromPartner)}
        {partnerField('도착', 'toPartnerId', types.to, c.toPartner)}
      </div>
      <div className={styles.field}>
        <span>봉투 수량</span>
        <div className={styles.qtyRow}>
          {SIZES.map((s) => (
            <label key={s} className={styles.qty}>
              {BAG_NM[s]}
              <input className={`${styles.input} ${items.length ? '' : styles.need}`} inputMode="numeric" value={v.items[s]} disabled={disabled} aria-label={`${BAG_NM[s]} 봉투 수량`}
                onChange={(e) => onValue({ items: { ...v.items, [s]: e.target.value.replace(/\D/g, '').slice(0, 3) } })} />
            </label>
          ))}
        </div>
        {!items.length && <span className={styles.needText}>확인 필요 — 1~999</span>}
      </div>
      <div className={styles.field}>
        <span>종류 (5개까지)</span>
        <div className={styles.picks}>
          {Object.entries(PRODUCT_NM).map(([p, nm]) => {
            const on = v.products.includes(p);
            return (
              <button type="button" key={p} aria-pressed={on} className={`${styles.pick} ${on ? styles.pickOn : ''}`} disabled={disabled || (!on && v.products.length >= 5)}
                onClick={() => {
                  const next = on ? v.products.filter((x) => x !== p) : [...v.products.filter((x) => p !== 'ETC' && x !== 'ETC'), p];
                  onValue({ products: next.length ? next : ['ETC'] });
                }}>{nm}</button>
            );
          })}
        </div>
      </div>
      <label className={styles.field}>
        <span>메모</span>
        <input className={styles.input} value={v.memo} maxLength={MEMO_MAX} disabled={disabled} placeholder="예: 2층 뒷문" onChange={(e) => onValue({ memo: e.target.value })} />
      </label>

      {c.dups.length > 0 && (
        <div className={styles.dupBox} role="group" aria-label="같은 구간 요청 확인">
          <p className={styles.dupTitle}>오늘 같은 구간 요청이 이미 있습니다. 같은 건인지 골라 주세요.</p>
          {c.dups.map((d) => (
            <label key={d.dlvReqId} className={styles.dupRow}>
              <input type="radio" name={`dup-${c.key}`} disabled={disabled} checked={c.dupAction === 'SAME' && c.dupTarget === d.dlvReqId}
                onChange={() => onPatch({ dupAction: 'SAME', dupTarget: d.dlvReqId })} />
              <span>같은 건 <b>{d.slipDispNo}</b></span><TypeBadge cd={d.dlvTypeCd} /><BagBadges items={d.items} /><StsChip cd={d.dlvStsCd} />
              <span className={styles.caption}>{d.reqSideNm ?? '-'} · {d.reqUserDispNm ?? '-'} · {d.regDt?.slice(11, 16)}</span>
            </label>
          ))}
          <label className={styles.dupRow}>
            <input type="radio" name={`dup-${c.key}`} disabled={disabled} checked={c.dupAction === 'ADD'} onChange={() => onPatch({ dupAction: 'ADD', dupTarget: '' })} />
            <span>다른 요청이에요. 추가로 등록합니다.</span>
          </label>
          {c.dupAction === 'ADD' && (
            <input className={styles.input} value={c.dupReason} maxLength={100} disabled={disabled} placeholder="추가 요청 사유 (예: 오후 추가 주문)" aria-label="추가 요청 사유"
              onChange={(e) => onPatch({ dupReason: e.target.value })} />
          )}
        </div>
      )}
      {manager && c.parseLogId && (c.fromPartner?.text || c.toPartner?.text) && (
        <label className={styles.check}>
          <input type="checkbox" checked={c.learn} disabled={disabled} onChange={(e) => onPatch({ learn: e.target.checked })} />
          다음부터 이렇게 인식 (쓴 이름을 거래처 별칭으로 저장)
        </label>
      )}
      {c.err && <p className={styles.error} role="alert">{c.err}</p>}
      <footer className={styles.buttons}>
        <Button size="sm" onClick={onRegister} disabled={disabled || !isReady(c)}>{c.busy ? '등록 중…' : c.dups.length && c.dupAction === 'SAME' ? '같은 건으로 확인' : '요청 등록'}</Button>
        <Button size="sm" variant="secondary" onClick={onDrop} disabled={disabled}>제외</Button>
      </footer>
    </section>
  );
}

/** 취소 약속어 안내 — 취소는 상세 화면에서 합니다 */
function CancelNote({ companyId, card, onClose }) {
  const t = card.cancelTarget;
  return (
    <section className={styles.card} aria-label="취소 안내">
      <header className={styles.cardHead}>
        <h2 className={styles.h2}>취소 {card.slipDispNo}</h2>
        {t && <StsChip cd={t.dlvStsCd} />}
        <button type="button" className={styles.iconButton} aria-label="닫기" onClick={onClose}><IconX size={18} aria-hidden="true" /></button>
      </header>
      {!t && <p className={styles.error}>전표를 찾을 수 없습니다. 번호를 확인해 주세요.</p>}
      {t && <p className={styles.body}>{t.fromPartnerNm} → {t.toPartnerNm} {TYPE_NM[t.dlvTypeCd]} 요청입니다.</p>}
      {t && t.dlvStsCd !== 'CANCELED' && (
        <p className={styles.caption}>
          취소할 요청이 맞는지 확인한 뒤 상세 화면에서 취소해 주세요.{' '}
          <Link className={styles.link} to={`${DLV_REQUEST_DTL_PATH}?companyId=${companyId}&dlvReqId=${t.dlvReqId}`}>상세 보기</Link>
        </p>
      )}
    </section>
  );
}
