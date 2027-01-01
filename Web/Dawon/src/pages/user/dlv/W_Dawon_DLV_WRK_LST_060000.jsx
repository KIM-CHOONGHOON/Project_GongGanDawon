// W_Dawon_DLV_WRK_LST_060000 — 기사 배차 목록 (WEB 일반 사용자, 2026-12-26, D-42)
// 거래별 MD: docs/Web/Dawon/W_Dawon_DLV_WRK_LST_060000 (기사 배차 목록).md
// 기사가 오늘 맡은 요청을 갈 곳(수거는 출발지, 배송은 도착지)별로 보고 골라서 확인합니다. 사장·관리자는 직원을 골라 보고, 본인이 맡은 배송은 직접 확인합니다(D-46).
// "배송 알림 받기"를 켜면 배차·변경·취소를 이 기기의 푸시로 받습니다(D-49, public/sw.js).
// 확인 모달(W_Dawon_DLV_WRK_REG_060100)은 라우터가 Outlet 으로 띄우고, 고른 요청은 라우터 state 로 넘깁니다.
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, Outlet, useNavigate, useSearchParams } from 'react-router-dom';
import { IconArrowBackUp, IconArrowRight, IconBell, IconBellOff, IconMapPin, IconPhone, IconPhoto } from '@tabler/icons-react';
import Card from '../../../components/common/Card.jsx';
import Button from '../../../components/common/Button.jsx';
import EmptyState from '../../../components/common/EmptyState.jsx';
import { useAuth } from '../../../router/useAuth.js';
import { DLV_GROUP_PATH, DLV_REQUEST_DTL_PATH, DLV_WORK_PATH, DLV_WORK_REG_PATH, INVITE_INBOX_PATH, LOGIN_PATH } from '../../../router/paths.js';
import { getCompanies, getPush, getWorks, putPush } from '../../../api/W_Dawon_DLV_WRK_LST_060000.api.js';
import styles from './W_Dawon_DLV_WRK_LST_060000.module.css';

const REFRESH_MS = 30000;
const ROLE_NM = { OWNER: '사장', MANAGER: '관리자', DRIVER: '기사' };
const BAG_NM = { L: '대', M: '중', S: '소' };
const PRODUCT_NM = { CLOTHES: '의류', WOMEN: '여성의류', MEN: '남성의류', KIDS: '아동복', SHOES: '신발', BAG: '가방', ACC: '잡화', ETC: '기타' };
const TYPE_NM = { DELIVERY: '배송', PURCHASE: '매입', RETURN: '반품' };
// 단계: 상태, 갈 곳(from 출발지 / to 도착지)
const STEPS = {
  PICKUP: { nm: '수거할 곳', sts: 'ASSIGNED', side: 'from', action: '수거 확인', none: '수거할 배송이 없습니다.' },
  DELIVER: { nm: '배송할 곳', sts: 'PICKED_UP', side: 'to', action: '배송 완료 확인', none: '배송할 물건이 없습니다.' },
  DONE: { nm: '완료', sts: 'DELIVERED', side: 'to', none: '아직 배송 완료한 건이 없습니다.' },
};
const NOT_ACTIVE = { PENDING: '승인 대기 중인 업체입니다. 승인되면 배차 목록을 쓸 수 있습니다.', SUSPENDED: '정지된 업체입니다. 배차 목록을 쓸 수 없습니다.' };
const bagText = (rows) => {
  const sum = { L: 0, M: 0, S: 0 };
  for (const r of rows) for (const i of r.items) sum[i.bagSizeCd] += i.qty;
  return Object.entries(sum).filter(([, n]) => n).map(([k, n]) => `${BAG_NM[k]} ${n}`).join(' · ');
};

const pushSupported = () => window.isSecureContext && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const keyBytes = (b64) => Uint8Array.from(atob(b64.replaceAll('-', '+').replaceAll('_', '/')), (c) => c.charCodeAt(0));

