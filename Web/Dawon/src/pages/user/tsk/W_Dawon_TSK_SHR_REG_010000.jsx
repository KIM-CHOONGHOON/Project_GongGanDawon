// W_Dawon_TSK_SHR_REG_010000 — 일정·약속·업무 공유 등록·수정·취소 (WEB 일반 사용자, 오른쪽 패널 480px)
// 거래별 MD: docs/Web/Dawon/W_Dawon_TSK_SHR_REG_010000 (일정·약속·업무 공유 등록).md · 2027-01-01 작성 (D-63)
// 라우터(router/TaskOverlay.jsx)가 지금 화면 위에 겹쳐 그립니다. roomId 면 등록, taskId 면 수정입니다.
import { useEffect, useMemo, useState } from 'react';
import Button from '../../../components/common/Button.jsx';
import Modal from '../../../components/common/Modal.jsx';
import SlidePanel from '../../../components/common/SlidePanel.jsx';
import { todayKst } from '../../../components/common/taskFormat.js';
import { cancelTask, getForm, postTask, putTask } from '../../../api/W_Dawon_TSK_SHR_REG_010000.api.js';
import styles from './W_Dawon_TSK_SHR_REG_010000.module.css';

/** 종일 ↔ 시각 입력 전환 */
const toInput = (dt, allDay) => (dt ? (allDay ? dt.slice(0, 10) : dt.slice(0, 16).replace(' ', 'T')) : '');
const switchAllDay = (v, allDay, time) => (v ? (allDay ? v.slice(0, 10) : `${v.slice(0, 10)}T${time}`) : '');

