// W_Dawon_HOM_PLT_LST_510000 — 홈페이지 플랫폼 노출 관리 (WEB 관리자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_HOM_PLT_LST_510000 (홈페이지 플랫폼 노출 관리).md · 2027-01-01 작성 (D-65)
// 등록·수정·로고·QR 은 오른쪽 패널, 순서는 위·아래 버튼 뒤 "순서 저장". 홈페이지에는 5분 안에 반영됩니다.
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../../../components/common/Button.jsx';
import Card from '../../../components/common/Card.jsx';
import ConfirmModal from '../../../components/common/ConfirmModal.jsx';
import Pagination from '../../../components/common/Pagination.jsx';
import { PLATFORM_ICONS, PlatformMark } from '../../../components/common/PlatformMark.jsx';
import SlidePanel from '../../../components/common/SlidePanel.jsx';
import { MoveButtons, useSortRows } from '../../../components/common/useSortRows.jsx';
import ui from '../../../components/common/AdminPage.module.css';
import { pgmPath } from '../../../router/paths.js';
import { createPlatform, deleteImage, deletePlatform, getImage, getPlatforms, sortPlatforms, updatePlatform, uploadImage } from '../../../api/W_Dawon_HOM_PLT_LST_510000.api.js';
import styles from './W_Dawon_HOM_PLT_LST_510000.module.css';

const EMPTY = { dispYn: '', keyword: '' };
const NEW = { platformNm: '', iconNm: 'ti-apps', summaryCn: '', descCn: '', playStoreUrl: '', webUrl: '', dispYn: 'Y', logoYn: 'N', qrYn: 'N' };
const NONE = [];
const IMAGE_MAX = 5 * 1024 * 1024;

/** 올린 이미지 미리보기 — 숨긴 플랫폼도 보이게 관리 API 로 받음 */
function Preview({ platformId, kind, ver }) {
  const [url, setUrl] = useState('');
  useEffect(() => {
    const ac = new AbortController();
    let made = '';
    getImage(platformId, kind, { signal: ac.signal }).then((b) => { made = URL.createObjectURL(b); setUrl(made); }).catch(() => {});
    return () => { ac.abort(); if (made) URL.revokeObjectURL(made); };
  }, [platformId, kind, ver]);
  return url ? <img className={styles.preview} src={url} alt={kind === 'LOGO' ? '로고' : 'QR 코드'} /> : null;
}

