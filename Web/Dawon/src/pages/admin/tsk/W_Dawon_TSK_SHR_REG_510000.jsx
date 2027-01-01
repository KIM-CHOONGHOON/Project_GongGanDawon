// W_Dawon_TSK_SHR_REG_510000 — 관리자 업무 배정 등록 (WEB 관리자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_TSK_SHR_REG_510000 (관리자 업무 배정 등록).md · 2027-01-01 작성 (D-67)
import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../../../components/common/Button.jsx';
import Card from '../../../components/common/Card.jsx';
import Modal from '../../../components/common/Modal.jsx';
import Pagination from '../../../components/common/Pagination.jsx';
import useFetch from '../../../components/common/useFetch.js';
import { addDays, todayKst } from '../../../components/common/taskFormat.js';
import ui from '../../../components/common/AdminPage.module.css';
import { pgmPath } from '../../../router/paths.js';
import { assignTask, getMembers, getRooms } from '../../../api/W_Dawon_TSK_SHR_REG_510000.api.js';

const MAX = 50;
const TASKS = pgmPath('W_Dawon_TSK_STS_REG_510200');
const empty = () => ({ taskTypeCd: 'WORK', taskTitle: '', taskCn: '', placeNm: '', allDay: false, startDt: '', dueDt: `${addDays(todayKst(), 1)}T18:00`, teamId: '' });
const switchDay = (v, allDay, time) => (v ? (allDay ? v.slice(0, 10) : `${v.slice(0, 10)}T${time}`) : '');

