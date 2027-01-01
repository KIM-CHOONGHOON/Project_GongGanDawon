// W_Dawon_HOM_TRM_LST_540000 — 약관 등록·게시 관리 (WEB 관리자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_HOM_TRM_LST_540000 (약관 등록·게시 관리).md · 2027-01-01 작성 (D-66)
// 초안은 파일을 바꿀 수 있고, 게시한 버전은 바꾸거나 지울 수 없습니다.
import { useCallback, useEffect, useState } from 'react';
import Button from '../../../components/common/Button.jsx';
import Card from '../../../components/common/Card.jsx';
import Modal from '../../../components/common/Modal.jsx';
import ReasonModal from '../../../components/common/ReasonModal.jsx';
import TermsDoc from '../../../components/common/TermsDoc.jsx';
import ui from '../../../components/common/AdminPage.module.css';
import { createTerms, getTerms, getTermsFile, getTermsView, publishTerms, replaceTermsFile } from '../../../api/W_Dawon_HOM_TRM_LST_540000.api.js';
import styles from './W_Dawon_HOM_TRM_LST_540000.module.css';

const STATUS = { CURRENT: ['시행 중', ui.badgeOk], UPCOMING: ['시행 예정', ui.badgeWarn], PAST: ['지난 버전', ''], DRAFT: ['초안', ''] };
const FILE_MAX = 20 * 1024 * 1024;
const NOTIFY = '다른 직원 관리자에게 알림으로 전달됩니다';
const DOCX = '.docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document';

/** 더 높은 버전이 이미 게시되어 쓸 수 없게 된 초안 */
const outdated = (versions, v) => versions.some((x) => x.statusCd !== 'DRAFT' && x.termsVer.localeCompare(v.termsVer, 'en', { numeric: true }) >= 0);

function FilePick({ file, onPick }) {
  return <label className={ui.field}><span className={ui.fieldLabel}>워드 파일 * (docx, 20MB까지)</span><input className={styles.file} type="file" accept={DOCX} onChange={(e) => onPick(e.target.files?.[0] ?? null)} />{file && file.size > FILE_MAX && <span className={ui.error}>20MB보다 큰 파일입니다.</span>}</label>;
}