function ImageField({ kind, label, help, item, busy, onUpload, onDelete }) {
  const has = item[kind === 'LOGO' ? 'logoYn' : 'qrYn'] === 'Y';
  return (
    <div className={ui.field}>
      <span className={ui.fieldLabel}>{label}</span>
      <div className={styles.image}>
        <div className={styles.imageBox}>{has ? <Preview platformId={item.platformId} kind={kind} ver={item.modDt} /> : <span className={ui.caption}>없음</span>}</div>
        <div className={styles.imageSide}>
          <p className={ui.caption}>{help}</p>
          <div className={ui.bar}>
            <label className={`${styles.file} ${busy ? styles.fileOff : ''}`}>
              {has ? '바꾸기' : '올리기'}
              <input type="file" className={ui.sr} disabled={busy} accept="image/png,image/jpeg,image/webp" aria-label={`${label} 올리기`} onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) onUpload(kind, f); }} />
            </label>
            {has && <Button size="sm" variant="text" className={ui.dangerText} disabled={busy} onClick={() => onDelete(kind)}>지우기</Button>}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function W_Dawon_HOM_PLT_LST_510000() {
  const navigate = useNavigate();
  const [draft, setDraft] = useState(EMPTY);
  const [filter, setFilter] = useState({ ...EMPTY, page: 1, size: 50 });
  const [data, setData] = useState(null);
  const [item, setItem] = useState(null); // 패널에서 고치는 값 (platformId 가 없으면 새 등록)
  const [saved, setSaved] = useState(null); // 저장된 값 — 바뀌었는지 비교
  const [deleting, setDeleting] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [panelMsg, setPanelMsg] = useState(null); // { ok, text }

  const load = useCallback(async (signal) => {
    try {
      setData(await getPlatforms(filter, { signal }));
      setError('');
    } catch (e) {
      if (e.name !== 'AbortError') setError(e.message || '목록을 불러오지 못했습니다.');
    }
  }, [filter]);
  useEffect(() => { const ac = new AbortController(); load(ac.signal); return () => ac.abort(); }, [load]);

  const rows = data?.list ?? NONE;
  const { order, changed, move, reset, ids } = useSortRows(rows, (r) => r.platformId);
  const canSort = Boolean(data) && !filter.dispYn && !filter.keyword && data.totalCnt === rows.length; // 전체가 보일 때만
  const dirty = useMemo(() => Boolean(item) && Object.keys(NEW).some((k) => (item[k] ?? '') !== (saved?.[k] ?? '')), [item, saved]);

  const search = (next) => { setDraft(next); setFilter((f) => ({ ...next, keyword: next.keyword.trim(), page: 1, size: f.size })); };
  const open = (p) => { const v = { ...p, playStoreUrl: p.playStoreUrl ?? '', webUrl: p.webUrl ?? '' }; setItem(v); setSaved(v); setPanelMsg(null); setNotice(''); };
  const close = () => { if (busy || (dirty && !window.confirm('저장하지 않은 내용이 있습니다. 닫을까요?'))) return; setItem(null); };
  const merge = (patch) => { setItem((v) => ({ ...v, ...patch })); setSaved((v) => ({ ...v, ...patch })); };

  async function run(job, okText) {
    setBusy(true);
    setPanelMsg(null);
    try {
      await job();
      if (okText) setPanelMsg({ ok: true, text: okText });
      load();
    } catch (e) {
      setPanelMsg({ ok: false, text: e.message || '저장하지 못했습니다.' });
    } finally {
      setBusy(false);
    }
  }
  const save = () => run(async () => {
    const body = Object.fromEntries(['platformNm', 'iconNm', 'summaryCn', 'descCn', 'playStoreUrl', 'webUrl', 'dispYn'].map((k) => [k, item[k]]));
    if (item.platformId) {
      const d = await updatePlatform({ ...body, platformId: item.platformId, modDt: item.modDt });
      setItem(null);
      setNotice(`'${item.platformNm}'을(를) 저장했습니다. 홈페이지에는 5분 안에 반영됩니다.`);
      return d;
    }
    const d = await createPlatform(body);
    // 등록하면 패널을 닫지 않고 로고·QR 을 이어서 올리게 함. 예전에 삭제한 같은 이름이면 로고·영상이 함께 돌아옴
    const fresh = (await getPlatforms({ page: 1, size: 100 })).list.find((p) => p.platformId === d.platformId);
    open(fresh ?? { ...item, ...d });
    setPanelMsg({ ok: true, text: d.restoredYn === 'Y' ? '예전에 삭제한 플랫폼을 되살렸습니다. 로고와 영상도 함께 돌아왔습니다.' : '등록했습니다. 이어서 로고와 QR을 올릴 수 있습니다.' });
    return d;
  });
  const onUpload = (kind, file) => {
    if (file.size > IMAGE_MAX) { setPanelMsg({ ok: false, text: '이미지는 5MB까지 올릴 수 있습니다.' }); return; }
    run(async () => { const d = await uploadImage({ platformId: item.platformId, modDt: item.modDt, kind, file }); merge({ modDt: d.modDt, [kind === 'LOGO' ? 'logoYn' : 'qrYn']: 'Y' }); }, '이미지를 저장했습니다.');
  };
  const onDeleteImage = (kind) => run(async () => { const d = await deleteImage({ platformId: item.platformId, modDt: item.modDt, kind }); merge({ modDt: d.modDt, [kind === 'LOGO' ? 'logoYn' : 'qrYn']: 'N' }); }, '이미지를 지웠습니다.');
  async function remove() {
    await run(async () => { await deletePlatform(item.platformId, item.modDt); setNotice(`'${item.platformNm}'을(를) 삭제했습니다.`); setItem(null); });
    setDeleting(false);
  }
  async function saveOrder() {
    setBusy(true);
    try { await sortPlatforms(ids); setNotice('순서를 저장했습니다. 홈페이지에는 5분 안에 반영됩니다.'); setError(''); await load(); } catch (e) { setError(e.message); load(); } finally { setBusy(false); }
  }
  const set = (k) => (e) => setItem({ ...item, [k]: e.target.value });

  return (
    <div className={ui.page}>
      <Card as="form" className={ui.search} onSubmit={(e) => { e.preventDefault(); search(draft); }}>
        <label className={ui.field}><span className={ui.fieldLabel}>노출</span>
          <select className={ui.select} value={draft.dispYn} onChange={(e) => setDraft({ ...draft, dispYn: e.target.value })}><option value="">전체</option><option value="Y">노출</option><option value="N">숨김</option></select>
        </label>
        <label className={ui.field}><span className={ui.fieldLabel}>플랫폼 이름</span><input className={ui.input} value={draft.keyword} maxLength={50} onChange={(e) => setDraft({ ...draft, keyword: e.target.value })} /></label>
        <div className={ui.searchButtons}><Button type="submit" size="sm">검색</Button><Button variant="secondary" size="sm" onClick={() => search(EMPTY)}>초기화</Button></div>
      </Card>
      <Card>
        <div className={ui.bar}>
          <p className={`${ui.info} ${styles.grow}`}>고친 내용은 홈페이지에 5분 안에 반영됩니다. {canSort ? '순서는 화살표로 바꾼 뒤 저장하세요.' : '순서는 검색 조건 없이 전체를 볼 때 바꿀 수 있습니다.'}</p>
          {changed && <><Button size="sm" variant="secondary" disabled={busy} onClick={reset}>되돌리기</Button><Button size="sm" disabled={busy} onClick={saveOrder}>순서 저장</Button></>}
          <Button size="sm" onClick={() => open(NEW)}>플랫폼 등록</Button>
        </div>
        {notice && <p className={ui.success} role="status">{notice}</p>}
        {error && <p className={ui.error} role="alert">{error}</p>}
        <div className={ui.tableWrap}>
          <table className={ui.table}>
            <thead><tr>{canSort && <th>순서</th>}<th>로고</th><th>플랫폼</th><th>앱 주소</th><th className={ui.num}>영상</th><th className={ui.num}>문자(30일)</th><th>노출</th><th>마지막 수정</th></tr></thead>
            <tbody>
              {order.map((p, i) => (
                <tr key={p.platformId}>
                  {canSort && <td><MoveButtons index={i} count={order.length} name={p.platformNm} onMove={move} /></td>}
                  <td className={styles.logoCell}>{p.logoYn === 'Y' ? <Preview platformId={p.platformId} kind="LOGO" ver={p.modDt} /> : <PlatformMark platform={p} size="sm" />}</td>
                  <td><button type="button" className={ui.rowButton} onClick={() => open(p)}>{p.platformNm}</button><p className={ui.caption}>{p.summaryCn}</p></td>
                  <td>{p.playStoreUrl ? '있음' : <span className={ui.muted}>없음</span>}</td>
                  <td className={ui.num}><button type="button" className={ui.rowButton} aria-label={`${p.platformNm} 영상 관리`} onClick={() => navigate(`${pgmPath('W_Dawon_HOM_PLT_DTL_510100')}?platformId=${p.platformId}`)}>{p.videoCnt}</button></td>
                  <td className={ui.num}>{p.smsCnt30d}</td>
                  <td><span className={`${ui.badge} ${p.dispYn === 'Y' ? ui.badgeOk : ''}`}>{p.dispYn === 'Y' ? '노출' : '숨김'}</span></td>
                  <td className={ui.nowrap}>{p.modDt.slice(0, 10)} {p.modUserNm ?? '시스템'}</td>
                </tr>
              ))}
              {data && !rows.length && <tr><td colSpan={canSort ? 8 : 7} className={ui.empty}>조건에 맞는 플랫폼이 없습니다</td></tr>}
            </tbody>
          </table>
        </div>
        {data && <Pagination page={filter.page} size={filter.size} totalCnt={data.totalCnt} onChange={(p) => setFilter((f) => ({ ...f, ...p }))} />}
      </Card>

      <SlidePanel open={Boolean(item)} title={item?.platformId ? '플랫폼 수정' : '플랫폼 등록'} onClose={close}
        footer={item && (
          <>
            {item.platformId && <Button variant="text" className={ui.dangerText} disabled={busy} onClick={() => setDeleting(true)}>삭제</Button>}
            <Button variant="secondary" disabled={busy} onClick={close}>닫기</Button>
            <Button disabled={busy || !dirty || !item.platformNm.trim() || !item.summaryCn.trim() || !item.descCn.trim()} onClick={save}>{item.platformId ? '저장' : '등록'}</Button>
          </>
        )}>
        {item && (
          <div className={ui.form}>
            {panelMsg && <p className={panelMsg.ok ? ui.success : ui.error} role={panelMsg.ok ? 'status' : 'alert'}>{panelMsg.text}</p>}
            <label className={ui.field}><span className={ui.fieldLabel}>이름 *</span><input className={ui.input} value={item.platformNm} maxLength={50} onChange={set('platformNm')} /></label>
            <label className={ui.field}><span className={ui.fieldLabel}>한 줄 소개 * ({[...item.summaryCn].length}/50)</span><input className={ui.input} value={item.summaryCn} maxLength={50} onChange={set('summaryCn')} /></label>
            <label className={ui.field}><span className={ui.fieldLabel}>설명 * ({[...item.descCn].length}/1000)</span><textarea className={ui.textarea} value={item.descCn} maxLength={1000} onChange={set('descCn')} /></label>
            <label className={ui.field}><span className={ui.fieldLabel}>Google Play 주소</span><input className={ui.input} type="url" value={item.playStoreUrl} maxLength={300} placeholder="https://play.google.com/store/apps/details?id=" onChange={set('playStoreUrl')} /></label>
            <label className={ui.field}><span className={ui.fieldLabel}>웹 주소</span><input className={ui.input} type="url" value={item.webUrl} maxLength={300} placeholder="https://" onChange={set('webUrl')} /></label>
            <label className={ui.check}><input type="checkbox" checked={item.dispYn === 'Y'} onChange={(e) => setItem({ ...item, dispYn: e.target.checked ? 'Y' : 'N' })} />홈페이지에 노출</label>
            <div className={ui.field}><span className={ui.fieldLabel}>아이콘 (로고가 없을 때 보입니다)</span>
              <div className={styles.icons} role="radiogroup" aria-label="아이콘">
                {PLATFORM_ICONS.map(([cd, nm, Icon]) => <button key={cd} type="button" role="radio" aria-checked={item.iconNm === cd} aria-label={nm} title={nm} className={item.iconNm === cd ? styles.iconOn : ''} onClick={() => setItem({ ...item, iconNm: cd })}><Icon size={22} stroke={1.75} /></button>)}
              </div>
            </div>
            {item.platformId ? (
              <>
                <ImageField kind="LOGO" label="로고" help="PNG·JPG·WEBP, 5MB까지. 배경이 투명한 PNG가 좋습니다. 올리면 바로 저장됩니다." item={item} busy={busy} onUpload={onUpload} onDelete={onDeleteImage} />
                <ImageField kind="QR" label="앱 설치 QR" help="올리지 않으면 Google Play 주소로 만든 QR을 보여 줍니다." item={item} busy={busy} onUpload={onUpload} onDelete={onDeleteImage} />
              </>
            ) : <p className={ui.info}>로고와 QR은 등록한 뒤 올릴 수 있습니다.</p>}
          </div>
        )}
      </SlidePanel>
      <ConfirmModal open={deleting} title="플랫폼 삭제" confirmText="삭제" busy={busy} onClose={() => setDeleting(false)} onConfirm={remove}>
        <p><b>{item?.platformNm}</b>을(를) 삭제할까요? 홈페이지에서 플랫폼과 영상이 사라집니다.</p><p>잠시 빼려면 삭제 대신 &lsquo;홈페이지에 노출&rsquo;을 끄세요. 같은 이름으로 다시 등록하면 되살아납니다.</p>
      </ConfirmModal>
    </div>
  );
}
