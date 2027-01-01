// W_Dawon_TSK_STS_REG_010200 — 완료·지연·미완료 사유 및 증빙 등록 (WEB 일반 사용자, 모달 960px)
// 거래별 MD: docs/Web/Dawon/W_Dawon_TSK_STS_REG_010200 (완료·지연·미완료 사유 및 증빙 등록).md · 2027-01-01 작성 (D-63)
// 왼쪽: 일정 정보·참석자·상태 이력 / 오른쪽: 내 참석 확인과 상태 등록. 라우터가 지금 화면 위에 겹쳐 그립니다.
import { useCallback, useEffect, useRef, useState } from 'react';
import { IconFile, IconPencil, IconX } from '@tabler/icons-react';
import Button from '../../../components/common/Button.jsx';
import EmptyState from '../../../components/common/EmptyState.jsx';
import Modal from '../../../components/common/Modal.jsx';
import TaskStatusChip from '../../../components/common/TaskStatusChip.jsx';
import { dtText, periodText } from '../../../components/common/taskFormat.js';
import { getSocket } from '../../../socket/socketClient.js';
import { getFile, getTask, postStatus, putConfirm } from '../../../api/W_Dawon_TSK_STS_REG_010200.api.js';
import styles from './W_Dawon_TSK_STS_REG_010200.module.css';

