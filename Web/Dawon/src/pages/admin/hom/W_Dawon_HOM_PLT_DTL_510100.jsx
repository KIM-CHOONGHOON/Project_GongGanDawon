// W_Dawon_HOM_PLT_DTL_510100 — 플랫폼 영상 관리 (WEB 관리자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_HOM_PLT_DTL_510100 (플랫폼 영상 관리).md · 2027-01-01 작성 (D-65)
// 플랫폼을 고르고 유튜브 영상을 등록·수정·순서 변경합니다. 유튜브에서 제목을 가져오지 않으므로 직접 입력합니다.
import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Button from '../../../components/common/Button.jsx';
import Card from '../../../components/common/Card.jsx';
import Chip from '../../../components/common/Chip.jsx';
import ConfirmModal from '../../../components/common/ConfirmModal.jsx';
import Modal from '../../../components/common/Modal.jsx';
import { MoveButtons, useSortRows } from '../../../components/common/useSortRows.jsx';
import { formatDuration } from '../../../components/common/VideoBox.jsx';
import ui from '../../../components/common/AdminPage.module.css';
import { createVideo, deleteVideo, getVideos, sortVideos, updateVideo } from '../../../api/W_Dawon_HOM_PLT_DTL_510100.api.js';
import styles from './W_Dawon_HOM_PLT_DTL_510100.module.css';

const NONE = [];
/** 미리보기용 영상 ID — 최종 확인은 서버가 합니다 */
const idOf = (s) => /^[A-Za-z0-9_-]{11}$/.exec(s.trim())?.[0] ?? /(?:youtu\.be\/|[?&]v=|\/(?:shorts|embed|live)\/)([A-Za-z0-9_-]{11})(?![A-Za-z0-9_-])/.exec(s)?.[1] ?? '';
/** '1:15' 또는 '1:02:03' → 초. 빈 값은 null, 잘못된 값은 NaN */
function toSec(s) {
  if (!s.trim()) return null;
  const m = /^(?:(\d{1,2}):)?(\d{1,3}):([0-5]\d)$/.exec(s.trim());
  return m ? Number(m[1] ?? 0) * 3600 + Number(m[2]) * 60 + Number(m[3]) : NaN;
}

