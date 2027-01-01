// W_Dawon_HOM_MYP_DSH_520000 — 홈페이지 공지 관리 (WEB 관리자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_HOM_MYP_DSH_520000 (홈페이지 공지 관리).md · 2027-01-01 작성 (D-65)
// 대상: 전체 = 공간다원 홈(공개)·회원 홈, 회원 = 회원 홈, 직원 = 직원의 회원 홈·직원 전용 홈. 회원에게 알림은 보내지 않습니다.
import { useCallback, useEffect, useState } from 'react';
import Button from '../../../components/common/Button.jsx';
import Card from '../../../components/common/Card.jsx';
import ConfirmModal from '../../../components/common/ConfirmModal.jsx';
import Pagination from '../../../components/common/Pagination.jsx';
import SlidePanel from '../../../components/common/SlidePanel.jsx';
import ui from '../../../components/common/AdminPage.module.css';
import { createNotice, deleteNotice, getNotices, updateNotice } from '../../../api/W_Dawon_HOM_MYP_DSH_520000.api.js';

const EMPTY = { noticeTargetCd: '', postStsCd: '', keyword: '' };
const WHERE = { ALL: '로그인하지 않은 사람도 공간다원 홈에서 볼 수 있습니다.', MEMBER: '로그인한 회원의 회원 홈에 보입니다.', STAFF: '공간다원 직원에게만 보입니다.' };
const STS_CLASS = { POSTED: ui.badgeOk, PLANNED: '', ENDED: '' };
/** 지금 (한국 시간) — datetime-local 형식 */
const nowLocal = () => new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 16);
const toInput = (dt) => (dt ? dt.slice(0, 16).replace(' ', 'T') : '');

