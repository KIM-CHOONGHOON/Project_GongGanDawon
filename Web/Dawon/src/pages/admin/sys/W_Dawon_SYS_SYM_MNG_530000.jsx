// W_Dawon_SYS_SYM_MNG_530000 — 공간톡 심볼 관리 (WEB 관리자 전용, SYS)
// 거래별 MD: docs/Web/Dawon/W_Dawon_SYS_SYM_MNG_530000 (공간톡 심볼 관리).md
// 왼쪽 심볼 목록 + 오른쪽 상세 편집. 등록·수정·이미지 교체·삭제는 사유 10~500자(ReasonModal).
// 화면은 본문만 그립니다(사이드바·상단 바·로고는 WebAdminLayout). 심볼 이미지는 다시 칠하지 않고 그대로 보여 줍니다.
import { useCallback, useEffect, useRef, useState } from 'react';
import { IconPlus } from '@tabler/icons-react';
import Card from '../../../components/common/Card.jsx';
import Button from '../../../components/common/Button.jsx';
import ReasonModal from '../../../components/common/ReasonModal.jsx';
import ui from '../../../components/common/AdminPage.module.css';
import {
  createSymbol, deleteSymbol, getSymbolImage, getSymbols, replaceSymbolImage, updateSymbol,
} from '../../../api/W_Dawon_SYS_SYM_MNG_530000.api.js';
import styles from './W_Dawon_SYS_SYM_MNG_530000.module.css';

const EMPTY = { symbolCd: '', symbolNm: '', symbolTxt: '', meaningCn: '', useSituCn: '', altTxt: '', toneCd: 'NORMAL', sortOrd: 0, useYn: 'Y' };
const TONE_NM = { NORMAL: '기본 (#3D2B1F)', ALERT: '경고 (#FF5A5F)' };
const MAX_BYTES = 10 * 1024 * 1024;
const CD_RE = /^[A-Z][A-Z0-9_]{1,29}$/;

/** 목록 썸네일·상세 미리보기용 이미지 URL (로그인이 필요해 Blob 으로 받음) */
function useSymbolImages(list) {
  const [urls, setUrls] = useState({});
  useEffect(() => {
    if (!list) return undefined;
    const ctl = new AbortController();
    const made = [];
    Promise.all(list.filter((s) => s.hasImage).map(async (s) => {
      try {
        const blob = await getSymbolImage(s.symbolId, s.imgVer, { signal: ctl.signal });
        const url = URL.createObjectURL(blob);
        made.push(url);
        return [s.symbolId, url];
      } catch {
        return [s.symbolId, null];
      }
    })).then((pairs) => { if (!ctl.signal.aborted) setUrls(Object.fromEntries(pairs)); });
    return () => { ctl.abort(); made.forEach((u) => URL.revokeObjectURL(u)); };
  }, [list]);
  return urls;
}