export default function W_Dawon_TSK_SHR_REG_010000({ roomId, taskId, date, onClose }) {
  const [info, setInfo] = useState(null);
  const [form, setForm] = useState(null);
  const [keyword, setKeyword] = useState('');
  const [dirty, setDirty] = useState(false);
  const [ask, setAsk] = useState(null); // 'close' | 'cancel'
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const ac = new AbortController();
    getForm({ roomId, taskId, signal: ac.signal }).then((d) => {
      setInfo(d);
      const t = d.task;
      const day = /^\d{4}-\d{2}-\d{2}$/.test(date ?? '') ? date : todayKst();
      setForm(t ? {
        taskTypeCd: t.taskTypeCd, taskTitle: t.taskTitle, taskCn: t.taskCn ?? '', placeNm: t.placeNm ?? '', allDay: t.allDayYn === 'Y',
        startDt: toInput(t.startDt, t.allDayYn === 'Y'), dueDt: toInput(t.dueDt, t.allDayYn === 'Y'), teamId: t.teamId ?? '', roles: Object.fromEntries(t.members.map((m) => [m.userId, m.taskMbrRoleCd])),
      } : {
        taskTypeCd: 'SCHEDULE', taskTitle: '', taskCn: '', placeNm: '', allDay: false, startDt: `${day}T09:00`, dueDt: `${day}T10:00`, teamId: '',
        roles: Object.fromEntries(d.members.filter((m) => m.meYn === 'Y').map((m) => [m.userId, 'ASSIGNEE'])),
      });
    }).catch((e) => { if (e.name !== 'AbortError') setError(e.message || '불러오지 못했습니다.'); });
    return () => ac.abort();
  }, [roomId, taskId, date]);

  const set = (patch) => { setForm((f) => ({ ...f, ...patch })); setDirty(true); };
  const members = useMemo(() => (info?.members ?? []).filter((m) => m.dispNm.toLowerCase().includes(keyword.trim().toLowerCase())), [info, keyword]);
  const close = () => (dirty ? setAsk('close') : onClose());

  const pickTeam = (teamId) => {
    const team = info.teams.find((t) => t.teamId === teamId);
    // 팀을 고르면 팀원을 참석자로 더합니다(이미 정한 역할은 그대로)
    set({ teamId, roles: team ? { ...Object.fromEntries(team.userIds.map((id) => [id, 'ATTENDEE'])), ...form.roles } : form.roles });
  };
  const setRole = (userId, role) => {
    const roles = { ...form.roles };
    if (role) roles[userId] = role;
    else delete roles[userId];
    set({ roles });
  };

  const run = async (job) => {
    setBusy(true);
    setError('');
    try {
      await job();
      onClose();
    } catch (e) {
      setError(e.message || '저장하지 못했습니다.');
      setAsk(null);
      setBusy(false);
    }
  };
  const save = () => {
    const { allDay, roles, teamId, ...rest } = form;
    const body = {
      ...rest, allDayYn: allDay ? 'Y' : 'N', teamId: teamId || null, placeNm: form.taskTypeCd === 'APPOINTMENT' ? form.placeNm : '',
      members: Object.entries(roles).map(([userId, taskMbrRoleCd]) => ({ userId, taskMbrRoleCd })),
    };
    run(() => (taskId ? putTask({ taskId, ...body }) : postTask({ roomId, ...body })));
  };

  const roleList = Object.values(form?.roles ?? {});
  const late = form?.startDt && form.dueDt && form.startDt > form.dueDt;
  const ready = form && form.taskTitle.trim() && form.dueDt && !late && roleList.includes('ASSIGNEE');

  return (
    <SlidePanel
      open
      title={taskId ? '일정 수정' : '일정 등록'}
      onClose={close}
      footer={(
        <>
          {taskId && info && <Button variant="text" className={styles.cancelTask} disabled={busy} onClick={() => setAsk('cancel')}>일정 취소</Button>}
          <Button variant="secondary" disabled={busy} onClick={close}>닫기</Button>
          <Button disabled={!ready || busy} onClick={save}>{busy ? '저장 중…' : taskId ? '저장' : '공유하기'}</Button>
        </>
      )}
    >
      {error && <p className={styles.error} role="alert">{error}</p>}
      {form && (
        <div className={styles.form}>
          <p className={styles.caption}>{info.roomNm}</p>
          <div className={styles.seg} role="radiogroup" aria-label="유형">
            {info.taskTypes.map((t) => (
              <button key={t.dtlCd} type="button" role="radio" aria-checked={form.taskTypeCd === t.dtlCd} className={form.taskTypeCd === t.dtlCd ? styles.on : ''} onClick={() => set({ taskTypeCd: t.dtlCd })}>{t.dtlNm}</button>
            ))}
          </div>
          <label className={styles.field}><span>제목 *</span><input value={form.taskTitle} maxLength={200} onChange={(e) => set({ taskTitle: e.target.value })} /></label>
          {form.taskTypeCd === 'APPOINTMENT' && <label className={styles.field}><span>장소</span><input value={form.placeNm} maxLength={200} onChange={(e) => set({ placeNm: e.target.value })} /></label>}
          <label className={styles.check}>
            <input type="checkbox" checked={form.allDay} onChange={(e) => set({ allDay: e.target.checked, startDt: switchAllDay(form.startDt, e.target.checked, '09:00'), dueDt: switchAllDay(form.dueDt, e.target.checked, '18:00') })} />
            <span>종일</span>
          </label>
          <div className={styles.two}>
            <label className={styles.field}><span>시작</span><input type={form.allDay ? 'date' : 'datetime-local'} value={form.startDt} max="2099-12-31T23:59" onChange={(e) => set({ startDt: e.target.value, dueDt: form.dueDt && e.target.value > form.dueDt ? e.target.value : form.dueDt })} /></label>
            <label className={styles.field}><span>{form.taskTypeCd === 'APPOINTMENT' ? '끝' : '마감'} *</span><input type={form.allDay ? 'date' : 'datetime-local'} value={form.dueDt} max="2099-12-31T23:59" aria-invalid={late || undefined} onChange={(e) => set({ dueDt: e.target.value })} /></label>
          </div>
          {late && <p className={styles.error} role="alert">마감 일시는 시작 일시와 같거나 뒤여야 합니다.</p>}
          <label className={styles.field}><span>내용</span><textarea rows={4} maxLength={4000} value={form.taskCn} onChange={(e) => set({ taskCn: e.target.value })} /></label>
          {info.teams.length > 0 && (
            <label className={styles.field}>
              <span>팀</span>
              <select value={form.teamId} onChange={(e) => pickTeam(e.target.value)}>
                <option value="">대화방 전체</option>
                {info.teams.map((t) => <option key={t.teamId} value={t.teamId}>{t.teamNm}</option>)}
              </select>
            </label>
          )}
          <div className={styles.field}>
            <span>참석자·담당자 * <em>{roleList.length}명</em></span>
            {info.members.length > 8 && <input value={keyword} placeholder="이름 찾기" aria-label="참여자 이름 찾기" onChange={(e) => setKeyword(e.target.value)} />}
            <ul className={styles.members}>
              {members.map((m) => (
                <li key={m.userId}>
                  <span className={styles.name}>{m.dispNm}{m.meYn === 'Y' && ' (나)'}</span>
                  <span className={styles.roles} role="radiogroup" aria-label={`${m.dispNm} 역할`}>
                    {[{ dtlCd: '', dtlNm: '제외' }, ...info.mbrRoles].map((r) => (
                      <button key={r.dtlCd} type="button" role="radio" aria-checked={(form.roles[m.userId] ?? '') === r.dtlCd} className={(form.roles[m.userId] ?? '') === r.dtlCd ? styles.on : ''} onClick={() => setRole(m.userId, r.dtlCd)}>{r.dtlNm}</button>
                    ))}
                  </span>
                </li>
              ))}
            </ul>
            {!roleList.includes('ASSIGNEE') && <p className={styles.error}>담당자를 한 명 이상 골라 주세요.</p>}
          </div>
          {taskId && <p className={styles.caption}>일시를 바꾸면 참석 응답을 다시 받습니다.</p>}
        </div>
      )}
      <Modal
        open={Boolean(ask)}
        title={ask === 'cancel' ? '일정 취소' : '작성 그만두기'}
        onClose={() => setAsk(null)}
        footer={(
          <>
            <Button variant="secondary" disabled={busy} onClick={() => setAsk(null)}>{ask === 'cancel' ? '아니요' : '계속 작성'}</Button>
            <Button variant="danger" disabled={busy} onClick={() => (ask === 'cancel' ? run(() => cancelTask(taskId)) : onClose())}>{ask === 'cancel' ? '일정 취소' : '그만두기'}</Button>
          </>
        )}
      >
        <p className={styles.text}>{ask === 'cancel' ? '취소하면 달력과 할 일에서 사라지고 참석자에게 알림이 갑니다. 되돌릴 수 없습니다.' : '입력한 내용이 저장되지 않습니다.'}</p>
      </Modal>
    </SlidePanel>
  );
}
