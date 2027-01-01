// W_Dawon_CHT_ROM_DTL_520000 — 대화방 운영 관리 (WEB 관리자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_CHT_ROM_DTL_520000 (대화방 운영 관리).md · 2027-01-01 작성 (D-67)
// 대화 내용은 받지 않고, 대화방 소켓에도 들어가지 않습니다.
import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import Button from '../../../components/common/Button.jsx';
import Card from '../../../components/common/Card.jsx';
import { DayChart, KpiCards } from '../../../components/common/DayChart.jsx';
import EmptyState from '../../../components/common/EmptyState.jsx';
import ReasonModal from '../../../components/common/ReasonModal.jsx';
import useFetch from '../../../components/common/useFetch.js';
import ui from '../../../components/common/AdminPage.module.css';
import { pgmPath } from '../../../router/paths.js';
import { closeRoom, getRoom, removeMembers } from '../../../api/W_Dawon_CHT_ROM_DTL_520000.api.js';

const dt = (v) => (v ? v.slice(0, 16) : '-');
const LIST = pgmPath('W_Dawon_CHT_ROM_LST_510000');

export default function W_Dawon_CHT_ROM_DTL_520000() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const roomId = params.get('roomId') ?? '';
  const [checked, setChecked] = useState([]);
  const [job, setJob] = useState(''); // close | kick
  const [tell, setTell] = useState(true);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [modalError, setModalError] = useState('');
  const load = useCallback((signal) => getRoom(roomId, { signal }), [roomId]);
  const { data, error, reload } = useFetch(roomId ? load : null, { failText: '대화방을 불러오지 못했습니다.' });
  useEffect(() => { setChecked([]); setNotice(''); }, [roomId]);

  if (!roomId) return <EmptyState symbol="noTalk" title="관리할 대화방을 먼저 골라 주세요" description="전체 대화방 목록에서 운영 관리를 누르면 이 화면이 열립니다" action={<Button onClick={() => navigate(LIST)}>전체 대화방 목록</Button>} />;
  if (!data) return error ? <p className={ui.error} role="alert">{error}</p> : null;

  const { room, members, taskSummary: t } = data;
  const closed = room.delYn === 'Y';
  const here = members.filter((m) => m.leaveYn === 'N');
  const names = here.filter((m) => checked.includes(m.userId)).map((m) => m.userNm).join(', ');
  const ownerOut = here.some((m) => m.roomRoleCd === 'OWNER' && checked.includes(m.userId));
  const openJob = (v) => { setModalError(''); setTell(true); setNotice(''); setJob(v); };

  async function run(reasonCn) {
    setBusy(true);
    setModalError('');
    try {
      const body = { roomId, reasonCn, noticeInRoomYn: tell ? 'Y' : 'N' };
      if (job === 'close') {
        await closeRoom(body);
        setNotice('대화방을 종료하고 참여자에게 알렸습니다.');
      } else {
        const d = await removeMembers({ ...body, userIds: checked });
        setNotice(`${d.leftCnt}명을 내보내고 알렸습니다.${d.closedYn === 'Y' ? ' 남은 사람이 없어 대화방도 종료했습니다.' : ''}`);
      }
      setChecked([]);
      setJob('');
      await reload();
    } catch (e) {
      setModalError(e.message || '처리하지 못했습니다.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={ui.page}>
      <Card>
        <div className={ui.bar}>
          <h2 className={`${ui.h2} ${ui.barText}`}>{room.roomNm}</h2>
          <span className={`${ui.badge} ${closed ? '' : ui.badgeOk}`}>{closed ? '종료' : '운영 중'}</span>
          <Link className={ui.rowButton} to={LIST}>목록으로</Link>
        </div>
        <p className={ui.info}>{room.roomTypeNm} · 개설 {dt(room.regDt)}{room.regUserNm ? ` (${room.regUserNm})` : ''}{room.grpNm ? ` · 그룹 ${room.grpNm}` : ''} · 최근 대화 {dt(room.lastMsgDt)}</p>
        <p className={ui.info}>대화 내용은 관리자도 볼 수 없습니다.</p>
      </Card>
      {notice && <p className={ui.success} role="status">{notice}</p>}
      {error && <p className={ui.error} role="alert">{error}</p>}
      <KpiCards items={[
        { label: '미완료 업무', value: t.incompleteCnt, tone: 'alert' }, { label: '지연 업무', value: t.delayedCnt, tone: 'warn' },
        { label: '대기 업무', value: t.pendingCnt, tone: 'text' }, { label: '완료 업무', value: t.doneCnt, tone: 'success' },
      ]} />
      <DayChart title="일자별 메시지 수 (최근 30일)" days={data.dailyMsgCnt} series={[['msgCnt', '메시지', 'primary']]} />
      <Card>
        <div className={ui.bar}>
          <h2 className={`${ui.h2} ${ui.barText}`}>참여자 {here.length}명</h2>
          {room.canKickYn === 'Y' && <Button size="sm" variant="danger" disabled={!checked.length} onClick={() => openJob('kick')}>고른 사람 내보내기{checked.length ? ` (${checked.length})` : ''}</Button>}
        </div>
        <div className={ui.tableWrap}>
          <table className={ui.table}>
            <thead><tr>{room.canKickYn === 'Y' && <th>고르기</th>}<th>이름</th><th>대화명</th><th>역할</th><th>들어온 때</th><th>마지막으로 읽은 글</th><th>상태</th></tr></thead>
            <tbody>
              {members.map((m) => (
                <tr key={m.userId}>
                  {room.canKickYn === 'Y' && <td>{m.leaveYn === 'N' && <input type="checkbox" aria-label={`${m.userNm} 고르기`} checked={checked.includes(m.userId)} onChange={(e) => setChecked(e.target.checked ? [...checked, m.userId] : checked.filter((x) => x !== m.userId))} />}</td>}
                  <td>{m.userNm}</td><td>{m.dispNm}</td><td>{m.roomRoleNm}</td><td className={ui.nowrap}>{dt(m.joinDt)}</td><td className={ui.nowrap}>{dt(m.lastReadDt)}</td><td className={ui.nowrap}>{m.leaveYn === 'Y' ? <span className={ui.muted}>나감 {dt(m.leaveDt)}</span> : '참여 중'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!closed && room.canKickYn === 'N' && <p className={ui.info}>1:1 대화방은 한 사람만 내보낼 수 없습니다. 필요하면 대화방을 종료하세요.</p>}
      </Card>
      {!closed && (
        <Card className={ui.danger}>
          <div className={ui.bar}>
            <div className={ui.barText}><h2 className={ui.h2}>대화방 종료</h2><p className={ui.info}>참여자 모두 이 대화방을 더 쓸 수 없고, 다시 열 수 없습니다.</p></div>
            <Button variant="danger" onClick={() => openJob('close')}>대화방 종료</Button>
          </div>
        </Card>
      )}
      <ReasonModal open={Boolean(job)} danger title={job === 'close' ? '대화방 종료' : '참여자 내보내기'} confirmLabel={job === 'close' ? '종료' : '내보내기'} loading={busy} error={modalError} onConfirm={run} onClose={() => setJob('')}
        description={job === 'close'
          ? <p>"{room.roomNm}" 대화방을 종료합니다. 참여자 {here.length}명의 화면에서 바로 사라지고, 되돌릴 수 없습니다.{room.roomTypeCd === 'DIRECT' ? ' 두 회원은 앞으로 서로 1:1 대화방을 다시 열 수 없습니다.' : ''}</p>
          : <p>{names}님을 내보냅니다.{checked.length === here.length ? ' 모두 나가므로 대화방도 종료됩니다.' : ownerOut ? ' 방장이 나가므로 가장 먼저 들어온 회원이 새 방장이 됩니다.' : ''} 맡은 업무는 남은 사람 기준으로 상태를 다시 계산합니다.</p>}>
        <label className={ui.check}><input type="checkbox" checked={tell} onChange={(e) => setTell(e.target.checked)} /> 대화방에도 안내 글 남기기 (사유는 넣지 않음)</label>
      </ReasonModal>
    </div>
  );
}
