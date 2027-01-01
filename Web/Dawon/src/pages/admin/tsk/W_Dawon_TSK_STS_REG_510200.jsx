// W_Dawon_TSK_STS_REG_510200 — 업무 상태 이력·증빙 관리 (WEB 관리자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_TSK_STS_REG_510200 (업무 상태 이력·증빙 관리).md · 2027-01-01 작성 (D-67)
// 증빙은 파일 이름만 보이고, 관리자가 누를 때만 엽니다. 업무 상태는 관리자가 대신 바꾸지 않습니다.
import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Button from '../../../components/common/Button.jsx';
import Card from '../../../components/common/Card.jsx';
import Modal from '../../../components/common/Modal.jsx';
import Pagination from '../../../components/common/Pagination.jsx';
import ReasonModal from '../../../components/common/ReasonModal.jsx';
import SlidePanel from '../../../components/common/SlidePanel.jsx';
import TaskStatusChip from '../../../components/common/TaskStatusChip.jsx';
import useFetch from '../../../components/common/useFetch.js';
import { dtText, periodText } from '../../../components/common/taskFormat.js';
import ui from '../../../components/common/AdminPage.module.css';
import { deleteFiles, getFile, getTask, getTasks } from '../../../api/W_Dawon_TSK_STS_REG_510200.api.js';

