// W_Dawon_CHT_ROM_DTL_020000 — 실시간 대화방 메인의 배송 부분 (같은 화면 ID 안의 하위 모듈, 다른 화면에서 import 하지 않습니다)
// 거래별 MD: docs/Web/Dawon/W_Dawon_CHT_ROM_DTL_020000 (실시간 대화방 메인).md §3.10~3.20 (2026-12-25, D-33·F-17)
// 확인 카드(보낸 사람·업체 관리자에게만), 배송 탭, 요약어 관리(슬라이드 패널), 3개월 취소 조회(모달).
// 자동 등록하지 않습니다 — 사용자가 카드에서 "요청 등록"을 눌러야 등록됩니다(D-06).
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { IconArrowBackUp, IconArrowRight, IconPackage, IconSearch, IconTrash, IconX } from '@tabler/icons-react';
import Button from '../../../components/common/Button.jsx';
import Modal from '../../../components/common/Modal.jsx';
import Pagination from '../../../components/common/Pagination.jsx';
import SlidePanel from '../../../components/common/SlidePanel.jsx';
import {
  getAliases, getCancelSearch, getDlvDetail, getDlvList, getKeywords, postAlias, postDlv, postKeyword,
  putAliasDelete, putDlvCancel, putDlvCompany, putDlvReject, putKeywordDelete,
} from '../../../api/W_Dawon_CHT_ROM_DTL_020000.api.js';
import { DLV_REQUEST_DTL_PATH } from '../../../router/paths.js';
import styles from './W_Dawon_CHT_ROM_DTL_020000.Dlv.module.css';

export const BAG_NM = { L: '대', M: '중', S: '소' };
export const PRODUCT_NM = { CLOTHES: '의류', WOMEN: '여성의류', MEN: '남성의류', KIDS: '아동복', SHOES: '신발', BAG: '가방', ACC: '잡화', ETC: '기타' };
const PRODUCTS = Object.keys(PRODUCT_NM);
const STS = {
  WAIT_SELLER: { nm: '판매점 확인 대기', cls: 'stsWait' },
  REQUESTED: { nm: '요청', cls: 'stsRequested' },
  ACCEPTED: { nm: '접수', cls: 'stsAccepted' },
  ASSIGNED: { nm: '배차', cls: 'stsAssigned' },
  PICKED_UP: { nm: '수거', cls: 'stsPicked' },
  DELIVERED: { nm: '배송 완료', cls: 'stsDelivered' },
  CANCELED: { nm: '취소', cls: 'stsCanceled' },
};
const TYPE_NM = { DELIVERY: '배송', PURCHASE: '매입', RETURN: '반품' };
const KEYWORD_TYPE_NM = { SIZE: '크기', PRODUCT: '종류', ACTION: '동작', TIME: '시간' };
const MAP_VALUE_NM = {
  ...BAG_NM, ...PRODUCT_NM, DELIVERY: '배송', PURCHASE: '매입', RETURN: '반품', CANCEL: '취소', INQUIRY: '조회', IMMEDIATE: '즉시', '+1D': '내일', '+2D': '모레', '+3D': '3일 뒤',
};
const NOT_CANCELABLE = { DELIVERED: '배송 완료 · 취소 불가', CANCELED: '이미 취소됨', PICKED_UP: '수거됨 · 관리자만 취소', PAST_DATE: '지난 날짜 · 취소 불가' };
const REASON_MIN = 10;
const REASON_MAX = 500;
const len = (s) => [...(s ?? '')].length;
// 요청한 쪽 (D-34) — 카드 머리에 '소매점 주문'처럼 보여 줍니다
const SIDE_TITLE = { DELIVERY: { RETAIL: '소매점 주문', WHOLESALE: '도매점 배송', COMPANY: '배송업체 등록' }, PURCHASE: { RETAIL: '구매점 매입', WHOLESALE: '판매점 배송', COMPANY: '배송업체 등록' }, RETURN: { RETAIL: '소매점 반품', WHOLESALE: '도매점 반품 회수', COMPANY: '배송업체 등록' } };

/** 봉투 배지 [대 2][중 1] */
/** 사업자등록증·직원 확인이 빠진 참여자 (D-34 보완) — 모두 갖춰야 배송을 요청할 수 있습니다 */
export function BizMissing({ members }) {
  if (!members?.length) return null;
  return (
    <div className={styles.bizMissing} role="alert">
      <p className={styles.bizMissingTitle}>대화방 참여자 모두 사업자등록증 등록과 직원 확인이 있어야 배송을 요청할 수 있습니다.</p>
      <ul className={styles.bizMissingList}>
        {members.map((m, i) => <li key={i}>{m.dispNm}{m.roomRoleCd === 'OWNER' ? ' (방장)' : ''} · {m.missingNm}</li>)}
      </ul>
    </div>
  );
}

export function BagBadges({ items }) {
  return (
    <span className={styles.bags}>
      {(items ?? []).map((i) => (
        <span key={i.bagSizeCd} className={styles.bag}>{BAG_NM[i.bagSizeCd] ?? i.bagSizeCd} <b>{i.qty}</b></span>
      ))}
    </span>
  );
}

function StsChip({ cd }) {
  const s = STS[cd] ?? { nm: cd, cls: 'stsRequested' };
  return <span className={`${styles.sts} ${styles[s.cls]}`}>{s.nm}</span>;
}

function TypeBadge({ cd }) {
  if (cd === 'RETURN') return <span className={styles.typeBadge}><IconArrowBackUp size={12} aria-hidden="true" /> 반품</span>;
  if (cd === 'CANCEL') return <span className={`${styles.typeBadge} ${styles.typeCancel}`}><IconX size={12} aria-hidden="true" /> 취소</span>;
  return <span className={styles.typeBadge}><IconArrowRight size={12} aria-hidden="true" /> {TYPE_NM[cd] ?? '배송'}</span>;
}

/** 조회 결과 (D-45) — 물어본 사람에게만 보이고 닫으면 사라집니다 */
export function InquiryCard({ d, companyId, onClose }) {
  return (
    <section className={styles.card} aria-label="조회 결과">
      <header className={styles.cardHead}>
        <strong className={styles.cardTitle}>{d.inquiryDt.slice(5).replace('-', '월 ')}일 등록 내역{d.dlvTypeCd ? ` · ${TYPE_NM[d.dlvTypeCd]}` : ''}</strong>
        <span className={styles.cardFrom}>나에게만 보임</span>
      </header>
      {d.rangeErrorYn === 'Y' && <p className={styles.err}>조회는 오늘부터 3개월 전까지 할 수 있습니다.</p>}
      {d.rangeErrorYn !== 'Y' && !d.list.length && <p className={styles.muted}>이날 등록한 요청이 없습니다.</p>}
      {d.list.length > 0 && (
        <ul className={`${styles.reqList} ${styles.inqList}`}>
          {d.list.map((r) => (
            <li key={r.dlvReqId} className={styles.req}>
              <div className={styles.reqTop}>
                <Link className={styles.slipLink} to={`${DLV_REQUEST_DTL_PATH}?companyId=${companyId}&dlvReqId=${r.dlvReqId}`}>{r.slipDispNo}</Link>
                <TypeBadge cd={r.dlvTypeCd} /><StsChip cd={r.dlvStsCd} />
              </div>
              <p className={styles.route}>{r.fromPartnerNm} <IconArrowRight size={12} aria-hidden="true" /> {r.toPartnerNm}</p>
              <BagBadges items={r.items} />
            </li>
          ))}
        </ul>
      )}
      <footer className={styles.cardFoot}><Button size="sm" variant="secondary" onClick={onClose}>닫기</Button></footer>
    </section>
  );
}