/** 이 기기의 배송 알림(푸시) 켜기·끄기 — 서버에 푸시 키가 없으면 보이지 않습니다 */
function PushToggle() {
  const [info, setInfo] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    let dead = false;
    (async () => {
      try {
        const d = await getPush();
        let { pushYn } = d;
        // 서버에는 켜져 있어도 브라우저 쪽 구독이 끊겼으면 꺼짐으로 보여 다시 켜게 합니다
        if (pushYn === 'Y') {
          const reg = pushSupported() ? await navigator.serviceWorker.getRegistration() : null;
          if (!(await reg?.pushManager.getSubscription())) pushYn = 'N';
        }
        if (!dead) setInfo({ ...d, pushYn });
      } catch { /* 알림 상태를 몰라도 배차 목록은 쓸 수 있습니다 */ }
    })();
    return () => { dead = true; };
  }, []);
  if (!info?.publicKey) return null;
  if (!pushSupported()) return <span className={styles.caption}>이 브라우저는 배송 알림을 받을 수 없습니다. 문자나 화면으로 확인해 주세요.</span>;
  const on = info.pushYn === 'Y';
  const toggle = async () => {
    setBusy(true);
    setError('');
    try {
      if (on) {
        const reg = await navigator.serviceWorker.getRegistration();
        await (await reg?.pushManager.getSubscription())?.unsubscribe();
        setInfo({ ...info, ...(await putPush(null)) });
      } else {
        if ((await Notification.requestPermission()) !== 'granted') throw new Error('브라우저에서 알림을 허용해 주세요.');
        await navigator.serviceWorker.register('/sw.js');
        const reg = await navigator.serviceWorker.ready;
        const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes(info.publicKey) });
        setInfo({ ...info, ...(await putPush(sub.toJSON())) });
      }
    } catch (e) {
      setError(e.name === 'AbortError' ? '브라우저의 푸시 서비스에 연결하지 못했습니다.' : e.message || '알림 설정을 바꾸지 못했습니다.');
    } finally {
      setBusy(false);
    }
  };
  const Icon = on ? IconBell : IconBellOff;
  return (
    <span className={styles.inline}>
      {error && <span className={styles.pushError} role="alert">{error}</span>}
      <Button size="sm" variant="secondary" aria-pressed={on} onClick={toggle} disabled={busy}><Icon size={16} aria-hidden="true" /> {busy ? '설정 중…' : on ? '배송 알림 켜짐' : '배송 알림 받기'}</Button>
    </span>
  );
}

export default function W_Dawon_DLV_WRK_LST_060000() {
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
      <EmptyState title="로그인이 필요합니다" description="배차된 배송을 보려면 로그인해 주세요."
        action={<Button onClick={() => navigate(LOGIN_PATH, { state: { returnTo: DLV_WORK_PATH } })}>로그인</Button>} />
    );
  }
  if (!companies) {
    return error ? <EmptyState symbol="noWay" title={error} action={<Button variant="secondary" onClick={loadCompanies}>다시 불러오기</Button>} /> : null;
  }
  if (!companies.length) {
    return (
      <EmptyState symbol="noTalk" title="소속된 배송업체가 없어요" description="배송업체가 보낸 기사 초대를 수락하면 배차된 배송을 볼 수 있습니다."
        action={<Button variant="secondary" onClick={() => navigate(INVITE_INBOX_PATH)}>받은 초대 보기</Button>} />
    );
  }
  const wanted = params.get('companyId');
  const company = companies.find((c) => c.companyId === wanted) ?? (wanted ? null : companies[0]);
  if (!company) {
    return (
      <EmptyState symbol="noWay" title="소속된 배송업체가 아닙니다"
        action={<Button variant="secondary" onClick={() => navigate(DLV_WORK_PATH, { replace: true })}>내 업체 보기</Button>} />
    );
  }
  return (
    <div className={styles.page}>
      <div className={styles.topRow}>
        <div>
          <h1 className={styles.title}>기사 배차 목록</h1>
          {companies.length === 1 && <p className={styles.caption}>{company.companyNm} · {ROLE_NM[company.companyRoleCd]}</p>}
        </div>
        <div className={styles.inline}>
          <PushToggle />
          {companies.length > 1 && (
            <select className={styles.input} aria-label="배송업체 선택" value={company.companyId} onChange={(e) => navigate(`${DLV_WORK_PATH}?companyId=${e.target.value}`)}>
              {companies.map((c) => <option key={c.companyId} value={c.companyId}>{c.companyNm} ({ROLE_NM[c.companyRoleCd]})</option>)}
            </select>
          )}
          {company.companyRoleCd !== 'DRIVER' && <Button size="sm" variant="secondary" onClick={() => navigate(`${DLV_GROUP_PATH}?companyId=${company.companyId}`)}>묶음·배차</Button>}
        </div>
      </div>
      {company.companyStsCd === 'ACTIVE'
        ? <WorkBoard key={company.companyId} companyId={company.companyId} />
        : <p className={styles.band} role="status">{NOT_ACTIVE[company.companyStsCd]}</p>}
    </div>
  );
}