export default function W_Dawon_SYS_SYM_MNG_530000() {
  const [list, setList] = useState(null);
  const [error, setError] = useState('');
  const [selId, setSelId] = useState(null); // null = 새 심볼
  const [form, setForm] = useState(EMPTY);
  const [file, setFile] = useState(null);
  const [filePreview, setFilePreview] = useState(null);
  const [fileError, setFileError] = useState('');
  const [modal, setModal] = useState(null); // 'create' | 'update' | 'image' | 'delete'
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [notice, setNotice] = useState('');
  const fileRef = useRef(null);
  const images = useSymbolImages(list);

  const load = useCallback(async (signal) => {
    try {
      const res = await getSymbols({ signal });
      setList(res.list);
      setError('');
      return res.list;
    } catch (e) {
      if (e.name !== 'AbortError') setError(e.message || '심볼 목록을 불러오지 못했습니다.');
      return null;
    }
  }, []);

  useEffect(() => {
    const ctl = new AbortController();
    load(ctl.signal).then((l) => { if (l?.length) choose(l[0]); });
    return () => ctl.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [load]);

  useEffect(() => () => { if (filePreview) URL.revokeObjectURL(filePreview); }, [filePreview]);

  const selected = list?.find((s) => s.symbolId === selId) ?? null;
  const isNew = selId === null;

  function clearFile() {
    setFile(null);
    setFilePreview(null);
    setFileError('');
    if (fileRef.current) fileRef.current.value = '';
  }
  function choose(s) {
    setSelId(s.symbolId);
    setForm({
      symbolCd: s.symbolCd, symbolNm: s.symbolNm, symbolTxt: s.symbolTxt ?? '', meaningCn: s.meaningCn,
      useSituCn: s.useSituCn, altTxt: s.altTxt, toneCd: s.toneCd, sortOrd: s.sortOrd, useYn: s.useYn,
    });
    clearFile();
    setNotice('');
  }
  function startNew() {
    setSelId(null);
    setForm({ ...EMPTY, sortOrd: (list?.length ?? 0) + 1 });
    clearFile();
    setNotice('');
  }
  function onFile(e) {
    const f = e.target.files?.[0];
    setFileError('');
    if (!f) { clearFile(); return; }
    if (!/\.(png|webp)$/i.test(f.name)) { setFileError('PNG·WEBP 파일만 올릴 수 있습니다.'); return; }
    if (f.size > MAX_BYTES) { setFileError('10MB 이하 파일만 올릴 수 있습니다.'); return; }
    setFile(f);
    setFilePreview(URL.createObjectURL(f));
  }
  const set = (k) => (e) => setForm((p) => ({ ...p, [k]: k === 'symbolCd' ? e.target.value.toUpperCase() : e.target.value }));

  const formValid = form.symbolNm.trim() && form.meaningCn.trim() && form.useSituCn.trim() && form.altTxt.trim()
    && (!isNew || (CD_RE.test(form.symbolCd) && file));

  async function confirm(reasonCn) {
    setSaving(true);
    setSaveError('');
    try {
      const fields = { ...form, sortOrd: Number(form.sortOrd) || 0, reasonCn };
      let msg = '';
      let nextId = selId;
      if (modal === 'create') {
        const res = await createSymbol(fields, file);
        nextId = res.symbolId;
        msg = '심볼을 등록했습니다.';
      } else if (modal === 'update') {
        const { symbolCd, ...rest } = fields; // eslint-disable-line no-unused-vars
        await updateSymbol({ ...rest, symbolId: selId });
        msg = '심볼 정보를 수정했습니다.';
      } else if (modal === 'image') {
        await replaceSymbolImage(selId, reasonCn, file);
        msg = '이미지를 교체했습니다. 화면에는 최대 5분 안에 반영됩니다.';
      } else if (modal === 'delete') {
        await deleteSymbol(selId, reasonCn);
        nextId = undefined;
        msg = '심볼을 삭제했습니다. 이 코드를 쓰던 화면은 대표 심볼로 보입니다.';
      }
      setModal(null);
      const l = await load();
      const next = l?.find((s) => s.symbolId === nextId) ?? l?.[0];
      if (next) choose(next); else startNew();
      setNotice(msg);
    } catch (e) {
      setSaveError(e.message || '처리하지 못했습니다.');
    } finally {
      setSaving(false);
    }
  }

  const MODAL_TEXT = {
    create: ['심볼 등록', `"${form.symbolNm}"(${form.symbolCd}) 심볼을 등록합니다.`, '등록'],
    update: ['심볼 정보 수정', `"${selected?.symbolNm}"(${selected?.symbolCd}) 정보를 수정합니다.`, '수정'],
    image: ['이미지 교체', `"${selected?.symbolNm}"(${selected?.symbolCd}) 이미지를 새 파일로 바꿉니다.`, '교체'],
    delete: ['심볼 삭제', `"${selected?.symbolNm}"(${selected?.symbolCd})을 삭제합니다. 이 코드는 다시 쓸 수 없습니다.`, '삭제'],
  };
  const previewUrl = filePreview || (selected ? images[selected.symbolId] : null);

  return (
    <div className={ui.page}>
      <div className={styles.head}>
        <div>
          <h2 className={ui.h2}>공간톡 심볼 관리</h2>
          <p className={ui.caption}>빈 목록·준비 중·권한 없음 화면에 보이는 심볼입니다. 화면은 심볼 코드로 이미지를 불러옵니다(DESIGN_SYSTEM §5.2).</p>
        </div>
        <Button onClick={startNew}><IconPlus size={18} aria-hidden="true" /> 새 심볼</Button>
      </div>
      {error && <p className={ui.error} role="alert">{error}</p>}
      {notice && <p className={ui.success} role="status">{notice}</p>}

      <div className={styles.layout}>
        <ul className={styles.list} aria-label="심볼 목록">
          {(list ?? []).map((s) => (
            <li key={s.symbolId}>
              <button type="button" className={[styles.item, s.symbolId === selId ? styles.itemOn : ''].join(' ')} onClick={() => choose(s)}>
                <span className={styles.thumb}>
                  {images[s.symbolId] ? <img src={images[s.symbolId]} alt="" width={56} height={56} /> : <span className={ui.muted}>없음</span>}
                </span>
                <span className={styles.itemText}>
                  <span className={styles.itemNm}>{s.symbolNm}</span>
                  <span className={styles.itemCd}>{s.symbolCd}</span>
                </span>
                <span className={[styles.chip, s.useYn === 'Y' ? styles.chipOn : ''].join(' ')}>{s.useYn === 'Y' ? '사용' : '중지'}</span>
              </button>
            </li>
          ))}
          {isNew && <li><div className={[styles.item, styles.itemOn].join(' ')}><span className={styles.itemNm}>새 심볼</span></div></li>}
        </ul>

        <Card className={styles.detail}>
          <h3 className={styles.h3}>{isNew ? '새 심볼 등록' : `${selected?.symbolNm ?? ''} 편집`}</h3>
          <div className={styles.imageRow}>
            <div className={styles.preview}>
              {previewUrl ? <img src={previewUrl} alt={form.altTxt || '심볼 미리보기'} width={128} height={128} /> : <span className={ui.muted}>이미지 없음</span>}
            </div>
            <div className={styles.imageCtl}>
              <label className={ui.field}>
                <span className={ui.fieldLabel}>{isNew ? '이미지 (필수)' : '새 이미지로 교체'} — PNG·WEBP, 10MB 이하</span>
                <input ref={fileRef} type="file" accept=".png,.webp,image/png,image/webp" onChange={onFile} className={styles.file} />
              </label>
              <p className={ui.caption}>바깥 흰 배경은 서버가 투명하게 바꾸고 256×256으로 줄입니다. 원본은 저장소에 보관합니다.</p>
              {fileError && <p className={ui.error}>{fileError}</p>}
              {!isNew && selected?.orgFileNm && <p className={ui.caption}>현재 원본: {selected.orgFileNm} (이미지 버전 {selected.imgVer})</p>}
              {!isNew && file && <Button size="sm" variant="secondary" onClick={() => { setSaveError(''); setModal('image'); }}>이미지 교체</Button>}
            </div>
          </div>

          <div className={styles.grid}>
            <label className={ui.field}>
              <span className={ui.fieldLabel}>심볼 코드 {isNew ? '(영문 대문자·숫자·밑줄, 등록 후 변경 불가)' : ''}</span>
              <input className={ui.input} value={form.symbolCd} onChange={set('symbolCd')} disabled={!isNew} maxLength={30} placeholder="예: NO_DATA" />
            </label>
            <label className={ui.field}>
              <span className={ui.fieldLabel}>이름</span>
              <input className={ui.input} value={form.symbolNm} onChange={set('symbolNm')} maxLength={50} />
            </label>
            <label className={ui.field}>
              <span className={ui.fieldLabel}>그림 글자</span>
              <input className={ui.input} value={form.symbolTxt} onChange={set('symbolTxt')} maxLength={20} placeholder="예: 無言" />
            </label>
            <label className={ui.field}>
              <span className={ui.fieldLabel}>대체 문구 (img alt)</span>
              <input className={ui.input} value={form.altTxt} onChange={set('altTxt')} maxLength={50} />
            </label>
            <label className={[ui.field, styles.wide].join(' ')}>
              <span className={ui.fieldLabel}>의미</span>
              <input className={ui.input} value={form.meaningCn} onChange={set('meaningCn')} maxLength={200} />
            </label>
            <label className={[ui.field, styles.wide].join(' ')}>
              <span className={ui.fieldLabel}>쓰는 상황</span>
              <textarea className={[ui.input, styles.textarea].join(' ')} value={form.useSituCn} onChange={set('useSituCn')} maxLength={500} rows={3} />
            </label>
            <label className={ui.field}>
              <span className={ui.fieldLabel}>안내 문구 색</span>
              <select className={ui.select} value={form.toneCd} onChange={set('toneCd')}>
                {Object.entries(TONE_NM).map(([cd, nm]) => <option key={cd} value={cd}>{nm}</option>)}
              </select>
            </label>
            <label className={ui.field}>
              <span className={ui.fieldLabel}>정렬 순서</span>
              <input className={ui.input} type="number" min={0} max={9999} value={form.sortOrd} onChange={set('sortOrd')} />
            </label>
            <label className={ui.field}>
              <span className={ui.fieldLabel}>사용 여부</span>
              <select className={ui.select} value={form.useYn} onChange={set('useYn')} disabled={selected?.protectedYn === 'Y'}>
                <option value="Y">사용</option>
                <option value="N">사용 중지 (화면에는 대표 심볼)</option>
              </select>
            </label>
          </div>

          <div className={styles.actions}>
            {isNew
              ? <Button disabled={!formValid} onClick={() => { setSaveError(''); setModal('create'); }}>등록</Button>
              : <Button disabled={!formValid} onClick={() => { setSaveError(''); setModal('update'); }}>정보 저장</Button>}
          </div>
        </Card>
      </div>

      {!isNew && selected && selected.protectedYn !== 'Y' && (
        <Card className={ui.danger}>
          <div className={styles.dangerRow}>
            <div>
              <p className={styles.itemNm}>심볼 삭제</p>
              <p className={ui.caption}>삭제하면 이 코드를 쓰던 화면은 대표 심볼로 보이고, 같은 코드는 다시 쓸 수 없습니다.</p>
            </div>
            <Button variant="danger" onClick={() => { setSaveError(''); setModal('delete'); }}>삭제</Button>
          </div>
        </Card>
      )}

      <ReasonModal
        open={!!modal}
        title={modal ? MODAL_TEXT[modal][0] : ''}
        description={modal ? MODAL_TEXT[modal][1] : ''}
        confirmLabel={modal ? MODAL_TEXT[modal][2] : ''}
        danger={modal === 'delete'}
        loading={saving}
        error={saveError}
        onConfirm={confirm}
        onClose={() => setModal(null)}
      />
    </div>
  );
}