// =====================================================================
// 확인 카드
// =====================================================================

/** 확인 카드 한 장 — CREATE(등록) 또는 CANCEL(취소). manual 카드는 반품 요청처럼 화면에서 만든 카드 */
export function DlvCard({ card, roomId, dlvInfo, onClosed, onToast, onOpenCancel }) {
  if (card.action === 'CANCEL') return <CancelCard card={card} roomId={roomId} onClosed={onClosed} onToast={onToast} onOpenCancel={onOpenCancel} />;
  return <CreateCard card={card} roomId={roomId} dlvInfo={dlvInfo} onClosed={onClosed} onToast={onToast} />;
}

function CardShell({ card, title, children }) {
  return (
    <section className={styles.card} aria-label={title}>
      <header className={styles.cardHead}>
        <img className={styles.cardSymbol} src="/api/common/dawon/symbol/DEFAULT" alt="" width={20} height={20}
          onError={(e) => { e.currentTarget.src = '/brand/gonggantalk-symbol.png'; }} />
        <strong className={styles.cardTitle}>{title}</strong>
        <TypeBadge cd={card.action === 'CANCEL' ? 'CANCEL' : card.dlvTypeCd} />
        {card.action !== 'CANCEL' && card.reqSideCd && <span className={styles.sideChip}>{SIDE_TITLE[card.dlvTypeCd ?? 'DELIVERY']?.[card.reqSideCd]}</span>}
        {card.senderDispNm && <span className={styles.cardFrom}>{card.manual ? '직접 등록' : `${card.senderDispNm} · ${card.regDt?.slice(11, 16) ?? ''}`}</span>}
      </header>
      {card.rawLine && <p className={styles.rawLine}>“{card.rawLine}”</p>}
      {children}
    </section>
  );
}