export default function W_Dawon_HOM_TRM_LST_540000() {
  const [types, setTypes] = useState(null);
  const [view, setView] = useState(null); // { type, ver, html }
  const [job, setJob] = useState(null); // { kind: 'new'|'file'|'publish', type, ver, rule }
  const [form, setForm] = useState({});
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [modalError, setModalError] = useState('');

  const load = useCallback(async (signal) => {
    try {
      setTypes((await getTerms({ signal })).types);
      setError('');
    } catch (e) {
      if (e.name !== 'AbortError') setError(e.message || '약관을 불러오지 못했습니다.');
    }
  }, []);
  useEffect(() => { const ac = new AbortController(); load(ac.signal); return () => ac.abort(); }, [load]);

  const open = (next, values = {}) => { setJob(next); setForm(values); setModalError(''); setNotice(''); };
  async function show(type, ver) {
    setError('');
    try { setView({ type, ver, html: (await getTermsView(ver.termsId)).html }); } catch (e) { setError(e.message); }
  }
  async function download(type, ver) {
    setError('');
    try {
      const url = URL.createObjectURL(await getTermsFile(ver.termsId));
      const a = document.createElement('a');
      a.href = url;
      a.download = `공간다원_${type.termsTypeNm.replace(/[\\/:*?"<>|\s·]+/g, '_')}_v${ver.termsVer}.docx`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (e) { setError(e.message || '내려받지 못했습니다.'); }
  }
  async function askPublish(type, ver) {
    setError('');
    try {
      const rule = await getTermsView(ver.termsId);
      open({ kind: 'publish', type, ver, rule }, { effectDt: rule.minEffectDt, majorYn: 'N', sure: false });
    } catch (e) { setError(e.message); }
  }
  async function submit(reasonCn) {
    setBusy(true);
    setModalError('');
    const { kind, type, ver } = job;
    try {
      if (kind === 'new') await createTerms({ termsTypeCd: form.termsTypeCd, termsVer: form.termsVer.trim(), reasonCn, file: form.file });
      else if (kind === 'file') await replaceTermsFile({ termsId: ver.termsId, modDt: ver.modDt, reasonCn, file: form.file });
      else await publishTerms({ termsId: ver.termsId, modDt: ver.modDt, effectDt: form.effectDt, majorYn: form.majorYn, reasonCn });
      setNotice({ new: '초안을 올렸습니다. 내용을 확인한 뒤 게시하세요.', file: '초안 파일을 바꿨습니다.', publish: `${type?.termsTypeNm} 버전 ${ver?.termsVer}을 게시했습니다.` }[kind]);
      setJob(null);
      await load();
    } catch (e) {
      setModalError(e.message || '저장하지 못했습니다.');
    } finally {
      setBusy(false);
    }
  }

  const fileOk = form.file && form.file.size <= FILE_MAX;
  const min = job?.kind === 'publish' ? (form.majorYn === 'Y' ? job.rule.minMajorEffectDt : job.rule.minEffectDt) : '';
  const todo = job?.rule?.todoWords ?? [];
  const canConfirm = { new: fileOk && form.termsTypeCd && /^\d{1,2}\.\d{1,2}$/.test((form.termsVer ?? '').trim()), file: fileOk, publish: !todo.length && form.sure && form.effectDt >= min }[job?.kind];
  const required = types?.filter((t) => ['TERMS', 'PRIVACY'].includes(t.termsTypeCd) && !t.versions.some((v) => v.statusCd === 'CURRENT')) ?? [];

  return (
    <div className={ui.page}>
      <div className={ui.bar}>
        <p className={`${ui.info} ${ui.barText}`}>워드 파일로 초안을 올리고, 법무 확인을 마치면 시행일을 정해 게시합니다.</p>
        <Button size="sm" onClick={() => open({ kind: 'new' }, { termsTypeCd: '', termsVer: '', file: null })}>새 버전 올리기</Button>
      </div>
      {required.length > 0 && <p className={styles.warn} role="status">{required.map((t) => t.termsTypeNm).join(', ')}이(가) 아직 시행되지 않아 운영 서버에서는 회원가입을 받지 않습니다.</p>}
      {notice && <p className={ui.success} role="status">{notice}</p>}
      {error && <p className={ui.error} role="alert">{error}</p>}
      {types?.map((t) => (
        <Card key={t.termsTypeCd}>
          <h2 className={ui.h2}>{t.termsTypeNm}</h2>
          <div className={ui.tableWrap}>
            <table className={ui.table}>
              <thead><tr><th>버전</th><th>상태</th><th>시행일</th><th className={ui.num}>동의한 회원</th><th>마지막 수정</th><th>작업</th></tr></thead>
              <tbody>
                {t.versions.map((v) => (
                  <tr key={v.termsId}>
                    <td>{v.termsVer}</td>
                    <td><span className={`${ui.badge} ${STATUS[v.statusCd][1]}`}>{STATUS[v.statusCd][0]}</span></td>
                    <td>{v.effectDt ?? '-'}</td>
                    <td className={ui.num}>{v.agreeCnt === null ? '-' : `${v.agreeCnt}명`}</td>
                    <td className={ui.nowrap}>{v.modDt.slice(0, 10)} {v.modUserNm ?? '시스템'}</td>
                    <td className={styles.actions}>
                      <Button size="sm" variant="text" onClick={() => show(t, v)}>보기</Button>
                      <Button size="sm" variant="text" onClick={() => download(t, v)}>원본 받기</Button>
                      {v.statusCd === 'DRAFT' && !outdated(t.versions, v) && <Button size="sm" variant="text" onClick={() => open({ kind: 'file', type: t, ver: v }, { file: null })}>파일 바꾸기</Button>}
                      {v.statusCd === 'DRAFT' && (outdated(t.versions, v) ? <span className={ui.caption}>더 높은 버전이 게시됨</span> : <Button size="sm" variant="secondary" onClick={() => askPublish(t, v)}>게시</Button>)}
                    </td>
                  </tr>
                ))}
                {!t.versions.length && <tr><td colSpan={6} className={ui.empty}>올린 버전이 없습니다</td></tr>}
              </tbody>
            </table>
          </div>
        </Card>
      ))}

      <Modal open={Boolean(view)} width={840} title={view && `${view.type.termsTypeNm} 버전 ${view.ver.termsVer}`} onClose={() => setView(null)} footer={<Button variant="secondary" onClick={() => setView(null)}>닫기</Button>}>
        {view && <TermsDoc html={view.html} />}
      </Modal>

      <ReasonModal open={Boolean(job)} title={{ new: '새 버전 올리기', file: '초안 파일 바꾸기', publish: '약관 게시' }[job?.kind]} confirmLabel={job?.kind === 'publish' ? '게시' : '올리기'} danger={job?.kind === 'publish'}
        placeholder={NOTIFY} loading={busy} error={modalError} canConfirm={Boolean(canConfirm)} onConfirm={submit} onClose={() => setJob(null)}
        description={job?.ver && <p><b>{job.type.termsTypeNm} 버전 {job.ver.termsVer}</b></p>}>
        {job?.kind === 'new' && (
          <div className={`${ui.form} ${styles.gap}`}>
            <label className={ui.field}><span className={ui.fieldLabel}>종류 *</span><select className={ui.select} value={form.termsTypeCd} onChange={(e) => setForm({ ...form, termsTypeCd: e.target.value })}><option value="">고르세요</option>{types?.map((t) => <option key={t.termsTypeCd} value={t.termsTypeCd}>{t.termsTypeNm} (지금 {t.versions[0]?.termsVer ?? '없음'})</option>)}</select></label>
            <label className={ui.field}><span className={ui.fieldLabel}>버전 * (예: 1.1)</span><input className={ui.input} value={form.termsVer} maxLength={5} onChange={(e) => setForm({ ...form, termsVer: e.target.value })} /></label>
            <FilePick file={form.file} onPick={(file) => setForm({ ...form, file })} />
          </div>
        )}
        {job?.kind === 'file' && <div className={`${ui.form} ${styles.gap}`}><FilePick file={form.file} onPick={(file) => setForm({ ...form, file })} /><p className={ui.info}>지금 파일은 저장 폴더의 Old 폴더에 남겨 둡니다.</p></div>}
        {job?.kind === 'publish' && (todo.length ? <p className={ui.error} role="alert">본문에 {todo.map((w) => `'${w}'`).join(', ')}이(가) 남아 있어 게시할 수 없습니다. 파일을 고친 뒤 &lsquo;파일 바꾸기&rsquo;로 올려 주세요.</p> : (
          <div className={`${ui.form} ${styles.gap}`}>
            {job.rule.firstYn === 'N' && <label className={ui.check}><input type="checkbox" checked={form.majorYn === 'Y'} onChange={(e) => { const majorYn = e.target.checked ? 'Y' : 'N'; setForm({ ...form, majorYn, effectDt: majorYn === 'Y' ? job.rule.minMajorEffectDt : job.rule.minEffectDt }); }} />회원에게 불리하거나 중요한 변경 (30일 전에 알림)</label>}
            <label className={ui.field}><span className={ui.fieldLabel}>시행일 * ({min}부터)</span><input className={ui.input} type="date" min={min} value={form.effectDt} onChange={(e) => setForm({ ...form, effectDt: e.target.value })} /></label>
            {job.ver.agreeCnt > 0 && <p className={styles.warn}>이 초안에 이미 동의한 회원이 {job.ver.agreeCnt}명 있습니다. 게시하면 그 회원은 이 버전에 동의한 것으로 남으므로, 내용이 바뀌었으면 새 버전으로 올려 주세요.</p>}
            <label className={styles.sure}><input type="checkbox" checked={form.sure} onChange={(e) => setForm({ ...form, sure: e.target.checked })} />법무 확인을 마쳤고, 본문에 적힌 시행일이 위 날짜와 같습니다. 게시하면 고치거나 지울 수 없습니다.</label>
          </div>
        ))}
      </ReasonModal>
    </div>
  );
}
