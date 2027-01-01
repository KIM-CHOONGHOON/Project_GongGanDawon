// W_Dawon_DLV_WRK_REG_060100 — 수거·배송 확인 등록 (WEB 일반 사용자, 2026-12-26, D-42)
// 거래별 MD: docs/Web/Dawon/W_Dawon_DLV_WRK_REG_060100 (수거·배송 확인 등록).md
// 기사 배차 목록(W_Dawon_DLV_WRK_LST_060000) 위에 라우터가 띄우는 모달입니다. 고른 요청은 라우터 state 로 받습니다.
// 5분 안에 되돌리기도 여기서 합니다. 증빙 사진(선택, 5장까지)은 배송일자 폴더에 저장됩니다(D-47).
import { useEffect, useRef, useState } from 'react';
import { Navigate, useLocation, useOutletContext } from 'react-router-dom';
import { IconCamera, IconX } from '@tabler/icons-react';
import Button from '../../../components/common/Button.jsx';
import Modal from '../../../components/common/Modal.jsx';
import { DLV_WORK_PATH } from '../../../router/paths.js';
import { postConfirm, putUndo } from '../../../api/W_Dawon_DLV_WRK_REG_060100.api.js';
import styles from './W_Dawon_DLV_WRK_REG_060100.module.css';

const BAG_NM = { L: '대', M: '중', S: '소' };
const ACTION = { PICKUP: '수거 확인', DELIVER: '배송 완료 확인' };
const DONE = { PICKUP: '수거했습니다', DELIVER: '배송 완료했습니다' };
const MEMO_MAX = 200;
const PHOTO_MAX = 5;
const PHOTO_BYTES = 10 * 1024 * 1024;

export default function W_Dawon_DLV_WRK_REG_060100() {
  const ctx = useOutletContext();
  const { state } = useLocation();
  if (state?.undo) return <UndoModal undo={state.undo} {...ctx} />;
  if (ACTION[state?.actionCd] && state.items?.length) return <ConfirmModal actionCd={state.actionCd} items={state.items} {...ctx} />;
  return <Navigate to={`${DLV_WORK_PATH}?companyId=${ctx.companyId}`} replace />;
}

/** 증빙 사진 고르기 — 휴대폰에서는 카메라로 바로 찍을 수 있습니다. photos: [{ file, url }] */
function PhotoPicker({ photos, setPhotos, disabled }) {
  const [msg, setMsg] = useState('');
  const input = useRef(null);
  const add = (list) => {
    const files = [...list];
    const okFiles = files.filter((f) => ['image/jpeg', 'image/png', 'image/webp'].includes(f.type) && f.size <= PHOTO_BYTES);
    const room = PHOTO_MAX - photos.length;
    setMsg(okFiles.length < files.length ? 'JPG·PNG·WEBP 사진만, 한 장에 10MB까지 올릴 수 있습니다.' : okFiles.length > room ? `사진은 ${PHOTO_MAX}장까지 올릴 수 있습니다.` : '');
    setPhotos([...photos, ...okFiles.slice(0, room).map((file) => ({ file, url: URL.createObjectURL(file) }))]);
  };
  const drop = (p) => { URL.revokeObjectURL(p.url); setPhotos(photos.filter((x) => x !== p)); };
  return (
    <div className={styles.field}>
      <span>증빙 사진 (선택, {photos.length}/{PHOTO_MAX})</span>
      <div className={styles.photos}>
        {photos.map((p, i) => (
          <span key={p.url} className={styles.photo}>
            <img src={p.url} alt={`고른 사진 ${i + 1}`} />
            <button type="button" aria-label={`사진 ${i + 1} 빼기`} disabled={disabled} onClick={() => drop(p)}><IconX size={16} aria-hidden="true" /></button>
          </span>
        ))}
        {photos.length < PHOTO_MAX && (
          <button type="button" className={styles.addPhoto} disabled={disabled} onClick={() => input.current?.click()}><IconCamera size={20} aria-hidden="true" /> 사진 추가</button>
        )}
      </div>
      <input ref={input} type="file" hidden multiple accept="image/jpeg,image/png,image/webp" aria-label="증빙 사진 파일" onChange={(e) => { add(e.target.files); e.target.value = ''; }} />
      {msg && <span className={styles.error} role="alert">{msg}</span>}
    </div>
  );
}

function ConfirmModal({ companyId, actionCd, items, onClose, onDone }) {
  const [memo, setMemo] = useState('');
  const [photos, setPhotos] = useState([]);
  const urls = useRef([]);
  urls.current = photos.map((p) => p.url);
  useEffect(() => () => urls.current.forEach((u) => URL.revokeObjectURL(u)), []);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const submit = async () => {
    setBusy(true);
    setError('');
    try {
      const d = await postConfirm(companyId, { actionCd, items: items.map(({ dlvReqId, versionNo }) => ({ dlvReqId, versionNo })), memo: memo.trim() || null }, photos.map((p) => p.file));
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
        <PhotoPicker photos={photos} setPhotos={setPhotos} disabled={busy} />
        <p className={styles.caption}>확인하면 요청한 사람과 출발·도착 거래처 방에 알립니다.{photos.length > 0 && items.length > 1 ? ` 사진은 ${items.length}건 모두에 붙습니다.` : ''}</p>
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