function CreateCard({ card, roomId, dlvInfo, onClosed, onToast }) {
  const partners = useMemo(() => dlvInfo?.partners ?? [], [dlvInfo]);
  const managerYn = dlvInfo?.managerYn === 'Y';
  const [v, setV] = useState(() => ({
    dlvTypeCd: card.dlvTypeCd ?? 'DELIVERY',
    fromPartnerId: card.fromPartner?.partnerId ?? '',
    toPartnerId: card.toPartner?.partnerId ?? '',
    items: Object.fromEntries(['L', 'M', 'S'].map((s) => [s, card.items?.find((i) => i.bagSizeCd === s)?.qty ?? ''])),
    products: card.products?.length ? card.products : ['ETC'],
    memo: card.memo ?? '',
  }));
  const [editing, setEditing] = useState((card.missingFields ?? []).length > 0 || (card.warnings ?? []).some((w) => !['TIME_IGNORED', 'SWAPPED'].includes(w)) || card.manual);
  const [learn, setLearn] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  // 같은 날·같은 구간 중복 요청 (D-34) — SAME 같은 건 / ADD 추가 요청
  const [dups, setDups] = useState(card.duplicates ?? []);
  const [dupAction, setDupAction] = useState('');
  const [dupTarget, setDupTarget] = useState('');
  const [dupReason, setDupReason] = useState('');
  useEffect(() => { setDups(card.duplicates ?? []); }, [card.duplicates]);
  const dupReady = !dups.length || (dupAction === 'SAME' && dupTarget) || (dupAction === 'ADD' && len(dupReason.trim()) >= 2);

  const isReturn = v.dlvTypeCd === 'RETURN';
  const fromType = isReturn ? 'RETAIL' : 'WHOLESALE';
  const toType = isReturn ? 'WHOLESALE' : 'RETAIL';
  const nameOf = (id) => partners.find((p) => p.partnerId === id)?.partnerNm ?? '';
  // 출발·도착 회원 (D-34 보완) — 카드가 찾은 회원, 아니면 그 거래처 참여자가 한 명일 때 그 회원
  const memberOf = (partnerId, side) => {
    if (!partnerId) return null;
    if (side?.partnerId === partnerId && side?.userId) return { userId: side.userId, dispNm: side.userDispNm };
    const ms = partners.find((p) => p.partnerId === partnerId)?.members ?? [];
    return ms.length === 1 ? ms[0] : null;
  };
  const fromMember = memberOf(v.fromPartnerId, card.fromPartner);
  const toMember = memberOf(v.toPartnerId, card.toPartner);
  const items = ['L', 'M', 'S'].filter((s) => Number(v.items[s]) > 0).map((s) => ({ bagSizeCd: s, qty: Number(v.items[s]) }));
  const missing = {
    from: !v.fromPartnerId,
    to: !v.toPartnerId,
    items: !items.length || items.some((i) => !Number.isInteger(i.qty) || i.qty > 999),
  };
  const ready = !Object.values(missing).some(Boolean) && v.fromPartnerId !== v.toPartnerId;
  const retailNm = nameOf(isReturn ? v.fromPartnerId : v.toPartnerId);
  const set = (patch) => setV((prev) => ({ ...prev, ...patch }));

  const register = async () => {
    setBusy(true);
    setErr('');
    try {
      const d = await postDlv({
        roomId,
        parseLogId: card.manual ? undefined : card.parseLogId,
        orgDlvReqId: card.orgDlvReqId,
        learnYn: learn ? 'Y' : 'N',
        final: {
          dlvTypeCd: v.dlvTypeCd, dlvModeCd: 'IMMEDIATE', fromPartnerId: v.fromPartnerId, toPartnerId: v.toPartnerId,
          fromUserId: fromMember?.userId, toUserId: toMember?.userId, items, products: v.products, memo: v.memo.trim() || null,
        },
        dupActionCd: dups.length ? dupAction || undefined : undefined,
        dupDlvReqId: dups.length && dupAction === 'SAME' ? dupTarget : undefined,
        dupReason: dups.length && dupAction === 'ADD' ? dupReason.trim() : undefined,
      });
      if (d.sameYn === 'Y') onToast(`${d.slipDispNo} 요청과 같은 건으로 확인했습니다. 새로 등록하지 않았습니다.`);
      else onToast(`${d.slipDispNo} ${TYPE_NM[d.dlvTypeCd ?? v.dlvTypeCd]} 요청을 등록했습니다.${d.lateYn === 'Y' ? ' (마감 후 요청)' : ''}${d.dlvStsCd === 'WAIT_SELLER' ? ' 판매점이 확인하면 배송사가 접수합니다.' : ''}`);
      onClosed(card.parseLogId ?? card.localKey);
    } catch (e) {
      if (e.data?.parseStsCd || e.detailCd === 'CARD_DONE') onClosed(card.parseLogId);
      // 등록하는 사이 같은 구간 요청이 들어온 경우 — 목록을 보여 주고 다시 고르게 합니다
      if (e.detailCd === 'DUPLICATE' && Array.isArray(e.data?.duplicates)) {
        setDups(e.data.duplicates);
        setDupAction('');
        setDupTarget('');
      }
      setErr(e.message || '등록하지 못했습니다.');
    } finally {
      setBusy(false);
    }
  };
  const ignore = async () => {
    if (card.manual) { onClosed(card.localKey); return; }
    setBusy(true);
    try {
      await putDlvReject(roomId, card.parseLogId);
    } catch { /* 이미 처리된 카드도 닫음 */ }
    onClosed(card.parseLogId);
  };

  const partnerField = (label, key, type, side, isMissing) => (
    <label className={styles.cardField}>
      <span className={styles.cardLabel}>{label}</span>
      <select className={isMissing ? styles.need : ''} value={v[key]} onChange={(e) => set({ [key]: e.target.value })}>
        <option value="">고르세요</option>
        {partners.filter((p) => p.partnerTypeCd === type).map((p) => (
          <option key={p.partnerId} value={p.partnerId}>{p.partnerNm}{p.members?.length ? ` · ${p.members.map((m) => m.dispNm).join(', ')}` : ' · 참여자 아님'}</option>
        ))}
      </select>
      {side?.candidates?.length > 1 && !v[key] && (
        <span className={styles.cands}>
          {side.candidates.filter((c) => c.partnerTypeCd === type).map((c) => (
            <button type="button" key={c.partnerId} className={styles.cand} onClick={() => set({ [key]: c.partnerId })}>{c.partnerNm}</button>
          ))}
        </span>
      )}
      {isMissing && <span className={styles.needText}>확인 필요{side?.text ? ` — “${side.text}”` : ''}</span>}
    </label>
  );

  return (
    <CardShell card={card} title={card.manual ? '반품 요청' : `${TYPE_NM[v.dlvTypeCd]} 요청 확인`}>
      {!editing ? (
        <dl className={styles.view}>
          <div><dt>출발 → 도착</dt><dd>{nameOf(v.fromPartnerId)} <IconArrowRight size={14} aria-hidden="true" /> {nameOf(v.toPartnerId)}</dd></div>
          <div><dt>회원</dt><dd>{fromMember?.dispNm ?? '대화방 참여자 아님'} <IconArrowRight size={14} aria-hidden="true" /> {toMember?.dispNm ?? '대화방 참여자 아님'}</dd></div>
          <div><dt>배송일</dt><dd>오늘 {dlvInfo?.today?.slice(5) ?? ''} (당일 배송)</dd></div>
          <div><dt>봉투</dt><dd><BagBadges items={items} /></dd></div>
          <div><dt>종류</dt><dd className={styles.prodView}>{v.products.map((p) => <span key={p} className={styles.prod}>{PRODUCT_NM[p]}</span>)}</dd></div>
          {v.memo && <div><dt>메모</dt><dd>{v.memo}</dd></div>}
        </dl>
      ) : (
        <div className={styles.edit}>
          <div className={styles.seg} role="group" aria-label="유형">
            {['DELIVERY', 'PURCHASE', 'RETURN'].map((t) => (
              <button type="button" key={t} disabled={!!card.orgDlvReqId} className={v.dlvTypeCd === t ? styles.segOn : ''}
                onClick={() => set({ dlvTypeCd: t, ...((t === 'RETURN') !== isReturn ? { fromPartnerId: v.toPartnerId, toPartnerId: v.fromPartnerId } : {}) })}>{TYPE_NM[t]}</button>
            ))}
          </div>
          <div className={styles.twoCol}>
            {partnerField('출발', 'fromPartnerId', fromType, card.fromPartner, missing.from)}
            {partnerField('도착', 'toPartnerId', toType, card.toPartner, missing.to)}
          </div>
          <div className={styles.cardField}>
            <span className={styles.cardLabel}>배송일</span>
            <span>오늘 {dlvInfo?.today?.slice(5) ?? ''} — 당일 배송만 요청할 수 있고 시간은 입력하지 않습니다.</span>
          </div>
          <div className={styles.cardField}>
            <span className={styles.cardLabel}>봉투 수량</span>
            <div className={styles.inline}>
              {['L', 'M', 'S'].map((s) => (
                <label key={s} className={styles.qty}>
                  <span>{BAG_NM[s]}</span>
                  <input type="number" min={0} max={999} inputMode="numeric" value={v.items[s]} className={missing.items ? styles.need : ''}
                    onChange={(e) => set({ items: { ...v.items, [s]: e.target.value.replace(/\D/g, '').slice(0, 3) } })} aria-label={`${BAG_NM[s]} 봉투 수량`} />
                </label>
              ))}
            </div>
            {missing.items && <span className={styles.needText}>확인 필요 — 봉투 수량(1~999)</span>}
          </div>
          <div className={styles.cardField}>
            <span className={styles.cardLabel}>종류</span>
            <div className={styles.prodPick}>
              {PRODUCTS.map((p) => {
                const on = v.products.includes(p);
                return (
                  <button type="button" key={p} className={`${styles.prodBtn} ${on ? styles.prodOn : ''}`} aria-pressed={on}
                    onClick={() => {
                      const next = on ? v.products.filter((x) => x !== p) : [...v.products.filter((x) => x !== 'ETC' || p === 'ETC'), p].slice(0, 5);
                      set({ products: next.length ? next : ['ETC'] });
                    }}>
                    {PRODUCT_NM[p]}
                  </button>
                );
              })}
            </div>
          </div>
          <label className={styles.cardField}>
            <span className={styles.cardLabel}>메모</span>
            <input value={v.memo} onChange={(e) => set({ memo: e.target.value.slice(0, 200) })} placeholder="예: 2층 뒷문" />
          </label>
        </div>
      )}
      {(card.warnings ?? []).includes('DIRECTION') && editing && (
        <p className={styles.needText}>배송·매입은 판매점(도매점) → 구매점(소매점), 반품은 그 반대입니다. 출발·도착을 확인해 주세요.</p>
      )}
      {(card.warnings ?? []).includes('MEMBER_BIZ_MISSING') && <BizMissing members={card.missingMembers ?? dlvInfo?.missingMembers} />}
      {ready && (!fromMember || !toMember) && (
        <p className={styles.needText}>출발·도착은 이 대화방 참여자(사업자 회원)의 거래처여야 합니다. 대화방 별명으로 입력해 주세요.</p>
      )}
      {(card.warnings ?? []).includes('SWAPPED') && <p className={styles.muted}>유형에 맞게 출발과 도착을 바꿔 두었습니다. 맞는지 확인해 주세요.</p>}
      {(card.warnings ?? []).includes('TIME_IGNORED') && (
        <p className={styles.muted}>입력한 날짜·시간은 쓰지 않고 오늘 배송으로 등록합니다.</p>
      )}
      {dups.length > 0 && (
        <div className={styles.dupBox} role="group" aria-label="같은 구간 요청 확인">
          <p className={styles.dupTitle}>오늘 같은 구간 요청이 이미 있습니다. 같은 건인지 골라 주세요.</p>
          <ul className={styles.dupList}>
            {dups.map((d) => (
              <li key={d.dlvReqId}>
                <label className={styles.dupRow}>
                  <input type="radio" name={`dup-${card.parseLogId ?? card.localKey}`} checked={dupAction === 'SAME' && dupTarget === d.dlvReqId}
                    onChange={() => { setDupAction('SAME'); setDupTarget(d.dlvReqId); }} />
                  <span className={styles.slip}>{d.slipDispNo}</span>
                  <TypeBadge cd={d.dlvTypeCd} />
                  <BagBadges items={d.items} />
                  <StsChip cd={d.dlvStsCd} />
                  <span className={styles.muted}>{d.reqSideNm ?? '-'} · {d.reqUserDispNm ?? '-'} · {d.regDt?.slice(11, 16)}</span>
                  {d.confirmSideDt && <span className={styles.dupConfirmed}>상대 확인됨</span>}
                </label>
              </li>
            ))}
          </ul>
          <p className={styles.muted}>위 요청을 고르면 <b>같은 건</b>으로 보고 새로 등록하지 않습니다(상대 쪽이 올린 요청이면 확인 표시).</p>
          <label className={styles.dupRow}>
            <input type="radio" name={`dup-${card.parseLogId ?? card.localKey}`} checked={dupAction === 'ADD'} onChange={() => setDupAction('ADD')} />
            <span>다른 요청이에요 — <b>추가 요청</b>으로 새로 등록</span>
          </label>
          {dupAction === 'ADD' && (
            <input className={styles.dupReason} value={dupReason} onChange={(e) => setDupReason(e.target.value.slice(0, 100))} placeholder="추가 요청 사유 (예: 오후 추가 주문)" aria-label="추가 요청 사유" />
          )}
        </div>
      )}
      {ready && v.fromPartnerId !== v.toPartnerId && <p className={styles.classify}>등록하면 전표번호가 붙고 소매점 <b>{retailNm}</b> 묶음 대상으로 분류됩니다.</p>}
      {managerYn && !card.manual && (card.fromPartner?.text || card.toPartner?.text) && (
        <label className={styles.learn}>
          <input type="checkbox" checked={learn} onChange={(e) => setLearn(e.target.checked)} /> 다음부터 이렇게 인식 (입력한 거래처 이름을 별칭으로 저장)
        </label>
      )}
      {err && <p className={styles.err} role="alert">{err}</p>}
      <footer className={styles.cardFoot}>
        <Button size="sm" onClick={register} disabled={busy || !ready || !dupReady}>
          {busy ? '등록 중…' : dups.length && dupAction === 'SAME' ? '같은 건으로 확인' : '요청 등록'}
        </Button>
        {!editing && <Button size="sm" variant="secondary" onClick={() => setEditing(true)}>수정</Button>}
        <Button size="sm" variant="text" onClick={ignore} disabled={busy}>{card.manual ? '닫기' : '무시'}</Button>
      </footer>
    </CardShell>
  );
}