const MAX_FILES = 10;
const MAX_MB = 20;
const ACCEPT = '.jpg,.jpeg,.png,.webp,.pdf,.xlsx,.docx,.pptx,.hwp,.hwpx,.txt';
const EMPTY = { afterStsCd: '', reasonCd: '', reasonCn: '', changedDueDt: '', files: [] };
const sizeText = (n) => (n >= 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)}MB` : `${Math.max(1, Math.round(n / 1024))}KB`);

/** 서버가 권한을 확인해 주는 사진 — Blob 으로 받아 보여 주고 화면에서 사라지면 정리 */
function AuthImage({ fileId, thumb, alt, className }) {
  const [src, setSrc] = useState('');
  useEffect(() => {
    const ac = new AbortController();
    let url = '';
    getFile(fileId, { thumb, signal: ac.signal }).then((b) => { url = URL.createObjectURL(b); setSrc(url); }).catch(() => {});
    return () => { ac.abort(); if (url) URL.revokeObjectURL(url); };
  }, [fileId, thumb]);
  return src ? <img src={src} alt={alt} className={className} /> : <span className={styles.imgWait} aria-label={`${alt} 불러오는 중`} />;
}

function LogFile({ file, onView, onError }) {
  const download = async () => {
    try {
      const url = URL.createObjectURL(await getFile(file.fileId));
      const a = document.createElement('a');
      a.href = url;
      a.download = file.orgFileNm;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 10000);
    } catch (e) {
      onError(e.message || '파일을 내려받지 못했습니다.');
    }
  };
  if (file.fileStsCd !== 'ACTIVE') {
    return (
      <li className={styles.expired}>
        <IconFile size={20} aria-hidden="true" />
        <span>{file.orgFileNm}<small>{file.fileStsCd === 'DELETED' ? '삭제된 파일입니다' : '보관 기간(15일)이 지나 다운로드할 수 없습니다'}</small></span>
      </li>
    );
  }
  const image = file.fileTypeCd === 'IMAGE';
  return (
    <li className={image ? styles.imageItem : styles.docItem}>
      <button type="button" onClick={image ? () => onView(file) : download} aria-label={`${file.orgFileNm} ${image ? '크게 보기' : '내려받기'}`}>
        {image ? <AuthImage fileId={file.fileId} thumb alt={file.orgFileNm} className={styles.thumb} /> : <><IconFile size={20} aria-hidden="true" /><span>{file.orgFileNm}<small>{sizeText(file.fileSize)}</small></span></>}
      </button>
      {file.leftDays <= 2 && <em className={styles.left}>{Math.max(1, file.leftDays)}일 후 만료</em>}
    </li>
  );
}

export default function W_Dawon_TSK_STS_REG_010200({ taskId, onClose, onEdit }) {
  const [data, setData] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [loadError, setLoadError] = useState('');
  const [viewer, setViewer] = useState(null);
  const [drag, setDrag] = useState(false);
  const fileRef = useRef(null);
  const aliveRef = useRef(true);

  const load = useCallback(async () => {
    try {
      const d = await getTask(taskId);
      if (aliveRef.current) { setData(d); setLoadError(''); }
    } catch (e) {
      if (aliveRef.current) { setData(null); setLoadError(e.message || '일정을 불러오지 못했습니다.'); }
    }
  }, [taskId]);

  useEffect(() => {
    aliveRef.current = true;
    load();
    const s = getSocket();
    const onChanged = (p) => { if (p.task?.taskId === taskId) load(); };
    s.on('task:changed', onChanged);
    s.on('connect', load);
    return () => { aliveRef.current = false; s.off('task:changed', onChanged); s.off('connect', load); };
  }, [load, taskId]);

  const set = (patch) => setForm((f) => ({ ...f, ...patch }));
  const addFiles = (list) => {
    const files = [...list];
    const big = files.find((f) => f.size > MAX_MB * 1024 * 1024);
    if (big) { setError(`'${big.name}' 파일은 ${MAX_MB}MB를 넘습니다.`); return; }
    if (form.files.length + files.length > MAX_FILES) { setError(`파일은 한 번에 ${MAX_FILES}개까지 올릴 수 있습니다.`); return; }
    setError('');
    set({ files: [...form.files, ...files] });
  };

  const run = async (job) => {
    setBusy(true);
    setError('');
    try {
      await job();
      await load();
      return true;
    } catch (e) {
      setError(e.message || '저장하지 못했습니다.');
      return false;
    } finally {
      setBusy(false);
    }
  };
  const submit = async () => {
    const needReason = ['DELAYED', 'INCOMPLETE'].includes(form.afterStsCd);
    const ok = await run(() => postStatus(taskId, {
      afterStsCd: form.afterStsCd, reasonCd: needReason ? form.reasonCd : '', reasonCn: form.reasonCn, changedDueDt: form.afterStsCd === 'DELAYED' ? form.changedDueDt : '', files: form.files,
    }));
    if (ok) setForm(EMPTY);
  };

  const t = data?.task;
  const my = data?.myRow;
  const choices = [['DONE', '완료'], ['DELAYED', '지연'], ['INCOMPLETE', '미완료'], ...(my && my.taskStsCd !== 'PENDING' ? [['PENDING', '다시 진행']] : [])];
  const ready = form.afterStsCd && (!['DELAYED', 'INCOMPLETE'].includes(form.afterStsCd) || form.reasonCd)
    && (form.afterStsCd !== 'DELAYED' || form.changedDueDt) && (form.afterStsCd !== 'INCOMPLETE' || form.reasonCn.trim());

  return (
    <Modal open width={960} title={t ? t.taskTypeNm : '일정'} onClose={onClose} closeOnDim={!form.afterStsCd && !form.files.length}>
      {loadError && <EmptyState symbol="noWay" title={loadError} action={<Button variant="secondary" onClick={onClose}>닫기</Button>} />}
      {t && (
        <div className={styles.grid}>
          <section className={styles.info}>
            <div className={styles.titleRow}>
              <h3>{t.taskTitle}</h3>
              <TaskStatusChip cd={t.taskStsCd} label={t.taskStsNm} />
            </div>
            <p className={styles.when}>{periodText(t)}</p>
            {t.changedDueDt && <p className={styles.warn}>변경 예정 {dtText(t.changedDueDt)}</p>}
            {(t.placeNm || t.teamNm) && <p className={styles.caption}>{[t.placeNm && `장소 ${t.placeNm}`, t.teamNm && `팀 ${t.teamNm}`].filter(Boolean).join(' · ')}</p>}
            {t.taskCn && <p className={styles.cn}>{t.taskCn}</p>}
            {data.canEditYn === 'Y' && <div><Button size="sm" variant="secondary" onClick={onEdit}><IconPencil size={16} aria-hidden="true" /> 수정·취소</Button></div>}

            <h4>참석자·담당자 {data.members.length}</h4>
            <ul className={styles.members}>
              {data.members.map((m) => (
                <li key={m.userId} className={m.leftYn === 'Y' ? styles.gone : ''}>
                  <span className={styles.name}>{m.dispNm}{m.meYn === 'Y' && ' (나)'}</span>
                  <span className={styles.role}>{m.taskMbrRoleNm}</span>
                  <span className={`${styles.confirm} ${styles[m.confirmStsCd] ?? ''}`}>{m.leftYn === 'Y' ? '나간 사람' : m.confirmStsNm}</span>
                  <TaskStatusChip cd={m.taskStsCd} label={m.taskStsNm} />
                </li>
              ))}
            </ul>

            <h4>상태 이력</h4>
            {!data.logs.length && <p className={styles.caption}>아직 바뀐 상태가 없습니다.</p>}
            <ol className={styles.logs}>
              {data.logs.map((l) => (
                <li key={l.stsLogId}>
                  <p><strong>{l.regDispNm}</strong> {l.beforeStsNm} → <TaskStatusChip cd={l.afterStsCd} label={l.afterStsNm} /></p>
                  {(l.reasonNm || l.reasonCn) && <p className={styles.reason}>{[l.reasonNm, l.reasonCn].filter(Boolean).join(' · ')}</p>}
                  {l.changedDueDt && <p className={styles.warn}>변경 예정 {dtText(l.changedDueDt)}</p>}
                  {l.files.length > 0 && <ul className={styles.files}>{l.files.map((f) => <LogFile key={f.fileId} file={f} onView={setViewer} onError={setError} />)}</ul>}
                  <time className={styles.caption}>{l.regDt.slice(0, 16)}</time>
                </li>
              ))}
            </ol>
          </section>

          <section className={styles.input}>
            {data.lockText && <p className={styles.caption}>{data.lockText}</p>}
            {!my && !data.lockText && <p className={styles.caption}>참석자와 담당자만 상태를 바꿀 수 있습니다.</p>}
            {my && (
              <>
                <h4>내 참석</h4>
                <div className={styles.confirmRow}>
                  {[['ACCEPT', '참석할게요'], ['DECLINE', '어려워요']].map(([cd, nm]) => (
                    <Button key={cd} size="sm" variant={my.confirmStsCd === cd ? 'primary' : 'secondary'} aria-pressed={my.confirmStsCd === cd} disabled={busy || my.confirmStsCd === cd} onClick={() => run(() => putConfirm(taskId, cd))}>{nm}</Button>
                  ))}
                </div>

                <h4>내 상태 알리기</h4>
                <div className={styles.choices} role="radiogroup" aria-label="상태">
                  {choices.map(([cd, nm]) => (
                    <button key={cd} type="button" role="radio" aria-checked={form.afterStsCd === cd} className={`${styles.choice} ${form.afterStsCd === cd ? styles.on : ''}`} onClick={() => set({ afterStsCd: cd })}>
                      <TaskStatusChip cd={cd} label={nm} />
                    </button>
                  ))}
                </div>
                {['DELAYED', 'INCOMPLETE'].includes(form.afterStsCd) && (
                  <label className={styles.field}>
                    <span>사유 *</span>
                    <select value={form.reasonCd} onChange={(e) => set({ reasonCd: e.target.value })}>
                      <option value="">골라 주세요</option>
                      {data.reasons.map((r) => <option key={r.dtlCd} value={r.dtlCd}>{r.dtlNm}</option>)}
                    </select>
                  </label>
                )}
                {form.afterStsCd === 'DELAYED' && <label className={styles.field}><span>변경 예정일 *</span><input type="datetime-local" value={form.changedDueDt} min={t.dueDt.slice(0, 16).replace(' ', 'T')} max="2099-12-31T23:59" onChange={(e) => set({ changedDueDt: e.target.value })} /></label>}
                {form.afterStsCd && (
                  <>
                    <label className={styles.field}><span>{form.afterStsCd === 'INCOMPLETE' ? '상세 사유 *' : ['DELAYED'].includes(form.afterStsCd) ? '상세 사유' : '메모'}</span><textarea rows={3} maxLength={1000} value={form.reasonCn} onChange={(e) => set({ reasonCn: e.target.value })} /></label>
                    <div className={`${styles.drop} ${drag ? styles.dragOn : ''}`}
                      onDragOver={(e) => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)}
                      onDrop={(e) => { e.preventDefault(); setDrag(false); addFiles(e.dataTransfer.files); }}>
                      <input ref={fileRef} type="file" multiple accept={ACCEPT} className="sr-only" tabIndex={-1} aria-label="증빙 파일" onChange={(e) => { addFiles(e.target.files); e.target.value = ''; }} />
                      <Button size="sm" variant="secondary" onClick={() => fileRef.current?.click()}>사진·파일 선택</Button>
                      <p className={styles.caption}>끌어다 놓아도 됩니다. {MAX_FILES}개, 하나에 {MAX_MB}MB까지. 15일 뒤 자동으로 지워집니다.</p>
                    </div>
                    {form.files.length > 0 && (
                      <ul className={styles.picked}>
                        {form.files.map((f, i) => (
                          // eslint-disable-next-line react/no-array-index-key
                          <li key={`${f.name}${i}`}><span>{f.name}</span><small>{sizeText(f.size)}</small>
                            <button type="button" aria-label={`${f.name} 빼기`} onClick={() => set({ files: form.files.filter((_, n) => n !== i) })}><IconX size={18} aria-hidden="true" /></button></li>
                        ))}
                      </ul>
                    )}
                    <Button disabled={!ready || busy} onClick={submit}>{busy ? '공유하는 중…' : '상태 공유'}</Button>
                  </>
                )}
              </>
            )}
            {error && <p className={styles.error} role="alert">{error}</p>}
          </section>
        </div>
      )}
      {viewer && <Modal open width={1100} title={viewer.orgFileNm} onClose={() => setViewer(null)}><AuthImage fileId={viewer.fileId} alt={viewer.orgFileNm} className={styles.full} /></Modal>}
    </Modal>
  );
}