/** 한 업체의 배차 목록 — 업체를 바꾸면 새로 만듭니다 */
function WorkBoard({ companyId }) {
  const navigate = useNavigate();
  const [cond, setCond] = useState({ dlvDt: '', driverUserId: '' }); // dlvDt '' = 오늘
  const [step, setStep] = useState('PICKUP');
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [done, setDone] = useState('');
  const [picked, setPicked] = useState(() => new Set());
  const seq = useRef(0);

  const load = useCallback(async () => {
    seq.current += 1;
    const mine = seq.current;
    try {
      const d = await getWorks(companyId, cond);
      if (mine !== seq.current) return;
      setData(d);
      setError('');
      setPicked((prev) => new Set(d.requests.filter((r) => prev.has(r.dlvReqId)).map((r) => r.dlvReqId)));
    } catch (e) {
      if (mine === seq.current) setError(e.message || '배차 목록을 불러오지 못했습니다.');
    }
  }, [companyId, cond]);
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

  if (!data) return error ? <p className={styles.error} role="alert">{error}</p> : null;

  const search = `?companyId=${companyId}`;
  const canConfirm = data.canConfirmYn === 'Y';
  const S = STEPS[step];
  const rowsOf = (cd) => data.requests.filter((r) => r.dlvStsCd === STEPS[cd].sts);
  const rows = rowsOf(step);
  const chosen = rows.filter((r) => picked.has(r.dlvReqId));
  const total = data.requests.length;
  const pickedUp = total - rowsOf('PICKUP').length;
  // 갈 곳별로 모음 — 묶음 순서를 지킵니다
  const places = new Map();
  for (const r of rows) {
    const p = r[S.side];
    if (!places.has(p.partnerId)) places.set(p.partnerId, { ...p, rows: [] });
    places.get(p.partnerId).rows.push(r);
  }
  const change = (next) => { setDone(''); setPicked(new Set()); setCond((p) => ({ ...p, ...next })); };
  const setMany = (ids, on) => setPicked((prev) => { const n = new Set(prev); for (const id of ids) { if (on) n.add(id); else n.delete(id); } return n; });
  const openConfirm = (state) => { setDone(''); navigate(`${DLV_WORK_REG_PATH}${search}`, { state }); };
  const slim = (r) => ({ dlvReqId: r.dlvReqId, versionNo: r.versionNo, slipDispNo: r.slipDispNo, fromPartnerNm: r.from.partnerNm, toPartnerNm: r.to.partnerNm, items: r.items });

  return (
    <>
      <div className={styles.toolbar}>
        <input type="date" aria-label="배송일자" className={styles.input} value={data.dlvDt} onChange={(e) => { if (e.target.value) change({ dlvDt: e.target.value === data.today ? '' : e.target.value }); }} />
        {cond.dlvDt && <Button size="sm" variant="secondary" onClick={() => change({ dlvDt: '' })}>오늘</Button>}
        {data.drivers.length > 0 && (
          <select className={styles.input} aria-label="직원 선택" value={data.driverUserId ?? ''} onChange={(e) => change({ driverUserId: e.target.value })}>
            {data.drivers.map((d) => <option key={d.userId} value={d.userId}>{d.userNm}</option>)}
          </select>
        )}
        <span className={styles.caption}>수거 {pickedUp}/{total} · 배송 완료 {rowsOf('DONE').length}/{total}</span>
      </div>
      {data.past.length > 0 && (
        <p className={styles.band}>
          끝나지 않은 지난 배송이 있습니다.
          {data.past.map((p) => <button type="button" key={p.dlvDt} className={styles.linkButton} onClick={() => change({ dlvDt: p.dlvDt })}>{p.dlvDt.slice(5)} ({p.cnt}건)</button>)}
        </p>
      )}
      <div className={styles.tabs} role="group" aria-label="단계">
        {Object.entries(STEPS).map(([cd, s]) => (
          <button type="button" key={cd} aria-pressed={step === cd} className={step === cd ? styles.tabOn : ''} onClick={() => { setPicked(new Set()); setStep(cd); }}>{s.nm} <b>{rowsOf(cd).length}</b></button>
        ))}
      </div>
      {error && <p className={styles.error} role="alert">{error}</p>}
      {done && <p className={styles.done} role="status">{done}</p>}

      {[...places.values()].map((p) => {
        const ids = p.rows.map((r) => r.dlvReqId);
        const all = ids.every((id) => picked.has(id));
        return (
          <Card key={p.partnerId} className={styles.place}>
            <header className={styles.placeHead}>
              <div className={styles.placeInfo}>
                <h2 className={styles.h2}>{p.partnerNm}</h2>
                <span className={styles.caption}>{p.rows.length}건 · {bagText(p.rows)}</span>
              </div>
              {canConfirm && S.action && (
                <div className={styles.inline}>
                  {ids.length > 1 && <Button size="sm" variant="text" onClick={() => setMany(ids, !all)}>{all ? '선택 해제' : '모두 선택'}</Button>}
                  <Button size="sm" variant="secondary" onClick={() => openConfirm({ actionCd: step, items: p.rows.map(slim) })}>이곳 {S.action}</Button>
                </div>
              )}
            </header>
            <div className={styles.contact}>
              {p.telNo && <a className={styles.tel} href={`tel:${p.telNo.replace(/[^\d+]/g, '')}`}><IconPhone size={16} aria-hidden="true" /> {p.telNo}</a>}
              <span><IconMapPin size={16} aria-hidden="true" /> {[p.addr, p.addrDtl].filter(Boolean).join(' ') || '주소 없음'}</span>
            </div>
            {p.partnerMemo && <p className={styles.memo}>거래처 메모: {p.partnerMemo}</p>}
            <ul className={styles.list}>
              {p.rows.map((r) => {
                const Icon = r.dlvTypeCd === 'RETURN' ? IconArrowBackUp : IconArrowRight;
                return (
                  <li key={r.dlvReqId}>
                    {canConfirm && S.action && <input type="checkbox" aria-label={`${r.slipDispNo} 선택`} checked={picked.has(r.dlvReqId)} onChange={(e) => setMany([r.dlvReqId], e.target.checked)} />}
                    <Link className={styles.slip} to={`${DLV_REQUEST_DTL_PATH}${search}&dlvReqId=${r.dlvReqId}`}>{r.slipDispNo}</Link>
                    <span className={styles.badge}><Icon size={12} aria-hidden="true" /> {TYPE_NM[r.dlvTypeCd]}</span>
                    <span className={styles.route}>
                      {S.side === 'from' ? `도착 ${r.to.partnerNm}` : `출발 ${r.from.partnerNm}`}
                      {r.reqMemo && <span className={styles.caption}>메모: {r.reqMemo}</span>}
                    </span>
                    <span className={styles.bags}>{r.items.map((i) => <span key={i.bagSizeCd} className={styles.bag}>{BAG_NM[i.bagSizeCd]} <b>{i.qty}</b></span>)}</span>
                    <span className={styles.caption}>{r.products.map((x) => PRODUCT_NM[x] ?? x).join('·')}</span>
                    {r.groupNm && <span className={styles.caption}>{r.groupNm}</span>}
                    {r.photoCnt > 0 && <span className={styles.caption}><IconPhoto size={14} aria-hidden="true" /> 사진 {r.photoCnt}</span>}
                    {r.undoLogId && (
                      <Button size="sm" variant="text" onClick={() => openConfirm({ undo: { dlvStsLogId: r.undoLogId, slipDispNo: r.slipDispNo, dlvStsCd: r.dlvStsCd } })}>되돌리기</Button>
                    )}
                  </li>
                );
              })}
            </ul>
          </Card>
        );
      })}
      {!rows.length && <EmptyState symbol="noTalk" title={total ? S.none : !canConfirm && !data.drivers.length ? '배송을 맡을 직원이 없습니다.' : '배차된 배송이 없습니다.'} />}

      {chosen.length > 0 && (
        <div className={styles.actionBar}>
          <span><b>{chosen.length}건</b> 선택 · {bagText(chosen)}</span>
          <Button onClick={() => openConfirm({ actionCd: step, items: chosen.map(slim) })}>{S.action}</Button>
        </div>
      )}
      <Outlet context={{
        companyId,
        onClose: () => navigate(`${DLV_WORK_PATH}${search}`, { replace: true }),
        onDone: (msg) => { navigate(`${DLV_WORK_PATH}${search}`, { replace: true }); setPicked(new Set()); setDone(msg); load(); },
      }} />
    </>
  );
}