function CancelCard({ card, roomId, onClosed, onToast, onOpenCancel }) {
  const t = card.cancelTarget;
  const [reason, setReason] = useState('');
  const [memo, setMemo] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const picked = t?.dlvStsCd === 'PICKED_UP';
  const blocked = t && ['DELIVERED', 'CANCELED'].includes(t.dlvStsCd);
  const ok = t && !blocked && len(reason.trim()) >= REASON_MIN && len(reason.trim()) <= REASON_MAX && (!picked || len(memo.trim()) >= 2);

  const cancel = async () => {
    setBusy(true);
    setErr('');
    try {
      const d = await putDlvCancel({ roomId, dlvReqId: t.dlvReqId, versionNo: t.versionNo, cancelReason: reason.trim(), recoverMemo: picked ? memo.trim() : undefined, parseLogId: card.parseLogId });
      onToast(`${d.slipDispNo} 요청을 취소했습니다.`);
      onClosed(card.parseLogId);
    } catch (e) {
      setErr(e.message || '취소하지 못했습니다.');
    } finally {
      setBusy(false);
    }
  };
  const ignore = async () => {
    setBusy(true);
    try { await putDlvReject(roomId, card.parseLogId); } catch { /* 닫기 */ }
    onClosed(card.parseLogId);
  };

  return (
    <CardShell card={card} title="배송 요청 취소 확인">
      {t ? (
        <dl className={styles.view}>
          <div><dt>전표</dt><dd>{t.slipDispNo} · {TYPE_NM[t.dlvTypeCd]} <StsChip cd={t.dlvStsCd} /></dd></div>
          <div><dt>출발 → 도착</dt><dd>{t.fromPartnerNm} <IconArrowRight size={14} aria-hidden="true" /> {t.toPartnerNm}</dd></div>
          <div><dt>봉투</dt><dd><BagBadges items={t.items} /></dd></div>
        </dl>
      ) : (
        <p className={styles.needText}>{(card.warnings ?? []).includes('PAST_DATE')
          ? `전표 ${card.searchSlip?.slipDispNo}은(는) 지난 날짜 요청이라 취소할 수 없습니다. 배송 완료된 건은 반품으로 요청해 주세요.`
          : `전표 ${card.searchSlip?.slipDispNo}을(를) 찾지 못했습니다. 취소 조회에서 골라 주세요.`}</p>
      )}
      {blocked && <p className={styles.err}>{NOT_CANCELABLE[t.dlvStsCd]}</p>}
      {t && !blocked && (
        <>
          <label className={styles.cardField}>
            <span className={styles.cardLabel}>취소 사유 <span className={styles.count}>{len(reason.trim())}/{REASON_MAX}</span></span>
            <textarea rows={2} value={reason} onChange={(e) => setReason(e.target.value)} placeholder={`취소 사유를 ${REASON_MIN}자 이상 입력해 주세요`} />
          </label>
          {picked && (
            <label className={styles.cardField}>
              <span className={styles.cardLabel}>회수 메모 (수거된 요청)</span>
              <input value={memo} onChange={(e) => setMemo(e.target.value.slice(0, 200))} placeholder="예: 기사님이 도매점으로 회수" />
            </label>
          )}
        </>
      )}
      {err && <p className={styles.err} role="alert">{err}</p>}
      <footer className={styles.cardFoot}>
        {t && !blocked && <Button size="sm" variant="danger" onClick={cancel} disabled={busy || !ok}>{busy ? '취소 중…' : '취소 등록'}</Button>}
        {!t && <Button size="sm" variant="secondary" onClick={() => onOpenCancel({ slipNo: card.searchSlip?.slipNo, parseLogId: card.parseLogId })}>취소 조회 열기</Button>}
        <Button size="sm" variant="text" onClick={ignore} disabled={busy}>무시</Button>
      </footer>
    </CardShell>
  );
}