export default function W_Dawon_HOM_PLT_DTL_510100() {
  const [params, setParams] = useSearchParams();
  const platformId = params.get('platformId') ?? '';
  const [data, setData] = useState(null);
  const [form, setForm] = useState(null); // { videoId?, modDt?, youtube, videoTitle, duration, dispYn }
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [formError, setFormError] = useState('');

  const load = useCallback(async (signal) => {
    try {
      setData(await getVideos(platformId, { signal }));
      setError('');
    } catch (e) {
      if (e.name !== 'AbortError') setError(e.message || '영상을 불러오지 못했습니다.');
    }
  }, [platformId]);
  useEffect(() => { const ac = new AbortController(); load(ac.signal); return () => ac.abort(); }, [load]);

  const videos = data?.videos ?? NONE;
  const { order, changed, move, reset, ids } = useSortRows(videos, (v) => v.videoId);
  const current = data?.platforms.find((p) => p.platformId === data.platformId);
  const sec = form ? toSec(form.duration) : null;
  const youtubeId = form ? idOf(form.youtube) : '';

  async function run(job, text, onFail) {
    setBusy(true);
    try { await job(); setNotice(text); setError(''); await load(); } catch (e) { onFail(e.message || '저장하지 못했습니다.'); } finally { setBusy(false); }
  }
  const open = (v) => { setFormError(''); setNotice(''); setForm(v ? { ...v, youtube: v.youtubeVideoId, duration: formatDuration(v.durationSec) } : { youtube: '', videoTitle: '', duration: '', dispYn: 'Y' }); };
  const save = () => run(async () => {
    const body = { videoTitle: form.videoTitle, durationSec: sec, dispYn: form.dispYn };
    if (form.videoId) await updateVideo({ ...body, videoId: form.videoId, modDt: form.modDt });
    else await createVideo({ ...body, platformId: data.platformId, youtube: form.youtube });
    setForm(null);
  }, '저장했습니다. 홈페이지에는 5분 안에 반영됩니다.', setFormError);

  return (
    <div className={ui.page}>
      <Card>
        <div className={styles.chips} role="group" aria-label="플랫폼">
          {(data?.platforms ?? []).map((p) => <Chip key={p.platformId} selected={p.platformId === data.platformId} onClick={() => { setNotice(''); setParams({ platformId: p.platformId }, { replace: true }); }}>{p.platformNm} {p.videoCnt}{p.dispYn === 'N' && ' (숨김)'}</Chip>)}
        </div>
      </Card>
      <Card>
        <div className={ui.bar}>
          <span className={ui.barText}>{current?.platformNm} 영상 {videos.length}개</span>
          {changed && <><Button size="sm" variant="secondary" disabled={busy} onClick={reset}>되돌리기</Button><Button size="sm" disabled={busy} onClick={() => run(() => sortVideos(data.platformId, ids), '순서를 저장했습니다. 홈페이지에는 5분 안에 반영됩니다.', (m) => { setError(m); load(); })}>순서 저장</Button></>}
          <Button size="sm" disabled={!current} onClick={() => open(null)}>영상 등록</Button>
        </div>
        {current?.dispYn === 'N' && <p className={ui.info}>숨긴 플랫폼이라 영상도 홈페이지에 보이지 않습니다.</p>}
        {notice && <p className={ui.success} role="status">{notice}</p>}
        {error && <p className={ui.error} role="alert">{error}</p>}
        <div className={ui.tableWrap}>
          <table className={ui.table}>
            <thead><tr><th>순서</th><th>영상</th><th>제목</th><th className={ui.num}>길이</th><th>노출</th><th>마지막 수정</th><th><span className={ui.sr}>삭제</span></th></tr></thead>
            <tbody>
              {order.map((v, i) => (
                <tr key={v.videoId}>
                  <td><MoveButtons index={i} count={order.length} name={v.videoTitle} onMove={move} /></td>
                  <td><img className={styles.thumb} src={`https://i.ytimg.com/vi/${v.youtubeVideoId}/mqdefault.jpg`} alt="" loading="lazy" /></td>
                  <td><button type="button" className={ui.rowButton} onClick={() => open(v)}>{v.videoTitle}</button><p className={ui.caption}>{v.youtubeVideoId}</p></td>
                  <td className={ui.num}>{formatDuration(v.durationSec) || '-'}</td>
                  <td><span className={`${ui.badge} ${v.dispYn === 'Y' ? ui.badgeOk : ''}`}>{v.dispYn === 'Y' ? '노출' : '숨김'}</span></td>
                  <td className={ui.nowrap}>{v.modDt.slice(0, 10)} {v.modUserNm ?? '시스템'}</td>
                  <td><Button size="sm" variant="text" className={ui.dangerText} aria-label={`${v.videoTitle} 삭제`} onClick={() => setDeleting(v)}>삭제</Button></td>
                </tr>
              ))}
              {data && !videos.length && <tr><td colSpan={7} className={ui.empty}>등록된 영상이 없습니다</td></tr>}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={Boolean(form)} title={form?.videoId ? '영상 수정' : '영상 등록'} width={560} closeOnDim={false} onClose={() => !busy && setForm(null)}
        footer={form && <><Button variant="secondary" disabled={busy} onClick={() => setForm(null)}>취소</Button><Button disabled={busy || !form.videoTitle.trim() || !youtubeId || Number.isNaN(sec)} onClick={save}>저장</Button></>}>
        {form && (
          <div className={ui.form}>
            {formError && <p className={ui.error} role="alert">{formError}</p>}
            <label className={ui.field}><span className={ui.fieldLabel}>유튜브 주소 또는 영상 ID *</span><input className={ui.input} value={form.youtube} maxLength={500} disabled={Boolean(form.videoId)} placeholder="https://youtu.be/…" onChange={(e) => setForm({ ...form, youtube: e.target.value })} /></label>
            {form.videoId && <p className={ui.info}>다른 영상으로 바꾸려면 삭제한 뒤 새로 등록하세요.</p>}
            {form.youtube.trim() && !youtubeId && <p className={ui.error}>영상 주소를 확인해 주세요.</p>}
            {youtubeId && <iframe className={styles.player} src={`https://www.youtube-nocookie.com/embed/${youtubeId}?rel=0`} title="영상 미리보기" allow="encrypted-media; picture-in-picture" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />}
            <label className={ui.field}><span className={ui.fieldLabel}>제목 *</span><input className={ui.input} value={form.videoTitle} maxLength={100} onChange={(e) => setForm({ ...form, videoTitle: e.target.value })} /></label>
            <label className={ui.field}><span className={ui.fieldLabel}>길이 (분:초)</span><input className={ui.input} value={form.duration} maxLength={9} placeholder="예: 1:15" onChange={(e) => setForm({ ...form, duration: e.target.value })} /></label>
            {Number.isNaN(sec) && <p className={ui.error}>길이는 1:15처럼 입력해 주세요.</p>}
            <label className={ui.check}><input type="checkbox" checked={form.dispYn === 'Y'} onChange={(e) => setForm({ ...form, dispYn: e.target.checked ? 'Y' : 'N' })} />홈페이지에 노출</label>
          </div>
        )}
      </Modal>
      <ConfirmModal open={Boolean(deleting)} title="영상 삭제" confirmText="삭제" busy={busy} onClose={() => setDeleting(null)} onConfirm={async () => { await run(() => deleteVideo(deleting.videoId, deleting.modDt), '삭제했습니다. 홈페이지에는 5분 안에 반영됩니다.', (m) => { setError(m); load(); }); setDeleting(null); }}>
        <p><b>{deleting?.videoTitle}</b>을(를) 홈페이지에서 삭제할까요? 유튜브의 영상은 그대로 있습니다.</p>
      </ConfirmModal>
    </div>
  );
}
