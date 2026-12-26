// W_Dawon_DLV_WRK_REG_060100 — 수거·배송 확인 등록 (WEB 일반 사용자, 2026-12-26, D-42)
// 거래별 MD: docs/Web/Dawon/W_Dawon_DLV_WRK_REG_060100 (수거·배송 확인 등록).md
// 기사 배차 목록(W_Dawon_DLV_WRK_LST_060000) 위에 라우터가 띄우는 모달입니다. 고른 요청은 라우터 state 로 받습니다.
// 5분 안에 되돌리기도 여기서 합니다. 증빙 사진은 Cloudflare R2 연결 뒤에 추가합니다.
import { useState } from 'react';
import { Navigate, useLocation, useOutletContext } from 'react-router-dom';
import Button from '../../../components/common/Button.jsx';
import Modal from '../../../components/common/Modal.jsx';
import { DLV_WORK_PATH } from '../../../router/paths.js';
import { postConfirm, putUndo } from '../../../api/W_Dawon_DLV_WRK_REG_060100.api.js';
import styles from './W_Dawon_DLV_WRK_REG_060100.module.css';

const BAG_NM = { L: '대', M: '중', S: '소' };
const ACTION = { PICKUP: '수거 확인', DELIVER: '배송 완료 확인' };
const DONE = { PICKUP: '수거했습니다', DELIVER: '배송 완료했습니다' };
const MEMO_MAX = 200;

export default function W_Dawon_DLV_WRK_REG_060100() {
  const ctx = useOutletContext();
  const { state } = useLocation();
  if (state?.undo) return <UndoModal undo={state.undo} {...ctx} />;
  if (ACTION[state?.actionCd] && state.items?.length) return <ConfirmModal actionCd={state.actionCd} items={state.items} {...ctx} />;
  return <Navigate to={`${DLV_WORK_PATH}?companyId=${ctx.companyId}`} replace />;
}

function ConfirmModal({ companyId, actionCd, items, onClose, onDone }) {
  const [memo, setMemo] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const submit = async () => {
    setBusy(true);
    setError('');
    try {
      const d = await postConfirm(companyId, { actionCd, items: items.map(({ dlvReqId, versionNo }) => ({ dlvReqId, versionNo })), memo: memo.trim() || null });
      const skipped = d.results.length - d.okCnt;
      onDone([
        d.okCnt ? `${d.okCnt}건을 ${DONE[actionCd]}. 5분 안에는 되돌릴 수 있습니다.` : '',
        skipped ? `${skipped}건은 그사이 바뀌어 처리하지 않았습니다. 최신 상태를 확인해 주세요.` : '',
      ].filter(Boolean).join(' '));
    } catch (e) {
      setError(e.message || '확인하지 못했습니다.');
      setBusy(false);
    }
  };
  return (
    <Modal open title={`${ACTION[actionCd]} (${items.length}건)`} width={560} onClose={onClose}
      footer={<><Button variant="secondary" onClick={onClose} disabled={busy}>취소</Button><Button onClick={submit} disabled={busy}>{busy ? '저장 중…' : ACTION[actionCd]}</Button></>}>
      <div className={styles.body}>
        <ul className={styles.list}>
          {items.map((r) => (
            <li key={r.dlvReqId}>
              <b>{r.slipDispNo}</b>
              <span className={styles.route}>{r.fromPartnerNm} → {r.toPartnerNm}</span>
              <span>{r.items.map((i) => `${BAG_NM[i.bagSizeCd]} ${i.qty}`).join(' · ')}</span>
            </li>
          ))}
        </ul>
        <label className={styles.field}>
          <span>메모 (선택)</span>
          <input className={styles.input} value={memo} maxLength={MEMO_MAX} disabled={busy} placeholder="예: 경비실에 맡김" onChange={(e) => setMemo(e.target.value)} />
        </label>
        <p className={styles.caption}>확인하면 요청한 사람과 출발·도착 거래처 방에 알립니다.</p>
        {error && <p className={styles.error} role="alert">{error}</p>}
      </div>
    </Modal>
  );
}

function UndoModal({ companyId, undo, onClose, onDone }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const nm = undo.dlvStsCd === 'DELIVERED' ? '배송 완료' : '수거';
  const submit = async () => {
    setBusy(true);
    setError('');
    try {
      const d = await putUndo(companyId, undo.dlvStsLogId);
      onDone(`${d.slipDispNo} ${nm} 확인을 되돌렸습니다.`);
    } catch (e) {
      setError(e.message || '되돌리지 못했습니다.');
      setBusy(false);
    }
  };
  return (
    <Modal open title="확인 되돌리기" onClose={onClose}
      footer={<><Button variant="secondary" onClick={onClose} disabled={busy}>취소</Button><Button onClick={submit} disabled={busy}>{busy ? '되돌리는 중…' : '되돌리기'}</Button></>}>
      <div className={styles.body}>
        <p className={styles.text}><b>{undo.slipDispNo}</b> {nm} 확인을 되돌릴까요? 요청한 사람과 거래처 방에도 알립니다.</p>
        {error && <p className={styles.error} role="alert">{error}</p>}
      </div>
    </Modal>
  );
}