// =====================================================================
// 배송 탭 (오른쪽 패널)
// =====================================================================

export function DlvTab({ roomId, dlvInfo, ver, closed, onChanged, onOpenKeywords, onOpenCancel, onToast }) {
  const [view, setView] = useState('ALL');
  const [list, setList] = useState(null);
  const [linkId, setLinkId] = useState('');
  const [linking, setLinking] = useState(false);
  const usable = dlvInfo?.usableYn === 'Y';

  useEffect(() => {
    if (!usable) { setList(null); return; }
    let alive = true;
    getDlvList(roomId).then((d) => alive && setList(d.requests)).catch(() => alive && setList([]));
    return () => { alive = false; };
  }, [roomId, usable, ver]);

  const link = async (companyId) => {
    setLinking(true);
    try {
      await putDlvCompany(roomId, companyId);
      onToast(companyId ? '배송업체를 연결했습니다.' : '배송업체 연결을 해제했습니다.');
      onChanged();
    } catch (e) {
      onToast(e.message || '연결하지 못했습니다.');
    } finally {
      setLinking(false);
    }
  };

  const groups = useMemo(() => {
    if (!list) return [];
    if (view === 'ALL') return [{ key: 'ALL', nm: null, rows: list }];
    const by = new Map();
    for (const r of list) {
      const key = view === 'RETAIL' ? r.retailPartnerId : r.dlvTypeCd !== 'RETURN' ? r.fromPartnerId : r.toPartnerId;
      const nm = view === 'RETAIL' ? r.retailPartnerNm : r.dlvTypeCd !== 'RETURN' ? r.fromPartnerNm : r.toPartnerNm;
      if (!by.has(key)) by.set(key, { key, nm, rows: [] });
      by.get(key).rows.push(r);
    }
    return [...by.values()];
  }, [list, view]);

  if (!dlvInfo) return <p className={styles.muted}>배송 정보를 불러오는 중…</p>;

  return (
    <div className={styles.tab}>
      <div className={styles.companyCard}>
        <IconPackage size={20} stroke={1.75} aria-hidden="true" />
        <div className={styles.companyMain}>
          <p className={styles.companyNm}>{dlvInfo.company ? dlvInfo.company.companyNm : '연결된 배송업체 없음'}</p>
          <p className={styles.muted}>
            {dlvInfo.company
              ? `${dlvInfo.managerYn === 'Y' ? '업체 관리자' : dlvInfo.myPartners.map((p) => p.partnerNm).join(', ') || '거래처 소속 아님'} · 마감 ${dlvInfo.company.cutoffTm}${dlvInfo.company.companyStsCd !== 'ACTIVE' ? ' · 운영 중 아님' : ''}`
              : dlvInfo.roomTypeCd === 'STAFF' ? '직원이 업체를 연결하면 약속어로 배송을 요청할 수 있습니다.' : '거래처 방에서 배송을 처리합니다.'}
          </p>
        </div>
      </div>

      <BizMissing members={dlvInfo.missingMembers} />

      {dlvInfo.canLinkYn === 'Y' && !closed && (
        <div className={styles.linkRow}>
          <select value={linkId} onChange={(e) => setLinkId(e.target.value)} aria-label="연결할 배송업체">
            <option value="">{dlvInfo.company ? '다른 업체로 변경' : '연결할 업체 고르기'}</option>
            {dlvInfo.linkableCompanies.filter((c) => c.companyId !== dlvInfo.company?.companyId).map((c) => <option key={c.companyId} value={c.companyId}>{c.companyNm}</option>)}
          </select>
          <Button size="sm" variant="secondary" disabled={!linkId || linking} onClick={() => link(linkId)}>연결</Button>
          {dlvInfo.company && <Button size="sm" variant="text" disabled={linking} onClick={() => link(null)}>해제</Button>}
        </div>
      )}

      {usable && (
        <>
          <div className={styles.help}>
            <p className={styles.helpTitle}>약속어로 요청하기</p>
            <code className={styles.grammar}>[번호.] 출발&gt;도착&gt;수량&gt;종류 [#메모]</code>
            <p className={styles.memberLine}>출발·도착은 대화방 참여자의 별명(대화명)으로 씁니다. 배송은 오늘만, 시간은 넣지 않습니다.</p>
            <ul className={styles.examples}>
              <li><b>1</b> 배송 · <code>1.동대문A&gt;강남슈즈&gt;대1중1&gt;여성,신발</code></li>
              <li><b>2</b> 취소 · <code>2.0015</code> 또는 <code>2.1225-0015</code></li>
              <li><b>3</b> 반품 · <code>3.강남슈즈&gt;동대문A&gt;소2 #사이즈 교환</code></li>
              <li><b>4</b> 매입 · <code>4.동대문A&gt;강남슈즈&gt;대2&gt;신발</code> (구매점 → 판매점 요청)</li>
              <li><b>5</b> 조회 · <code>5.</code> 또는 <code>조회 12/26</code></li>
            </ul>
            <p className={styles.muted}>보내면 확인 카드가 뜹니다. "요청 등록"을 눌러야 등록됩니다.</p>
          </div>
          <div className={styles.tabButtons}>
            {dlvInfo.managerYn === 'Y' && <Button size="sm" variant="secondary" onClick={onOpenKeywords}>요약어 관리</Button>}
            {!closed && <Button size="sm" variant="secondary" onClick={() => onOpenCancel({})}>취소·반품 등록</Button>}
          </div>
          {dlvInfo.stats && (
            <div className={styles.stats} aria-label="오늘 업체 현황">
              <span>요청 <b>{dlvInfo.stats.reqCnt}</b></span>
              <span>미배차 <b>{dlvInfo.stats.unassignedCnt}</b></span>
              <span>수거 <b>{dlvInfo.stats.pickedCnt}</b></span>
              <span>완료 <b>{dlvInfo.stats.deliveredCnt}</b></span>
              {dlvInfo.stats.cancelCnt > 0 && <span className={styles.cancelStat}>취소 {dlvInfo.stats.cancelCnt}</span>}
            </div>
          )}
          <div className={styles.viewTabs} role="tablist" aria-label="보기 기준">
            {[['ALL', '오늘'], ['RETAIL', '소매점별'], ['WHOLESALE', '도매점별']].map(([k, nm]) => (
              <button type="button" role="tab" key={k} aria-selected={view === k} className={view === k ? styles.viewOn : ''} onClick={() => setView(k)}>{nm}</button>
            ))}
          </div>
          {list === null && <p className={styles.muted}>불러오는 중…</p>}
          {list && list.length === 0 && <p className={styles.muted}>이 방에서 오늘 등록한 요청이 없습니다.</p>}
          {groups.map((g) => (
            <div key={g.key} className={styles.group}>
              {g.nm && <p className={styles.groupNm}>{g.nm} <span className={styles.muted}>{g.rows.length}건</span></p>}
              <ul className={styles.reqList}>
                {g.rows.map((r) => (
                  <li key={r.dlvReqId} className={styles.req}>
                    <div className={styles.reqTop}>
                      <Link className={styles.slipLink} to={`${DLV_REQUEST_DTL_PATH}?companyId=${dlvInfo.company.companyId}&dlvReqId=${r.dlvReqId}`}>{r.slipDispNo}</Link>
                      <TypeBadge cd={r.dlvTypeCd} />
                      {r.dlvModeCd === 'RESERVED' && <span className={styles.muted}>예약 {r.hopeDt?.slice(11, 16)}</span>}
                      <StsChip cd={r.dlvStsCd} />
                    </div>
                    <p className={styles.route}>{r.fromPartnerNm} <IconArrowRight size={12} aria-hidden="true" /> {r.toPartnerNm}</p>
                    <BagBadges items={r.items} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </>
      )}
    </div>
  );
}

// =====================================================================
// 요약어 관리 (슬라이드 패널) — 업체 사장·관리자만
// =====================================================================

export function KeywordPanel({ open, roomId, onClose, onToast }) {
  const [tab, setTab] = useState('KEYWORD');
  const [keywords, setKeywords] = useState([]);
  const [options, setOptions] = useState({});
  const [aliasPartners, setAliasPartners] = useState([]);
  const [form, setForm] = useState({ keywordTypeCd: 'SIZE', keyword: '', mapValue: '' });
  const [aliasForm, setAliasForm] = useState({ partnerId: '', aliasNm: '' });
  const [filter, setFilter] = useState('');
  const [err, setErr] = useState('');

  const load = useCallback(async () => {
    setErr('');
    try {
      const [k, a] = await Promise.all([getKeywords(roomId), getAliases(roomId)]);
      setKeywords(k.keywords);
      setOptions(k.valueOptions);
      setAliasPartners(a.partners);
    } catch (e) {
      setErr(e.message || '불러오지 못했습니다.');
    }
  }, [roomId]);

  useEffect(() => { if (open) load(); }, [open, load]);

  const addKeyword = async () => {
    setErr('');
    try {
      await postKeyword({ roomId, ...form, keyword: form.keyword.trim() });
      setForm((f) => ({ ...f, keyword: '' }));
      onToast('요약어를 추가했습니다.');
      load();
    } catch (e) { setErr(e.message); }
  };
  const delKeyword = async (id) => {
    try { await putKeywordDelete(roomId, id); load(); } catch (e) { setErr(e.message); }
  };
  const addAlias = async () => {
    setErr('');
    try {
      await postAlias({ roomId, partnerId: aliasForm.partnerId, aliasNm: aliasForm.aliasNm.trim() });
      setAliasForm((f) => ({ ...f, aliasNm: '' }));
      onToast('별칭을 추가했습니다.');
      load();
    } catch (e) { setErr(e.message); }
  };
  const delAlias = async (id) => {
    try { await putAliasDelete(roomId, id); load(); } catch (e) { setErr(e.message); }
  };

  const shown = keywords.filter((k) => !filter || k.keywordTypeCd === filter);
  const values = options[form.keywordTypeCd] ?? [];

  return (
    <SlidePanel open={open} title="요약어 관리" onClose={onClose}>
      <div className={styles.viewTabs} role="tablist">
        <button type="button" role="tab" aria-selected={tab === 'KEYWORD'} className={tab === 'KEYWORD' ? styles.viewOn : ''} onClick={() => setTab('KEYWORD')}>요약어</button>
        <button type="button" role="tab" aria-selected={tab === 'ALIAS'} className={tab === 'ALIAS' ? styles.viewOn : ''} onClick={() => setTab('ALIAS')}>거래처 별칭</button>
      </div>
      {err && <p className={styles.err} role="alert">{err}</p>}
      {tab === 'KEYWORD' ? (
        <>
          <p className={styles.muted}>업체 요약어가 시스템 기본보다 먼저 쓰입니다. 시스템 기본은 지울 수 없습니다.</p>
          <div className={styles.addRow}>
            <select value={form.keywordTypeCd} onChange={(e) => setForm({ keywordTypeCd: e.target.value, keyword: form.keyword, mapValue: '' })} aria-label="유형">
              {Object.entries(KEYWORD_TYPE_NM).map(([k, nm]) => <option key={k} value={k}>{nm}</option>)}
            </select>
            <input value={form.keyword} onChange={(e) => setForm({ ...form, keyword: e.target.value.slice(0, 20) })} placeholder="입력어 (예: 왕봉)" aria-label="입력어" />
            <select value={form.mapValue} onChange={(e) => setForm({ ...form, mapValue: e.target.value })} aria-label="값">
              <option value="">값</option>
              {values.map((v) => <option key={v} value={v}>{MAP_VALUE_NM[v] ?? v}</option>)}
            </select>
            <Button size="sm" onClick={addKeyword} disabled={!form.keyword.trim() || !form.mapValue}>추가</Button>
          </div>
          <div className={styles.filterRow}>
            {[['', '전체'], ...Object.entries(KEYWORD_TYPE_NM)].map(([k, nm]) => (
              <button type="button" key={k || 'ALL'} className={`${styles.prodBtn} ${filter === k ? styles.prodOn : ''}`} onClick={() => setFilter(k)}>{nm}</button>
            ))}
          </div>
          <table className={styles.table}>
            <thead><tr><th>유형</th><th>입력어</th><th>값</th><th>구분</th><th aria-label="삭제" /></tr></thead>
            <tbody>
              {shown.map((k) => (
                <tr key={k.keywordId}>
                  <td>{KEYWORD_TYPE_NM[k.keywordTypeCd]}</td>
                  <td>{k.keyword}</td>
                  <td>{MAP_VALUE_NM[k.mapValue] ?? k.mapValue}</td>
                  <td>{k.companyYn === 'Y' ? <span className={styles.own}>업체</span> : <span className={styles.muted}>기본</span>}</td>
                  <td>{k.companyYn === 'Y' && <button type="button" className={styles.iconBtn} onClick={() => delKeyword(k.keywordId)} aria-label={`${k.keyword} 삭제`}><IconTrash size={16} /></button>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      ) : (
        <>
          <p className={styles.muted}>대화에서 줄여 부르는 거래처 이름을 등록하면 약속어에서 바로 알아봅니다.</p>
          <div className={styles.addRow}>
            <select value={aliasForm.partnerId} onChange={(e) => setAliasForm({ ...aliasForm, partnerId: e.target.value })} aria-label="거래처">
              <option value="">거래처</option>
              {aliasPartners.map((p) => <option key={p.partnerId} value={p.partnerId}>{p.partnerNm}</option>)}
            </select>
            <input value={aliasForm.aliasNm} onChange={(e) => setAliasForm({ ...aliasForm, aliasNm: e.target.value.slice(0, 30) })} placeholder="별칭 (예: 미니)" aria-label="별칭" />
            <Button size="sm" onClick={addAlias} disabled={!aliasForm.partnerId || !aliasForm.aliasNm.trim()}>추가</Button>
          </div>
          <table className={styles.table}>
            <thead><tr><th>거래처</th><th>구분</th><th>별칭</th></tr></thead>
            <tbody>
              {aliasPartners.map((p) => (
                <tr key={p.partnerId}>
                  <td>{p.partnerNm}</td>
                  <td>{p.partnerTypeCd === 'WHOLESALE' ? '도매' : '소매'}</td>
                  <td className={styles.aliases}>
                    {p.aliases.length === 0 && <span className={styles.muted}>없음</span>}
                    {p.aliases.map((a) => (
                      <span key={a.aliasId} className={styles.aliasChip}>
                        {a.aliasNm}
                        <button type="button" onClick={() => delAlias(a.aliasId)} aria-label={`${a.aliasNm} 별칭 삭제`}><IconX size={12} /></button>
                      </span>
                    ))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </SlidePanel>
  );
}

// =====================================================================
// 배송 요청 취소·반품 등록 (모달 880px, D-34 보완) — 탭 두 개
//  취소: 배송일자 오늘 이후 요청만(당일 배송만 등록되므로 오늘). 고른 요청은 상세를 보고 취소
//  반품: 오늘부터 3개월 전까지의 배송 완료된 배송을 조회해 "반품 요청"
// =====================================================================

export function CancelModal({ open, roomId, dlvInfo, preset, onClose, onToast, onReturn }) {
  const [mode, setMode] = useState('CANCEL'); // CANCEL | RETURN
  const [cond, setCond] = useState({ fromDt: '', toDt: '', partnerId: '', slipNo: '', dlvStsCd: '' });
  const [res, setRes] = useState(null);
  const [page, setPage] = useState(1);
  const [sel, setSel] = useState(null);
  const [detail, setDetail] = useState(null);
  const [reason, setReason] = useState('');
  const [memo, setMemo] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  // 고른 요청의 상세를 먼저 보여 준 뒤 취소합니다 (D-34)
  useEffect(() => {
    if (!sel) { setDetail(null); return undefined; }
    let alive = true;
    setDetail(null);
    getDlvDetail(roomId, sel.dlvReqId).then((d) => { if (alive) setDetail(d); }).catch((e) => { if (alive) setErr(e.message || '상세를 불러오지 못했습니다.'); });
    return () => { alive = false; };
  }, [sel, roomId]);

  const search = useCallback(async (c, p, m) => {
    setErr('');
    try {
      const d = await getCancelSearch({ roomId, modeCd: m, fromDt: c.fromDt || undefined, toDt: c.toDt || undefined, partnerId: c.partnerId || undefined, slipNo: c.slipNo || undefined, dlvStsCd: c.dlvStsCd || undefined, page: p, size: 10 });
      setRes(d);
      setPage(p);
      setCond((prev) => ({ ...prev, fromDt: d.fromDt, toDt: d.toDt }));
      setSel((prev) => d.requests.find((r) => r.dlvReqId === prev?.dlvReqId) ?? null);
    } catch (e) {
      setErr(e.message || '조회하지 못했습니다.');
    }
  }, [roomId]);

  useEffect(() => {
    if (!open) return;
    const m = preset?.modeCd === 'RETURN' ? 'RETURN' : 'CANCEL';
    const c = { fromDt: '', toDt: '', partnerId: '', slipNo: preset?.slipNo ?? '', dlvStsCd: '' };
    setMode(m);
    setCond(c);
    setSel(null);
    setReason('');
    setMemo('');
    setRes(null);
    search(c, 1, m);
  }, [open, preset, search]);

  const switchMode = (m) => {
    if (m === mode) return;
    const c = { fromDt: '', toDt: '', partnerId: cond.partnerId, slipNo: '', dlvStsCd: '' };
    setMode(m);
    setCond(c);
    setSel(null);
    setRes(null);
    search(c, 1, m);
  };

  const picked = detail?.dlvStsCd === 'PICKED_UP';
  const ready = sel && detail && detail.dlvReqId === sel.dlvReqId && detail.cancelableYn === 'Y' && len(reason.trim()) >= REASON_MIN && len(reason.trim()) <= REASON_MAX && (!picked || len(memo.trim()) >= 2);

  const cancel = async () => {
    setBusy(true);
    setErr('');
    try {
      const d = await putDlvCancel({ roomId, dlvReqId: detail.dlvReqId, versionNo: detail.versionNo, cancelReason: reason.trim(), recoverMemo: picked ? memo.trim() : undefined, parseLogId: preset?.parseLogId });
      onToast(`${d.slipDispNo} 요청을 취소했습니다.`);
      onClose(preset?.parseLogId);
    } catch (e) {
      if (e.detailCd === 'ALREADY_CANCELED' && e.data) {
        setErr(`이미 취소된 요청입니다${e.data.canceledByNm ? ` (${e.data.canceledByNm}` : ' ('}${e.data.cancelDt ? ` · ${String(e.data.cancelDt).slice(5, 16)}` : ''}). 사유: ${e.data.cancelReason ?? '-'}`);
      } else setErr(e.message || '취소하지 못했습니다.');
      if (e.code === '4090') { setSel(null); search(cond, page, mode); }
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open={open} title="배송 요청 취소·반품 등록" onClose={() => onClose()} width={880}
      footer={(
        <>
          <Button variant="secondary" onClick={() => onClose()}>닫기</Button>
          {mode === 'CANCEL' && <Button variant="danger" onClick={cancel} disabled={!ready || busy}>{busy ? '취소 중…' : '취소 등록'}</Button>}
        </>
      )}>
      <div className={styles.viewTabs} role="tablist">
        <button type="button" role="tab" aria-selected={mode === 'CANCEL'} className={mode === 'CANCEL' ? styles.viewOn : ''} onClick={() => switchMode('CANCEL')}>취소 (당일)</button>
        <button type="button" role="tab" aria-selected={mode === 'RETURN'} className={mode === 'RETURN' ? styles.viewOn : ''} onClick={() => switchMode('RETURN')}>반품 (3개월)</button>
      </div>
      <div className={styles.searchBar}>
        <label>기간
          <span className={styles.inline}>
            <input type="date" value={cond.fromDt} min={res?.minDt} max={res?.maxDt} onChange={(e) => setCond({ ...cond, fromDt: e.target.value })} aria-label="시작일" />
            ~
            <input type="date" value={cond.toDt} min={res?.minDt} max={res?.maxDt} onChange={(e) => setCond({ ...cond, toDt: e.target.value })} aria-label="종료일" />
          </span>
        </label>
        <label>거래처
          <select value={cond.partnerId} onChange={(e) => setCond({ ...cond, partnerId: e.target.value })}>
            <option value="">전체</option>
            {(dlvInfo?.managerYn === 'Y' ? dlvInfo.partners : dlvInfo?.partners ?? []).map((p) => <option key={p.partnerId} value={p.partnerId}>{p.partnerNm}</option>)}
          </select>
        </label>
        <label>전표번호
          <input value={cond.slipNo} onChange={(e) => setCond({ ...cond, slipNo: e.target.value.replace(/\D/g, '').slice(0, 4) })} placeholder="0015" inputMode="numeric" />
        </label>
        {mode === 'CANCEL' && <label>상태
          <select value={cond.dlvStsCd} onChange={(e) => setCond({ ...cond, dlvStsCd: e.target.value })}>
            <option value="">전체</option>
            {Object.entries(STS).map(([k, s]) => <option key={k} value={k}>{s.nm}</option>)}
          </select>
        </label>}
        <Button size="sm" onClick={() => search(cond, 1, mode)}><IconSearch size={16} aria-hidden="true" /> 조회</Button>
      </div>
      <p className={styles.muted}>{mode === 'CANCEL'
        ? '배송 취소는 당일 이후 요청만 할 수 있습니다(지난 날짜 요청은 취소 불가). 취소된 요청은 상태에서 "취소"를 골라야 보입니다.'
        : '오늘부터 최대 3개월 전까지 배송 완료된 배송을 조회해 반품을 요청합니다. 날짜를 비우면 오늘입니다.'}
        {dlvInfo?.managerYn !== 'Y' && ' 내 거래처의 요청만 보입니다.'}</p>
      {err && <p className={styles.err} role="alert">{err}</p>}
      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr><th aria-label="선택" /><th>전표</th><th>배송일</th><th>유형</th><th>출발 → 도착</th><th>봉투</th><th>상태</th><th>요청자</th></tr>
          </thead>
          <tbody>
            {res?.requests.map((r) => (
              <tr key={r.dlvReqId} className={sel?.dlvReqId === r.dlvReqId ? styles.rowOn : ''}>
                <td>
                  {mode === 'CANCEL' && <input type="radio" name="cancelTarget" disabled={r.cancelableYn !== 'Y'} checked={sel?.dlvReqId === r.dlvReqId}
                    onChange={() => setSel(r)} aria-label={`${r.slipDispNo} 선택`} />}
                </td>
                <td className={styles.slip}>{r.slipDispNo}</td>
                <td>{r.dlvDt.slice(5)}</td>
                <td><TypeBadge cd={r.dlvTypeCd} /></td>
                <td>{r.fromPartnerNm} → {r.toPartnerNm}</td>
                <td><BagBadges items={r.items} /></td>
                <td>
                  <StsChip cd={r.dlvStsCd} />
                  {mode === 'CANCEL' && r.cancelableYn !== 'Y' && <span className={styles.notCancel}>{NOT_CANCELABLE[r.notCancelableCd]}</span>}
                  {mode === 'RETURN' && r.returnableYn === 'Y' && (
                    <button type="button" className={styles.linkBtn} onClick={() => onReturn(r)}>반품 요청</button>
                  )}
                </td>
                <td>{r.reqUserDispNm ?? '-'}</td>
              </tr>
            ))}
            {res && res.requests.length === 0 && <tr><td colSpan={8} className={styles.emptyRow}>조건에 맞는 요청이 없습니다.</td></tr>}
          </tbody>
        </table>
      </div>
      {res && res.totalCnt > 10 && <Pagination page={page} size={10} totalCnt={res.totalCnt} onChange={({ page: p }) => search(cond, p, mode)} />}
      {mode === 'CANCEL' && sel && <DetailView detail={detail} />}
      {mode === 'CANCEL' && <label className={styles.cardField}>
        <span className={styles.cardLabel}>취소 사유 <span className={styles.count}>{len(reason.trim())}/{REASON_MAX}</span></span>
        <textarea rows={3} value={reason} onChange={(e) => setReason(e.target.value)} placeholder={`선택한 요청의 취소 사유를 ${REASON_MIN}자 이상 입력해 주세요`} disabled={!sel} />
      </label>}
      {mode === 'CANCEL' && picked && (
        <label className={styles.cardField}>
          <span className={styles.cardLabel}>회수 메모 (수거된 요청)</span>
          <input value={memo} onChange={(e) => setMemo(e.target.value.slice(0, 200))} placeholder="예: 기사님이 도매점으로 회수" />
        </label>
      )}
    </Modal>
  );
}

/** 취소 전 요청 상세 (D-34) — 품목·종류·요청한 쪽·기사·메모·상태 이력 */
function DetailView({ detail }) {
  if (!detail) return <p className={styles.muted}>상세를 불러오는 중…</p>;
  const steps = [['요청', detail.regDt], ['접수', detail.acceptDt], ['배차', detail.assignDt], ['수거', detail.pickupDt], ['배송 완료', detail.deliveredDt], ['취소', detail.cancelDt]].filter(([, dt]) => dt);
  return (
    <section className={styles.detail} aria-label="요청 상세">
      <header className={styles.detailHead}>
        <strong className={styles.slip}>{detail.slipDispNo}</strong>
        <TypeBadge cd={detail.dlvTypeCd} />
        <StsChip cd={detail.dlvStsCd} />
        {detail.reqSideNm && <span className={styles.sideChip}>{detail.reqSideNm} 요청</span>}
        {detail.confirmSideDt && <span className={styles.dupConfirmed}>상대 확인 {String(detail.confirmSideDt).slice(11, 16)}</span>}
      </header>
      <dl className={styles.view}>
        <div><dt>출발 → 도착</dt><dd>{detail.fromPartnerNm} <IconArrowRight size={14} aria-hidden="true" /> {detail.toPartnerNm}</dd></div>
        <div><dt>배송일</dt><dd>{detail.dlvDt}</dd></div>
        <div><dt>봉투</dt><dd><BagBadges items={detail.items} /></dd></div>
        <div><dt>종류</dt><dd className={styles.prodView}>{detail.products.map((p) => <span key={p} className={styles.prod}>{PRODUCT_NM[p] ?? p}</span>)}</dd></div>
        <div><dt>요청자</dt><dd>{detail.reqUserDispNm ?? '-'}</dd></div>
        <div><dt>기사</dt><dd>{detail.driverDispNm ?? '배정 전'}</dd></div>
        {detail.reqMemo && <div><dt>메모</dt><dd>{detail.reqMemo}</dd></div>}
        <div><dt>진행</dt><dd>{steps.map(([nm, dt]) => `${nm} ${String(dt).slice(11, 16)}`).join(' → ')}</dd></div>
      </dl>
      {detail.logs?.length > 0 && (
        <ol className={styles.logList}>
          {detail.logs.map((l, i) => (
            <li key={i}><span className={styles.muted}>{String(l.regDt).slice(5, 16)}</span> {STS[l.afterStsCd]?.nm ?? l.afterStsCd} · {l.regUserDispNm ?? '-'}{l.stsMemo ? ` · ${l.stsMemo}` : ''}</li>
          ))}
        </ol>
      )}
      {detail.cancelableYn !== 'Y' && <p className={styles.err}>{detail.notCancelableCd === 'PAST_DATE' ? '지난 날짜 요청은 취소할 수 없습니다. 배송 완료된 건은 반품 탭에서 요청해 주세요.' : NOT_CANCELABLE[detail.notCancelableCd] ?? '취소할 수 없는 요청입니다.'}</p>}
    </section>
  );
}