export default function W_Dawon_TSK_SHR_REG_510000() {
  const [keyword, setKeyword] = useState('');
  const [cond, setCond] = useState(null);
  const [roomId, setRoomId] = useState('');
  const [form, setForm] = useState(empty);
  const [users, setUsers] = useState([]);
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState('');
  const [done, setDone] = useState(null);

  const findRooms = useCallback((signal) => getRooms(cond, { signal }), [cond]);
  const { data: found, error } = useFetch(cond ? findRooms : null, { failText: '대화방을 찾지 못했습니다.' });
  const loadRoom = useCallback((signal) => getMembers(roomId, { signal }), [roomId]);
  const { data, error: roomError } = useFetch(roomId ? loadRoom : null, { failText: '참여자를 불러오지 못했습니다.' });
  const room = data?.roomId === roomId ? data : null;

  const set = (v) => setForm((f) => ({ ...f, ...v }));
  const pick = (id) => { setRoomId(id); setUsers([]); set({ teamId: '' }); setDone(null); setFailed(''); };
  const ready = room && users.length > 0 && form.taskTitle.trim() && form.dueDt;
  const typeNm = room?.taskTypes.find((t) => t.dtlCd === form.taskTypeCd)?.dtlNm ?? '업무';

  async function save() {
    setBusy(true);
    setFailed('');
    try {
      const { allDay, ...rest } = form;
      const d = await assignTask({ ...rest, placeNm: form.taskTypeCd === 'APPOINTMENT' ? form.placeNm : '', roomId, allDayYn: allDay ? 'Y' : 'N', assigneeUserIds: users });
      setDone({ roomId, roomNm: room.roomNm, cnt: d.tasks.length });
      setAsking(false);
      setForm(empty());
      setUsers([]);
    } catch (e) {
      setFailed(e.message || '배정하지 못했습니다.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={ui.page}>
      {done && <p className={ui.success} role="status">{done.roomNm}에 {done.cnt}건을 배정하고 담당자에게 알렸습니다. <Link className={ui.rowButton} to={`${TASKS}?roomId=${done.roomId}`}>배정한 업무 보기</Link></p>}
      <Card>
        <h2 className={ui.h2}>1. 대화방 고르기</h2>
        <form className={ui.search} onSubmit={(e) => { e.preventDefault(); setCond({ keyword: keyword.trim(), page: 1, size: 20 }); }}>
          <label className={ui.field}><span className={ui.fieldLabel}>방 이름·참여자 이름 (2자 이상)</span><input className={ui.input} value={keyword} minLength={2} maxLength={50} required onChange={(e) => setKeyword(e.target.value)} /></label>
          <div className={ui.searchButtons}><Button type="submit" size="sm">찾기</Button></div>
        </form>
        {error && <p className={ui.error} role="alert">{error}</p>}
        {!found && !error && <p className={ui.info}>그룹 대화방과 직원 상담방에 업무를 배정합니다. 회원끼리의 1:1 대화방에는 배정할 수 없습니다.</p>}
        {found && (
          <>
            <div className={ui.tableWrap}>
              <table className={ui.table}>
                <thead><tr><th>대화방</th><th>유형</th><th className={ui.num}>참여자</th><th>최근 대화</th></tr></thead>
                <tbody>{found.rooms.map((r) => <tr key={r.roomId} className={r.roomId === roomId ? ui.selectedRow : undefined}><td><button type="button" className={ui.rowButton} aria-pressed={r.roomId === roomId} onClick={() => pick(r.roomId)}>{r.roomNm}</button></td><td>{r.roomTypeNm}</td><td className={ui.num}>{r.mbrCnt}</td><td className={ui.nowrap}>{r.lastMsgDt?.slice(0, 16) ?? '-'}</td></tr>)}{!found.rooms.length && <tr><td colSpan={4} className={ui.empty}>찾는 대화방이 없습니다</td></tr>}</tbody>
              </table>
            </div>
            <Pagination page={cond.page} size={cond.size} totalCnt={found.totalCnt} onChange={(p) => setCond((c) => ({ ...c, ...p }))} />
          </>
        )}
      </Card>
      {roomError && <p className={ui.error} role="alert">{roomError}</p>}
      {room && (
        <div className={ui.two}>
          <Card className={ui.form}>
            <h2 className={ui.h2}>2. 업무 내용 — {room.roomNm}</h2>
            <label className={ui.field}><span className={ui.fieldLabel}>유형</span><select className={ui.select} value={form.taskTypeCd} onChange={(e) => set({ taskTypeCd: e.target.value })}>{room.taskTypes.map((t) => <option key={t.dtlCd} value={t.dtlCd}>{t.dtlNm}</option>)}</select></label>
            <label className={ui.field}><span className={ui.fieldLabel}>제목 *</span><input className={ui.input} maxLength={200} value={form.taskTitle} onChange={(e) => set({ taskTitle: e.target.value })} /></label>
            <label className={ui.field}><span className={ui.fieldLabel}>내용</span><textarea className={ui.textarea} maxLength={4000} value={form.taskCn} onChange={(e) => set({ taskCn: e.target.value })} /></label>
            {form.taskTypeCd === 'APPOINTMENT' && <label className={ui.field}><span className={ui.fieldLabel}>장소</span><input className={ui.input} maxLength={200} value={form.placeNm} onChange={(e) => set({ placeNm: e.target.value })} /></label>}
            <label className={ui.check}><input type="checkbox" checked={form.allDay} onChange={(e) => set({ allDay: e.target.checked, startDt: switchDay(form.startDt, e.target.checked, '09:00'), dueDt: switchDay(form.dueDt, e.target.checked, '18:00') })} /> 종일</label>
            <div className={ui.pair}>
              <label className={ui.field}><span className={ui.fieldLabel}>시작</span><input className={ui.input} type={form.allDay ? 'date' : 'datetime-local'} value={form.startDt} onChange={(e) => set({ startDt: e.target.value })} /></label>
              <label className={ui.field}><span className={ui.fieldLabel}>마감 *</span><input className={ui.input} type={form.allDay ? 'date' : 'datetime-local'} value={form.dueDt} onChange={(e) => set({ dueDt: e.target.value })} /></label>
            </div>
            {room.teams.length > 0 && <label className={ui.field}><span className={ui.fieldLabel}>팀</span><select className={ui.select} value={form.teamId} onChange={(e) => set({ teamId: e.target.value })}><option value="">대화방 전체</option>{room.teams.map((t) => <option key={t.teamId} value={t.teamId}>{t.teamNm}</option>)}</select></label>}
          </Card>
          <Card className={ui.form}>
            <div className={ui.bar}><h2 className={`${ui.h2} ${ui.barText}`}>3. 담당자 {users.length}명</h2><Button size="sm" variant="secondary" onClick={() => setUsers(users.length ? [] : room.members.slice(0, MAX).map((m) => m.userId))}>{users.length ? '모두 빼기' : '모두 고르기'}</Button></div>
            <div className={ui.tableWrap}>
              <table className={ui.table}>
                <thead><tr><th>고르기</th><th>이름</th><th>대화명</th><th>역할</th></tr></thead>
                <tbody>{room.members.map((m) => <tr key={m.userId}><td><input type="checkbox" aria-label={`${m.userNm} 고르기`} checked={users.includes(m.userId)} disabled={!users.includes(m.userId) && users.length >= MAX} onChange={(e) => setUsers(e.target.checked ? [...users, m.userId] : users.filter((x) => x !== m.userId))} /></td><td>{m.userNm}</td><td>{m.dispNm}</td><td>{m.roomRoleNm}</td></tr>)}</tbody>
              </table>
            </div>
            <p className={ui.info}>담당자마다 업무가 하나씩 따로 만들어집니다. 대화방에는 "공간다원 관리자"가 보낸 업무 카드로 보입니다.</p>
            <Button disabled={!ready} onClick={() => { setFailed(''); setAsking(true); }}>{users.length ? `${users.length}건 배정하기` : '배정하기'}</Button>
          </Card>
        </div>
      )}
      <Modal open={asking} title="업무 배정" onClose={busy ? undefined : () => setAsking(false)} footer={<><Button variant="secondary" disabled={busy} onClick={() => setAsking(false)}>취소</Button><Button disabled={busy} onClick={save}>{busy ? '배정하는 중' : '배정'}</Button></>}>
        <div className={ui.stack}>
          <p className={ui.info}>{room?.roomNm}의 담당자 {users.length}명에게 {typeNm} "{form.taskTitle.trim()}"을(를) 한 건씩, 모두 {users.length}건 배정합니다. 대화방에도 카드가 {users.length}개 올라갑니다.</p>
          {failed && <p className={ui.error} role="alert">{failed}</p>}
        </div>
      </Modal>
    </div>
  );
}