const EMPTY = { taskStsCd: '', taskTypeCd: '', dueFromDt: '', dueToDt: '', assigneeKeyword: '', keyword: '' };
const dt = (v) => (v ? v.slice(0, 16) : '-');
const sizeText = (n) => (n >= 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)}MB` : `${Math.max(1, Math.round(n / 1024))}KB`);
const FILE_STS = { DELETED: '삭제됨', EXPIRED: '보관 기간 지남' };

export default function W_Dawon_TSK_STS_REG_510200() {
  const [params, setParams] = useSearchParams();
  const roomId = params.get('roomId') ?? '';
  const [draft, setDraft] = useState(EMPTY);
  const [cond, setCond] = useState({ ...EMPTY, page: 1, size: 20 });
  const [taskId, setTaskId] = useState(params.get('taskId') ?? '');
  const [checked, setChecked] = useState([]);
  const [asking, setAsking] = useState(false);
  const [tell, setTell] = useState(true);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [fileError, setFileError] = useState('');
  const [modalError, setModalError] = useState('');
  const [view, setView] = useState(null); // { nm, url }

  const { data, error, reload } = useFetch(useCallback((signal) => getTasks({ ...cond, roomId }, { signal }), [cond, roomId]), { failText: '업무를 불러오지 못했습니다.' });
  const loadTask = useCallback((signal) => getTask(taskId, { signal }), [taskId]);
  const { data: got, error: detailError, reload: reloadTask } = useFetch(taskId ? loadTask : null, { failText: '업무를 불러오지 못했습니다.' });
  const detail = got?.task.taskId === taskId ? got : null;
  useEffect(() => { setChecked([]); setNotice(''); setFileError(''); }, [taskId]);
  useEffect(() => () => { if (view) URL.revokeObjectURL(view.url); }, [view]);

  const search = (next) => { setDraft(next); setCond((c) => ({ ...next, page: 1, size: c.size })); };
  const field = (k) => ({ value: draft[k], onChange: (e) => setDraft({ ...draft, [k]: e.target.value }) });

  async function openFile(f) {
    setFileError('');
    try {
      const url = URL.createObjectURL(await getFile(f.fileId));
      if (f.fileTypeCd === 'IMAGE') { setView({ nm: f.orgFileNm, url }); return; }
      const a = document.createElement('a');
      a.href = url;
      a.download = f.orgFileNm;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 10000);
    } catch (e) {
      setFileError(e.message || '파일을 열지 못했습니다.');
    }
  }

  async function remove(reasonCn) {
    setBusy(true);
    setModalError('');
    try {
      const d = await deleteFiles({ taskId, fileIds: checked, reasonCn, noticeInRoomYn: tell ? 'Y' : 'N' });
      setAsking(false);
      setChecked([]);
      setNotice(`증빙 파일 ${d.deletedCnt}개를 삭제하고 올린 회원에게 알렸습니다.`);
      await Promise.all([reloadTask(), reload()]);
    } catch (e) {
      setModalError(e.message || '삭제하지 못했습니다.');
    } finally {
      setBusy(false);
    }
  }

  const task = detail?.task;
  return (
    <div className={ui.page}>
      <Card as="form" className={ui.search} onSubmit={(e) => { e.preventDefault(); search(draft); }}>
        <label className={ui.field}><span className={ui.fieldLabel}>상태</span><select className={ui.select} {...field('taskStsCd')}><option value="">전체</option><option value="PENDING">대기</option><option value="DONE">완료</option><option value="DELAYED">지연</option><option value="INCOMPLETE">미완료</option></select></label>
        <label className={ui.field}><span className={ui.fieldLabel}>유형</span><select className={ui.select} {...field('taskTypeCd')}><option value="">전체</option>{(data?.taskTypes ?? []).map((t) => <option key={t.dtlCd} value={t.dtlCd}>{t.dtlNm}</option>)}</select></label>
        <label className={ui.field}><span className={ui.fieldLabel}>마감 시작일</span><input className={ui.input} type="date" max={draft.dueToDt || undefined} {...field('dueFromDt')} /></label>
        <label className={ui.field}><span className={ui.fieldLabel}>마감 종료일</span><input className={ui.input} type="date" min={draft.dueFromDt || undefined} {...field('dueToDt')} /></label>
        <label className={ui.field}><span className={ui.fieldLabel}>담당자·참석자</span><input className={ui.input} maxLength={50} {...field('assigneeKeyword')} /></label>
        <label className={ui.field}><span className={ui.fieldLabel}>제목</span><input className={ui.input} maxLength={50} {...field('keyword')} /></label>
        <div className={ui.searchButtons}><Button type="submit" size="sm">조회</Button><Button variant="secondary" size="sm" onClick={() => { setParams({}); search(EMPTY); }}>초기화</Button></div>
      </Card>
      {roomId && <div className={ui.bar}><p className={`${ui.info} ${ui.barText}`}>한 대화방의 업무만 보고 있습니다{data?.tasks[0] ? `: ${data.tasks[0].roomNm}` : ''}</p><Button size="sm" variant="secondary" onClick={() => setParams({})}>전체 보기</Button></div>}
      {error && <p className={ui.error} role="alert">{error}</p>}
      <Card>
        <p className={ui.caption}>전체 {(data?.totalCnt ?? 0).toLocaleString('ko-KR')}건</p>
        <div className={ui.tableWrap}>
          <table className={ui.table}>
            <thead><tr><th>상태</th><th>제목</th><th>유형</th><th>대화방</th><th>담당자</th><th>마감</th><th>상태 변경</th><th className={ui.num}>증빙</th></tr></thead>
            <tbody>
              {(data?.tasks ?? []).map((t) => (
                <tr key={t.taskId} className={t.taskId === taskId ? ui.selectedRow : undefined}>
                  <td className={ui.nowrap}><TaskStatusChip cd={t.taskStsCd} /></td><td><button type="button" className={ui.rowButton} onClick={() => setTaskId(t.taskId)}>{t.taskTitle}</button></td><td>{t.taskTypeNm}</td><td>{t.roomNm}</td>
                  <td>{t.assigneeUserNm}{t.mbrCnt > 1 ? ` 외 ${t.mbrCnt - 1}명` : ''}</td><td className={ui.nowrap}>{dtText(t.dueDt, t.allDayYn)}</td><td className={ui.nowrap}>{dt(t.lastStsDt)}</td><td className={ui.num}>{t.fileCnt}</td>
                </tr>
              ))}
              {data && !data.tasks.length && <tr><td colSpan={8} className={ui.empty}>조건에 맞는 업무가 없습니다</td></tr>}
            </tbody>
          </table>
        </div>
        <Pagination page={cond.page} size={cond.size} totalCnt={data?.totalCnt ?? 0} onChange={(p) => setCond((c) => ({ ...c, ...p }))} />
      </Card>

      <SlidePanel open={Boolean(taskId)} title={task?.taskTitle ?? '업무'} onClose={() => setTaskId('')}
        footer={<Button variant="danger" disabled={!checked.length} onClick={() => { setModalError(''); setTell(true); setAsking(true); }}>고른 증빙 삭제{checked.length ? ` (${checked.length})` : ''}</Button>}>
        <div className={ui.stack}>
          {(detailError || fileError) && <p className={ui.error} role="alert">{detailError || fileError}</p>}
          {notice && <p className={ui.success} role="status">{notice}</p>}
          {task && (
            <>
              <div><TaskStatusChip cd={task.taskStsCd} /></div>
              <p className={ui.info}>{task.taskTypeNm} · {periodText(task)}{task.placeNm ? ` · ${task.placeNm}` : ''}<br />{task.roomNm}{task.closedYn === 'Y' ? ' (종료된 대화방)' : ''} · 등록 {task.regUserNm ?? '-'} {dt(task.regDt)}{task.changedDueDt ? <><br />변경 예정 {dt(task.changedDueDt)}</> : null}</p>
              {task.taskCn && <p className={ui.info} style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{task.taskCn}</p>}
              <h3 className={ui.barText}>참석자·담당자</h3>
              <table className={ui.table}>
                <thead><tr><th>이름</th><th>역할</th><th>참석</th><th>상태</th></tr></thead>
                <tbody>{detail.members.map((m) => <tr key={m.userId}><td>{m.userNm}{m.leftYn === 'Y' && <span className={ui.muted}> (나감)</span>}</td><td>{m.taskMbrRoleNm}</td><td>{m.confirmStsNm}</td><td><TaskStatusChip cd={m.taskStsCd} /></td></tr>)}</tbody>
              </table>
              <h3 className={ui.barText}>상태 이력과 증빙</h3>
              {!detail.logs.length && <p className={ui.info}>아직 상태를 바꾼 기록이 없습니다.</p>}
              {detail.logs.map((l) => (
                <Card key={l.stsLogId}>
                  <div className={ui.bar}><TaskStatusChip cd={l.afterStsCd} /><span className={ui.caption}>{l.regUserNm ?? '-'} · {dt(l.regDt)}</span></div>
                  {(l.reasonNm || l.reasonCn) && <p className={ui.info} style={{ overflowWrap: 'anywhere' }}>사유: {[l.reasonNm, l.reasonCn].filter(Boolean).join(' · ')}</p>}
                  {l.files.map((f) => (
                    <div key={f.fileId} className={ui.check} style={{ width: '100%' }}>
                      {f.fileStsCd === 'ACTIVE'
                        ? <><input type="checkbox" aria-label={`${f.orgFileNm} 고르기`} checked={checked.includes(f.fileId)} disabled={!checked.includes(f.fileId) && checked.length >= 10} onChange={(e) => setChecked(e.target.checked ? [...checked, f.fileId] : checked.filter((x) => x !== f.fileId))} /><button type="button" className={ui.rowButton} style={{ overflowWrap: 'anywhere' }} onClick={() => openFile(f)}>{f.orgFileNm}</button><span className={ui.caption}>{sizeText(f.fileSize)}</span></>
                        : <span className={ui.muted} style={{ overflowWrap: 'anywhere' }}>{f.orgFileNm} ({FILE_STS[f.fileStsCd]})</span>}
                    </div>
                  ))}
                </Card>
              ))}
              <p className={ui.info}>증빙은 파일 이름을 누를 때만 열립니다. 업무 확인에 꼭 필요할 때만 여세요. 증빙은 올린 지 15일이 지나면 자동으로 삭제됩니다.</p>
            </>
          )}
        </div>
      </SlidePanel>
      <Modal open={Boolean(view)} title={view?.nm} width={800} onClose={() => setView(null)}>{view && <img src={view.url} alt={view.nm} style={{ display: 'block', maxWidth: '100%', maxHeight: '65vh', margin: '0 auto' }} />}</Modal>
      <ReasonModal open={asking} danger title="증빙 파일 삭제" confirmLabel="삭제" loading={busy} error={modalError} onConfirm={remove} onClose={() => setAsking(false)}
        description={<p>증빙 파일 {checked.length}개를 삭제합니다. 회원도 바로 볼 수 없고, 한 시간 안에 저장소에서 영구 삭제되어 되돌릴 수 없습니다. 업무 상태와 이력은 그대로 남습니다.</p>}>
        {task?.closedYn === 'N' && <label className={ui.check}><input type="checkbox" checked={tell} onChange={(e) => setTell(e.target.checked)} /> 대화방에도 안내 글 남기기 (사유는 넣지 않음)</label>}
      </ReasonModal>
    </div>
  );
}