export default function W_Dawon_HOM_MYP_DSH_520000() {
  const [draft, setDraft] = useState(EMPTY);
  const [filter, setFilter] = useState({ ...EMPTY, page: 1, size: 20 });
  const [data, setData] = useState(null);
  const [form, setForm] = useState(null);
  const [dirty, setDirty] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [formError, setFormError] = useState('');

  const load = useCallback(async (signal) => {
    try {
      setData(await getNotices(filter, { signal }));
      setError('');
    } catch (e) {
      if (e.name !== 'AbortError') setError(e.message || '공지를 불러오지 못했습니다.');
    }
  }, [filter]);
  useEffect(() => { const ac = new AbortController(); load(ac.signal); return () => ac.abort(); }, [load]);

  const search = (next) => { setDraft(next); setFilter((f) => ({ ...next, keyword: next.keyword.trim(), page: 1, size: f.size })); };
  const open = (n) => { setNotice(''); setFormError(''); setDirty(false); setForm(n ? { ...n, postStartDt: toInput(n.postStartDt), postEndDt: toInput(n.postEndDt) } : { noticeTargetCd: 'ALL', noticeTitle: '', noticeCn: '', postStartDt: nowLocal(), postEndDt: '', pinYn: 'N' }); };
  const close = () => { if (busy || (dirty && !window.confirm('저장하지 않은 내용이 있습니다. 닫을까요?'))) return; setForm(null); };
  const change = (patch) => { setDirty(true); setForm((f) => ({ ...f, ...patch })); };
  async function run(job, text) {
    setBusy(true);
    setFormError('');
    try { await job(); setForm(null); setNotice(text); load(); } catch (e) { setFormError(e.message || '저장하지 못했습니다.'); } finally { setBusy(false); setDeleting(false); }
  }
  const save = () => {
    const { homNoticeId, modDt, noticeTargetCd, noticeTitle, noticeCn, postStartDt, postEndDt, pinYn } = form;
    const body = { noticeTargetCd, noticeTitle, noticeCn, postStartDt, postEndDt: postEndDt || null, pinYn };
    run(() => (homNoticeId ? updateNotice({ ...body, homNoticeId, modDt }) : createNotice(body)), '저장했습니다. 홈페이지에는 5분 안에 반영됩니다.');
  };
  const badPeriod = Boolean(form?.postEndDt) && form.postEndDt <= form.postStartDt;

  return (
    <div className={ui.page}>
      <Card as="form" className={ui.search} onSubmit={(e) => { e.preventDefault(); search(draft); }}>
        <label className={ui.field}><span className={ui.fieldLabel}>대상</span><select className={ui.select} value={draft.noticeTargetCd} onChange={(e) => setDraft({ ...draft, noticeTargetCd: e.target.value })}><option value="">모두</option>{(data?.targets ?? []).map((t) => <option key={t.dtlCd} value={t.dtlCd}>{t.dtlNm}</option>)}</select></label>
        <label className={ui.field}><span className={ui.fieldLabel}>게시 상태</span><select className={ui.select} value={draft.postStsCd} onChange={(e) => setDraft({ ...draft, postStsCd: e.target.value })}><option value="">모두</option>{(data?.postStss ?? []).map((t) => <option key={t.dtlCd} value={t.dtlCd}>{t.dtlNm}</option>)}</select></label>
        <label className={ui.field}><span className={ui.fieldLabel}>제목</span><input className={ui.input} value={draft.keyword} maxLength={50} onChange={(e) => setDraft({ ...draft, keyword: e.target.value })} /></label>
        <div className={ui.searchButtons}><Button type="submit" size="sm">검색</Button><Button variant="secondary" size="sm" onClick={() => search(EMPTY)}>초기화</Button></div>
      </Card>
      <Card>
        <div className={ui.bar}><span className={ui.barText}>공지</span><Button size="sm" onClick={() => open(null)}>공지 등록</Button></div>
        {notice && <p className={ui.success} role="status">{notice}</p>}
        {error && <p className={ui.error} role="alert">{error}</p>}
        <div className={ui.tableWrap}>
          <table className={ui.table}>
            <thead><tr><th>대상</th><th>제목</th><th>게시 기간</th><th>상태</th><th>마지막 수정</th></tr></thead>
            <tbody>
              {(data?.list ?? []).map((n) => (
                <tr key={n.homNoticeId}>
                  <td className={ui.nowrap}>{n.noticeTargetNm}</td>
                  <td><button type="button" className={ui.rowButton} onClick={() => open(n)}>{n.noticeTitle}</button>{n.pinYn === 'Y' && <> <span className={`${ui.badge} ${ui.badgeDark}`}>고정</span></>}</td>
                  <td className={ui.nowrap}>{n.postStartDt.slice(0, 16)} ~ {n.postEndDt?.slice(0, 16) ?? '계속'}</td>
                  <td><span className={`${ui.badge} ${STS_CLASS[n.postStsCd]}`}>{n.postStsNm}</span></td>
                  <td className={ui.nowrap}>{n.modDt.slice(0, 10)} {n.modUserNm ?? '시스템'}</td>
                </tr>
              ))}
              {data && !data.list.length && <tr><td colSpan={5} className={ui.empty}>등록된 공지가 없습니다</td></tr>}
            </tbody>
          </table>
        </div>
        {data && <Pagination page={filter.page} size={filter.size} totalCnt={data.totalCnt} onChange={(p) => setFilter((f) => ({ ...f, ...p }))} />}
      </Card>

      <SlidePanel open={Boolean(form)} title={form?.homNoticeId ? '공지 수정' : '공지 등록'} onClose={close}
        footer={form && (
          <>
            {form.homNoticeId && <Button variant="text" className={ui.dangerText} disabled={busy} onClick={() => setDeleting(true)}>삭제</Button>}
            <Button variant="secondary" disabled={busy} onClick={close}>닫기</Button>
            <Button disabled={busy || !dirty || badPeriod || !form.postStartDt || !form.noticeTitle.trim() || !form.noticeCn.trim()} onClick={save}>저장</Button>
          </>
        )}>
        {form && (
          <div className={ui.form}>
            {formError && <p className={ui.error} role="alert">{formError}</p>}
            <label className={ui.field}><span className={ui.fieldLabel}>대상 *</span><select className={ui.select} value={form.noticeTargetCd} onChange={(e) => change({ noticeTargetCd: e.target.value })}>{data.targets.map((t) => <option key={t.dtlCd} value={t.dtlCd}>{t.dtlNm}</option>)}</select></label>
            <p className={ui.info}>{WHERE[form.noticeTargetCd]} 회원에게 알림은 보내지 않습니다.</p>
            <label className={ui.field}><span className={ui.fieldLabel}>제목 *</span><input className={ui.input} value={form.noticeTitle} maxLength={100} onChange={(e) => change({ noticeTitle: e.target.value })} /></label>
            <label className={ui.field}><span className={ui.fieldLabel}>내용 * ({[...form.noticeCn].length}/5000)</span><textarea className={ui.textarea} rows={10} value={form.noticeCn} maxLength={5000} onChange={(e) => change({ noticeCn: e.target.value })} /></label>
            <p className={ui.info}>글자와 줄바꿈만 보입니다.</p>
            <div className={ui.pair}>
              <label className={ui.field}><span className={ui.fieldLabel}>게시 시작 *</span><input className={ui.input} type="datetime-local" value={form.postStartDt} onChange={(e) => change({ postStartDt: e.target.value })} /></label>
              <label className={ui.field}><span className={ui.fieldLabel}>게시 종료 (비우면 계속)</span><input className={ui.input} type="datetime-local" value={form.postEndDt} onChange={(e) => change({ postEndDt: e.target.value })} /></label>
            </div>
            {badPeriod && <p className={ui.error}>게시 종료는 시작보다 뒤여야 합니다.</p>}
            <label className={ui.check}><input type="checkbox" checked={form.pinYn === 'Y'} onChange={(e) => change({ pinYn: e.target.checked ? 'Y' : 'N' })} />목록 맨 위에 고정</label>
          </div>
        )}
      </SlidePanel>
      <ConfirmModal open={deleting} title="공지 삭제" confirmText="삭제" busy={busy} onClose={() => setDeleting(false)} onConfirm={() => run(() => deleteNotice(form.homNoticeId, form.modDt), '삭제했습니다. 홈페이지에는 5분 안에 반영됩니다.')}>
        <p><b>{form?.noticeTitle}</b> 공지를 삭제할까요?</p>
      </ConfirmModal>
    </div>
  );
}
