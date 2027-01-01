// W_Dawon_TSK_STS_DSH_020000 — 대화방 실시간 현황 대시보드 (WEB 일반 사용자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_TSK_STS_DSH_020000 (대화방 실시간 현황 대시보드).md · 2027-01-01 작성 (D-63)
import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import Button from '../../../components/common/Button.jsx';
import Card from '../../../components/common/Card.jsx';
import EmptyState from '../../../components/common/EmptyState.jsx';
import TaskStatusChip from '../../../components/common/TaskStatusChip.jsx';
import { dtText } from '../../../components/common/taskFormat.js';
import { useTaskOverlay } from '../../../router/taskOverlay.js';
import { CALENDAR_PATH, CHAT_PATH, LOGIN_PATH } from '../../../router/paths.js';
import { useAuth } from '../../../router/useAuth.js';
import { getSocket } from '../../../socket/socketClient.js';
import { getDashboard } from '../../../api/W_Dawon_TSK_STS_DSH_020000.api.js';
import styles from './W_Dawon_TSK_STS_DSH_020000.module.css';

const STS = [['incompleteCnt', 'INCOMPLETE', '미완료'], ['delayedCnt', 'DELAYED', '지연'], ['pendingCnt', 'PENDING', '대기'], ['doneCnt', 'DONE', '완료']];

