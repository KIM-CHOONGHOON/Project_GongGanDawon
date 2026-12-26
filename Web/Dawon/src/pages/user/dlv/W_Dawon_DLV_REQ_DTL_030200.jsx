// W_Dawon_DLV_REQ_DTL_030200 — 배송 요청 상세·취소 (WEB 일반 사용자, 2026-12-26, D-43)
// 거래별 MD: docs/Web/Dawon/W_Dawon_DLV_REQ_DTL_030200 (배송 요청 상세·취소).md
// 업체 사장·관리자, 요청한 거래처, 배정 기사가 함께 쓰는 한 장짜리 화면입니다. 목록·등록·묶음·현황에서 링크로 들어옵니다.
// 주소: ?companyId=&dlvReqId= — 볼 수 있는지는 서버가 확인합니다.
import { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { IconArrowBackUp, IconArrowRight } from '@tabler/icons-react';
import Card from '../../../components/common/Card.jsx';
import Button from '../../../components/common/Button.jsx';
import EmptyState from '../../../components/common/EmptyState.jsx';
import Modal from '../../../components/common/Modal.jsx';
import { useAuth } from '../../../router/useAuth.js';
import { DLV_REQUEST_PATH, DLV_REQUEST_REG_PATH, DLV_WORK_PATH, LOGIN_PATH } from '../../../router/paths.js';
import { getDetail, putCancel } from '../../../api/W_Dawon_DLV_REQ_DTL_030200.api.js';
import styles from './W_Dawon_DLV_REQ_DTL_030200.module.css';

const BAG_NM = { L: '대', M: '중', S: '소' };
const PRODUCT_NM = { CLOTHES: '의류', WOMEN: '여성의류', MEN: '남성의류', KIDS: '아동복', SHOES: '신발', BAG: '가방', ACC: '잡화', ETC: '기타' };
const TYPE_NM = { DELIVERY: '배송', RETURN: '반품' };
const SIDE_NM = { RETAIL: '소매점', WHOLESALE: '도매점', COMPANY: '배송업체' };
const STS = {
  REQUESTED: ['요청', 'stsRequested'], ACCEPTED: ['접수', 'stsAccepted'], ASSIGNED: ['배차', 'stsAssigned'],
  PICKED_UP: ['수거', 'stsPicked'], DELIVERED: ['배송 완료', 'stsDelivered'], CANCELED: ['취소', 'stsCanceled'],
};
const BACK_PATH = { MANAGER: DLV_REQUEST_PATH, PARTNER: DLV_REQUEST_REG_PATH, DRIVER: DLV_WORK_PATH };
const len = (s) => [...s.trim()].length;

function StsChip({ cd }) {
  const [nm, cls] = STS[cd] ?? [cd, 'stsRequested'];
  return <span className={`${styles.sts} ${styles[cls]}`}>{nm}</span>;
}

export default function W_Dawon_DLV_REQ_DTL_030200() {
  const { ready, isLoggedIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [params] = useSearchParams();
  const companyId = params.get('companyId') ?? '';
  const dlvReqId = params.get('dlvReqId') ?? '';
  const [d, setD] = useState(null);
  const [error, setError] = useState('');
  const [done, setDone] = useState('');
  const [canceling, setCanceling] = useState(false);

  const load = useCallback(async () => {
    setError('');
    try {
      setD(await getDetail(companyId, dlvReqId));
    } catch (e) {
      setD(null);
      setError(e.message || '배송 요청을 불러오지 못했습니다.');
    }
  }, [companyId, dlvReqId]);
  useEffect(() => { if (isLoggedIn) load(); }, [isLoggedIn, load]);

  if (!ready) return null;
  if (!isLoggedIn) {
    return (
      <EmptyState title="로그인이 필요합니다" description="배송 요청을 보려면 로그인해 주세요."
        action={<Button onClick={() => navigate(LOGIN_PATH, { state: { returnTo: `${location.pathname}${location.search}` } })}>로그인</Button>} />
    );
  }
  if (error) return <EmptyState symbol="noWay" title={error} action={<Button variant="secondary" onClick={load}>다시 불러오기</Button>} />;
  if (!d) return null;

  const { req: r, logs } = d;
  const Icon = r.dlvTypeCd === 'RETURN' ? IconArrowBackUp : IconArrowRight;
  // 앱 안에서 들어왔으면 보던 화면으로, 주소로 바로 열었으면 역할에 맞는 목록으로
  const back = () => (location.key !== 'default' ? navigate(-1) : navigate(`${BACK_PATH[d.roleCd]}?companyId=${companyId}`));
  const makeReturn = () => navigate(`${DLV_REQUEST_REG_PATH}?companyId=${companyId}`, {
    state: { returnOf: { dlvReqId: r.dlvReqId, slipDispNo: r.slipDispNo, fromPartnerId: r.to.partnerId, toPartnerId: r.from.partnerId, items: r.items, products: r.products } },
  });
  const place = (nm, p) => (
    <section className={styles.place} aria-label={nm}>
      <span className={styles.caption}>{nm}</span>
      <b className={styles.placeNm}>{p.partnerNm}</b>
      {p.telNo && <a className={styles.tel} href={`tel:${p.telNo.replace(/[^\d+]/g, '')}`}>{p.telNo}</a>}
      {p.addr && <span className={styles.caption}>{[p.addr, p.addrDtl].filter(Boolean).join(' ')}</span>}
    </section>
  );

  return (
    <div className={styles.page}>
      <div className={styles.topRow}>
        <div className={styles.inline}>
          <h1 className={styles.title}>배송 요청 {r.slipDispNo}</h1>
          <StsChip cd={r.dlvStsCd} />
          <span className={styles.badge}><Icon size={12} aria-hidden="true" /> {TYPE_NM[r.dlvTypeCd]}</span>
        </div>
        <Button size="sm" variant="secondary" onClick={back}>돌아가기</Button>
      </div>
      {done && <p className={styles.done} role="status">{done}</p>}

      <Card className={styles.block}>
        <div className={styles.places}>{place('출발', r.from)}<IconArrowRight size={24} aria-hidden="true" />{place('도착', r.to)}</div>
        <dl className={styles.dl}>
          <dt>배송일자</dt><dd>{r.dlvDt}</dd>
          <dt>봉투</dt><dd className={styles.bags}>{r.items.map((i) => <span key={i.bagSizeCd} className={styles.bag}>{BAG_NM[i.bagSizeCd]} <b>{i.qty}</b></span>)}</dd>
          <dt>종류</dt><dd>{r.products.map((p) => PRODUCT_NM[p] ?? p).join('·')}</dd>
          <dt>메모</dt><dd className={styles.memo}>{r.reqMemo || '-'}</dd>
          <dt>요청</dt><dd>{SIDE_NM[r.reqSideCd] ?? '-'} · {r.reqUserDispNm ?? '-'} · {r.regDt.slice(5, 16)}</dd>
          {r.orgSlipDispNo && <><dt>원 배송</dt><dd>{r.orgSlipDispNo}</dd></>}
          {r.groupNm && <><dt>묶음</dt><dd>{r.groupNm}</dd></>}
          {r.driverUserNm && <><dt>기사</dt><dd>{r.driverUserNm}{r.vehicleNo ? ` · ${r.vehicleNo}` : ''}</dd></>}
          {r.dlvStsCd === 'CANCELED' && <><dt>취소 사유</dt><dd className={styles.memo}>{r.cancelReason || '-'}</dd></>}
        </dl>
      </Card>

      <Card className={styles.block}>
        <h2 className={styles.h2}>상태 이력</h2>
        <ol className={styles.logs}>
          {logs.map((l) => (
            <li key={l.dlvStsLogId}>
              <div className={styles.inline}><StsChip cd={l.afterStsCd} /><span>{l.regDt.slice(5, 16)}</span><span className={styles.caption}>{l.regUserDispNm ?? '시스템'}</span></div>
              {l.stsMemo && <p className={styles.caption}>{l.stsMemo}</p>}
            </li>
          ))}
        </ol>
      </Card>

      <div className={styles.actions}>
        {d.canCancelYn !== 'Y' && r.dlvStsCd !== 'CANCELED' && <span className={styles.caption}>{d.cancelBlockNm}</span>}
        {d.canReturnYn === 'Y' && <Button onClick={makeReturn}>반품 요청</Button>}
        {d.canCancelYn === 'Y' && <Button variant="danger" onClick={() => { setDone(''); setCanceling(true); }}>{TYPE_NM[r.dlvTypeCd]} 취소</Button>}
      </div>

      {canceling && (
        <CancelModal companyId={companyId} r={r} onClose={() => setCanceling(false)} onReload={load}
          onDone={async () => { setCanceling(false); setDone(`${r.slipDispNo} 요청을 취소했습니다.`); await load(); }} />
      )}
    </div>
  );
}

function CancelModal({ companyId, r, onClose, onReload, onDone }) {
  const [reason, setReason] = useState('');
  const [recover, setRecover] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const picked = r.dlvStsCd === 'PICKED_UP';
  const okToSend = len(reason) >= 10 && (!picked || len(recover) >= 2);
  const submit = async () => {
    setBusy(true);
    setError('');
    try {
      await putCancel(companyId, { dlvReqId: r.dlvReqId, versionNo: r.versionNo, cancelReason: reason.trim(), recoverMemo: picked ? recover.trim() : null });
      await onDone();
    } catch (e) {
      setError(e.message || '취소하지 못했습니다.');
      setBusy(false);
      if (e.detailCd === 'VERSION') onReload(); // 최신 상태로 바꿔 두고 다시 누르게 합니다
    }
  };
  return (
    <Modal open title={`${TYPE_NM[r.dlvTypeCd]} 취소`} onClose={onClose} closeOnDim={false}
      footer={<><Button variant="secondary" onClick={onClose} disabled={busy}>닫기</Button><Button variant="danger" onClick={submit} disabled={busy || !okToSend}>{busy ? '취소 중…' : '요청 취소'}</Button></>}>
      <div className={styles.form}>
        <p className={styles.text}><b>{r.slipDispNo}</b> {r.from.partnerNm} → {r.to.partnerNm}</p>
        <label className={styles.field}>
          <span className={styles.between}>취소 사유 (10자 이상) <span>{len(reason)}/500</span></span>
          <textarea className={styles.textarea} rows={3} value={reason} maxLength={500} disabled={busy} onChange={(e) => setReason(e.target.value)} />
        </label>
        {picked && (
          <label className={styles.field}>
            <span>회수 메모 — 이미 수거한 물건을 어떻게 돌려줄지</span>
            <input className={styles.input} value={recover} maxLength={200} disabled={busy} placeholder="예: 기사가 저녁에 출발지로 반납" onChange={(e) => setRecover(e.target.value)} />
          </label>
        )}
        <p className={styles.caption}>취소하면 되돌릴 수 없습니다. 기사와 요청한 사람, 거래처 방에 사유를 알립니다.</p>
        {error && <p className={styles.error} role="alert">{error}</p>}
      </div>
    </Modal>
  );
}