export default function W_Dawon_TSK_STS_DSH_020000() {
  const { ready, isLoggedIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const overlay = useTaskOverlay();
  const [params, setParams] = useSearchParams();
  const roomId = params.get('roomId') ?? '';
  const taskTypeCd = params.get('type') ?? '';
  const teamId = params.get('teamId') ?? '';
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(async (signal) => {
    try {
      setData(await getDashboard({ roomId, taskTypeCd, teamId }, { signal }));
      setError('');
    } catch (e) {
      if (e.name !== 'AbortError') { setData(null); setError(e.message || '현황을 불러오지 못했습니다.'); }
    }
  }, [roomId, taskTypeCd, teamId]);

  useEffect(() => {
    if (!isLoggedIn || !roomId) return undefined;
    const ac = new AbortController();
    load(ac.signal);
    const s = getSocket();
    let timer = null;
    const reload = (p) => {
      if (p?.roomId && p.roomId !== roomId) return;
      clearTimeout(timer);
      timer = setTimeout(() => load(ac.signal), 500);
    };
    s.on('task:changed', reload);
    s.on('team:updated', reload);
    s.on('connect', reload);
    return () => { ac.abort(); clearTimeout(timer); s.off('task:changed', reload); s.off('team:updated', reload); s.off('connect', reload); };
  }, [isLoggedIn, load, roomId]);

  if (!ready) return null;
  if (!isLoggedIn) return <EmptyState title="로그인이 필요합니다" action={<Button onClick={() => navigate(LOGIN_PATH, { state: { returnTo: `${location.pathname}${location.search}` } })}>로그인</Button>} />;
  if (error || !roomId) return <EmptyState symbol="noWay" title={error || '대화방을 골라 주세요'} action={<Button variant="secondary" onClick={() => navigate(CHAT_PATH)}>대화방 목록</Button>} />;
  if (!data) return null;

  const set = (k, v) => setParams((prev) => { const n = new URLSearchParams(prev); if (v) n.set(k, v); else n.delete(k); return n; }, { replace: true });
  const s = data.summary;
  const open = (taskId) => overlay.open({ task: taskId });
  const rate = (n) => (s.totalCnt ? Math.round((n / s.totalCnt) * 100) : 0);

  return (
    <div className={styles.page}>
      <div className={styles.head}>
        <h1 className={styles.title}>{data.roomNm} 현황</h1>
        <Link to={`${CALENDAR_PATH}?roomId=${roomId}`} className={styles.link}>달력</Link>
        <Link to={`${CHAT_PATH}/${roomId}`} className={styles.link}>대화방으로 돌아가기</Link>
      </div>
      <div className={styles.filters}>
        <div className={styles.seg} role="radiogroup" aria-label="유형">
          {[{ dtlCd: '', dtlNm: '전체' }, ...data.types].map((t) => <button key={t.dtlCd} type="button" role="radio" aria-checked={taskTypeCd === t.dtlCd} className={taskTypeCd === t.dtlCd ? styles.on : ''} onClick={() => set('type', t.dtlCd)}>{t.dtlNm}</button>)}
        </div>
        {data.teams.length > 0 && (
          <select aria-label="팀" value={teamId} onChange={(e) => set('teamId', e.target.value)}>
            <option value="">모든 팀</option>
            {data.teams.map((t) => <option key={t.teamId} value={t.teamId}>{t.teamNm}</option>)}
          </select>
        )}
      </div>

      {s.totalCnt === 0 ? <EmptyState symbol="noTalk" title="등록된 일정이 없어요" description="대화방이나 달력에서 일정을 등록해 보세요." /> : (
        <>
          <div className={styles.cards}>
            {STS.map(([k, cd, nm]) => (
              <Link key={k} to={`${CALENDAR_PATH}?roomId=${roomId}&sts=${cd}`} className={`${styles.kpi} ${styles[cd]}`}>
                <span>{nm}</span><strong>{s[k]}</strong><small>{rate(s[k])}%</small>
              </Link>
            ))}
          </div>
          <Card className={styles.section}>
            <div className={styles.rateHead}><h2>완료율</h2><strong>{s.doneRate}%</strong></div>
            <div className={styles.rate} role="img" aria-label={`완료율 ${s.doneRate}%`}><span style={{ width: `${s.doneRate}%` }} /></div>
          </Card>
          {s.doneCnt === s.totalCnt && <EmptyState title="모든 일정을 마쳤어요" description="수고하셨습니다." />}

          <Card className={styles.section}>
            <h2>사람별 현황</h2>
            <ul className={styles.people}>
              {data.byMember.map((m) => {
                const total = STS.reduce((n, [k]) => n + m[k], 0);
                return (
                  <li key={m.userId}>
                    <span className={styles.name}>{m.dispNm}</span>
                    <span className={styles.stack} aria-hidden="true">{STS.filter(([k]) => m[k]).map(([k, cd]) => <i key={k} className={styles[cd]} style={{ width: `${(m[k] / total) * 100}%` }} />)}</span>
                    <span className={styles.counts}>{STS.filter(([k]) => m[k]).map(([k, , nm]) => `${nm} ${m[k]}`).join(' · ')}</span>
                  </li>
                );
              })}
            </ul>
          </Card>

          {data.alertTasks.length > 0 && (
            <Card className={styles.section}>
              <h2>확인이 필요한 일정</h2>
              <TaskTable open={open} heads={['상태', '제목', '담당자', '마감', '사유']} rows={data.alertTasks.map((t) => ({
                taskId: t.taskId, title: t.taskTitle,
                cells: [<TaskStatusChip key="s" cd={t.taskStsCd} label={t.taskStsNm} />, null, t.assigneeDispNm, <>{dtText(t.dueDt)}{t.changedDueDt && <small>변경 예정 {dtText(t.changedDueDt)}</small>}</>, [t.reasonNm, t.reasonCn].filter(Boolean).join(' · ') || '-'],
              }))} />
            </Card>
          )}
          {data.dueSoonTasks.length > 0 && (
            <Card className={styles.section}>
              <h2>마감이 가까운 일정</h2>
              <TaskTable open={open} heads={['제목', '담당자', '마감']} rows={data.dueSoonTasks.map((t) => ({ taskId: t.taskId, title: t.taskTitle, cells: [null, t.assigneeDispNm, <>{dtText(t.dueDt)}{t.overYn === 'Y' && <small className={styles.over}>마감 지남</small>}</>] }))} />
            </Card>
          )}
          {data.confirmPending.length > 0 && (
            <Card className={styles.section}>
              <h2>참석 확인 대기</h2>
              <TaskTable open={open} heads={['제목', '마감', '응답 전', '어려움']} rows={data.confirmPending.map((t) => ({ taskId: t.taskId, title: t.taskTitle, cells: [null, dtText(t.dueDt), `${t.waitCnt}명`, `${t.declineCnt}명`] }))} />
            </Card>
          )}
        </>
      )}
    </div>
  );
}

/** 표 — cells 에서 null 자리에 제목(상세 열기)을 그립니다 */
function TaskTable({ heads, rows, open }) {
  return (
    <div className={styles.tableWrap}>
      <table className={styles.table}>
        <thead><tr>{heads.map((h) => <th key={h}>{h}</th>)}</tr></thead>
        {/* eslint-disable-next-line react/no-array-index-key */}
        <tbody>{rows.map((r) => <tr key={r.taskId}>{r.cells.map((c, i) => <td key={i}>{c === null ? <button type="button" className={styles.taskLink} onClick={() => open(r.taskId)}>{r.title}</button> : c}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}
