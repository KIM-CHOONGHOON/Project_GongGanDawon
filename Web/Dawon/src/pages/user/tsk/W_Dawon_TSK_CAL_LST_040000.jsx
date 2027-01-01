// W_Dawon_TSK_CAL_LST_040000 — 팀 일정 달력 (WEB 일반 사용자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_TSK_CAL_LST_040000 (팀 일정 달력).md · 2027-01-01 작성 (D-63)
// 대화방을 고르지 않으면 모든 대화방의 내 일정, 고르면 그 대화방의 일정을 월·주·일로 보여 줍니다. 고른 조건은 주소에 남깁니다.
// 일정을 누르면 상세 창(W_Dawon_TSK_STS_REG_010200)이 이 화면 위에 열립니다.
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { IconChevronLeft, IconChevronRight, IconPlus } from '@tabler/icons-react';
import Button from '../../../components/common/Button.jsx';
import EmptyState from '../../../components/common/EmptyState.jsx';
import { addDays, dateText, dayOfWeek, todayKst } from '../../../components/common/taskFormat.js';
import { useTaskOverlay } from '../../../router/taskOverlay.js';
import { CHAT_PATH, LOGIN_PATH, TASK_DASH_PATH } from '../../../router/paths.js';
import { useAuth } from '../../../router/useAuth.js';
import { getSocket } from '../../../socket/socketClient.js';
import { getCalendar } from '../../../api/W_Dawon_TSK_CAL_LST_040000.api.js';
import styles from './W_Dawon_TSK_CAL_LST_040000.module.css';

const VIEWS = [['MONTH', '월'], ['WEEK', '주'], ['DAY', '일']];
const WEEK = ['일', '월', '화', '수', '목', '금', '토'];
const MAX_PER_DAY = 3;
const HOUR_PX = 48;

const endOf = (t) => t.changedDueDt ?? t.dueDt;
const startOf = (t) => t.startDt ?? t.dueDt;
const onDay = (t, d) => startOf(t).slice(0, 10) <= d && endOf(t).slice(0, 10) >= d;
const minutes = (dt) => Number(dt.slice(11, 13)) * 60 + Number(dt.slice(14, 16));
/** 시간 칸에 그릴 일정 — 하루 안에서 시각이 정해진 것만 (나머지는 위쪽 종일 줄) */
const isTimed = (t) => t.allDayYn === 'N' && startOf(t).slice(0, 10) === endOf(t).slice(0, 10);

/** 겹치는 일정을 옆 칸으로 나눔 → [{ task, top, height, lane, lanes }] (분 단위) */
function layoutDay(tasks) {
  const items = tasks.map((t) => {
    const end = minutes(endOf(t));
    const start = t.startDt ? minutes(t.startDt) : Math.max(0, end - 30); // 마감만 있으면 마감 전 30분
    return { task: t, top: start, height: Math.max(30, end - start) };
  }).sort((a, b) => a.top - b.top || b.height - a.height);
  let group = [];
  let groupEnd = -1;
  const close = () => { const lanes = Math.max(0, ...group.map((g) => g.lane + 1)); group.forEach((g) => { g.lanes = lanes; }); group = []; };
  for (const it of items) {
    if (it.top >= groupEnd) close();
    const used = new Set(group.filter((g) => g.top + g.height > it.top).map((g) => g.lane));
    it.lane = 0;
    while (used.has(it.lane)) it.lane += 1;
    group.push(it);
    groupEnd = Math.max(groupEnd, it.top + it.height);
  }
  close();
  return items;
}

/** 끝나지 않았고 마감까지 24시간이 남지 않은 일정 (일정 시각은 한국 시간) */
const isSoon = (t) => {
  const left = Date.parse(`${endOf(t).slice(0, 10)}T${endOf(t).slice(11, 16)}:00+09:00`) - Date.now();
  return t.taskStsCd === 'PENDING' && left > 0 && left <= 86400000;
};

function TaskBar({ task: t, showRoom, onOpen, showTime = true, style, className = '' }) {
  const time = showTime && isTimed(t) ? startOf(t).slice(11, 16) : '';
  const label = `${t.taskTitle}${showRoom ? `, ${t.roomNm}` : ''}, 참석 ${t.acceptCnt}/${t.mbrCnt}`;
  return (
    <button type="button" className={`${styles.task} ${styles[t.taskStsCd]} ${t.myConfirmStsCd === 'WAIT' ? styles.waiting : ''} ${isSoon(t) ? styles.soon : ''} ${className}`} style={style} title={label} aria-label={label} onClick={() => onOpen(t.taskId)}>
      {time && <b>{time}</b>}<span>{t.taskTitle}</span>
      {className && <small>{[t.teamNm ?? (showRoom ? t.roomNm : ''), `참석 ${t.acceptCnt}/${t.mbrCnt} · 완료 ${t.doneCnt}/${t.mbrCnt}`].filter(Boolean).join(' · ')}</small>}
    </button>
  );
}

export default function W_Dawon_TSK_CAL_LST_040000() {
  const { ready, isLoggedIn, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const overlay = useTaskOverlay();
  const [params, setParams] = useSearchParams();
  const roomId = params.get('roomId') ?? '';
  const teamId = params.get('teamId') ?? '';
  const taskStsCd = params.get('sts') ?? '';
  const myYn = params.get('my') ?? '';
  const viewCd = VIEWS.some(([v]) => v === params.get('view')) ? params.get('view') : 'MONTH';
  const baseDt = /^20\d{2}-\d{2}-\d{2}$/.test(params.get('date') ?? '') ? params.get('date') : todayKst();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  const set = (patch) => setParams((prev) => {
    const next = new URLSearchParams(prev);
    Object.entries(patch).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    return next;
  }, { replace: true });

  const load = useCallback(async (signal) => {
    try {
      setData(await getCalendar({ roomId, viewCd, baseDt, teamId, myYn, taskStsCd }, { signal }));
      setError('');
    } catch (e) {
      if (e.name !== 'AbortError') setError(e.message || '일정을 불러오지 못했습니다.');
    }
  }, [roomId, viewCd, baseDt, teamId, myYn, taskStsCd]);

  useEffect(() => {
    if (!isLoggedIn) return undefined;
    const ac = new AbortController();
    load(ac.signal);
    const s = getSocket();
    let timer = null;
    const reload = (p) => {
      if (p?.roomId && roomId && p.roomId !== roomId) return;
      clearTimeout(timer);
      timer = setTimeout(() => load(ac.signal), 500);
    };
    s.on('task:changed', reload);
    s.on('team:updated', reload);
    s.on('connect', reload);
    return () => { ac.abort(); clearTimeout(timer); s.off('task:changed', reload); s.off('team:updated', reload); s.off('connect', reload); };
  }, [isLoggedIn, load, roomId]);

  const days = useMemo(() => {
    if (!data) return [];
    const list = [];
    for (let d = data.range.fromDt; d <= data.range.toDt; d = addDays(d, 1)) list.push(d);
    return list;
  }, [data]);

  if (!ready) return null;
  if (!isLoggedIn) {
    return <EmptyState title="로그인이 필요합니다" description="일정을 보려면 로그인해 주세요." action={<Button onClick={() => navigate(LOGIN_PATH, { state: { returnTo: `${location.pathname}${location.search}` } })}>로그인</Button>} />;
  }

  const today = todayKst();
  const move = (n) => {
    if (viewCd === 'MONTH') {
      const [y, m] = baseDt.split('-').map(Number);
      const d = new Date(Date.UTC(y, m - 1 + n, 1));
      set({ date: d.toISOString().slice(0, 10) });
    } else set({ date: addDays(baseDt, n * (viewCd === 'WEEK' ? 7 : 1)) });
  };
  const heading = viewCd === 'MONTH' ? `${baseDt.slice(0, 4)}년 ${Number(baseDt.slice(5, 7))}월`
    : viewCd === 'DAY' ? `${baseDt.slice(0, 4)}년 ${dateText(baseDt)}` : data ? `${dateText(data.range.fromDt)} ~ ${dateText(data.range.toDt)}` : '';
  const tasks = data?.tasks ?? [];
  const openTask = (id) => overlay.open({ task: id });
  const addTask = (date) => overlay.open({ taskForm: roomId, taskDate: date });
  const timed = tasks.filter(isTimed);
  const startHour = Math.min(7, ...timed.map((t) => Math.floor(Math.max(0, minutes(startOf(t)) - (t.startDt ? 0 : 30)) / 60)));
  const endHour = Math.max(22, ...timed.map((t) => Math.ceil(minutes(endOf(t)) / 60)));

  return (
    <div className={styles.page}>
      {user?.userTypeCd !== 'STAFF' && <h1 className={styles.title}>일정</h1>}
      <div className={styles.bar}>
        <Button size="sm" variant="secondary" onClick={() => set({ date: '' })}>오늘</Button>
        <button type="button" className={styles.move} aria-label="이전" onClick={() => move(-1)}><IconChevronLeft size={20} aria-hidden="true" /></button>
        <button type="button" className={styles.move} aria-label="다음" onClick={() => move(1)}><IconChevronRight size={20} aria-hidden="true" /></button>
        <h2 className={styles.heading} aria-live="polite">{heading}</h2>
        <div className={styles.views} role="tablist" aria-label="보기">
          {VIEWS.map(([cd, nm]) => <button key={cd} type="button" role="tab" aria-selected={viewCd === cd} className={viewCd === cd ? styles.on : ''} onClick={() => set({ view: cd === 'MONTH' ? '' : cd })}>{nm}</button>)}
        </div>
      </div>
      <div className={styles.bar}>
        <select aria-label="대화방" value={roomId} onChange={(e) => set({ roomId: e.target.value, teamId: '', my: '' })}>
          <option value="">내 모든 일정</option>
          {(data?.rooms ?? []).map((r) => <option key={r.roomId} value={r.roomId}>{r.roomNm}</option>)}
        </select>
        {data?.teams.length > 0 && (
          <select aria-label="팀" value={teamId} onChange={(e) => set({ teamId: e.target.value })}>
            <option value="">모든 팀</option>
            {data.teams.map((t) => <option key={t.teamId} value={t.teamId}>{t.teamNm}</option>)}
          </select>
        )}
        <select aria-label="상태" value={taskStsCd} onChange={(e) => set({ sts: e.target.value })}>
          <option value="">모든 상태</option>
          {(data?.statuses ?? []).map((s) => <option key={s.dtlCd} value={s.dtlCd}>{s.dtlNm}</option>)}
        </select>
        {roomId && <label className={styles.check}><input type="checkbox" checked={myYn === 'Y'} onChange={(e) => set({ my: e.target.checked ? 'Y' : '' })} />내 일정만</label>}
        <span className={styles.grow} />
        {roomId ? (
          <>
            <Link className={styles.link} to={`${CHAT_PATH}/${roomId}`}>대화방</Link>
            <Link className={styles.link} to={`${TASK_DASH_PATH}?roomId=${roomId}`}>현황</Link>
            <button type="button" className={styles.link} onClick={() => overlay.open({ teams: roomId })}>팀</button>
            <Button size="sm" onClick={() => addTask(viewCd === 'MONTH' && baseDt.slice(0, 7) === today.slice(0, 7) ? today : baseDt)}><IconPlus size={18} aria-hidden="true" /> 일정 등록</Button>
          </>
        ) : <span className={styles.caption}>대화방을 고르면 일정을 등록할 수 있습니다.</span>}
      </div>
      {error && <p className={styles.error} role="alert">{error}</p>}
      {data?.overYn === 'Y' && <p className={styles.error}>일정이 많아 500건까지만 보입니다. 조건을 좁혀 주세요.</p>}

      {data && viewCd === 'MONTH' && (
        <div className={styles.month}>
          {WEEK.map((w) => <div key={w} className={styles.weekNm}>{w}</div>)}
          {days.map((d) => {
            const list = tasks.filter((t) => onDay(t, d));
            return (
              <div key={d} className={`${styles.day} ${d.slice(0, 7) === baseDt.slice(0, 7) ? '' : styles.other}`}>
                <button type="button" className={`${styles.dayNo} ${d === today ? styles.today : ''}`} aria-label={`${dateText(d)} 보기, 일정 ${list.length}개`} onClick={() => set({ view: 'DAY', date: d })}>{Number(d.slice(8))}</button>
                {list.slice(0, MAX_PER_DAY).map((t) => <TaskBar key={t.taskId} task={t} showRoom={!roomId} onOpen={openTask} showTime={startOf(t).slice(0, 10) === d} />)}
                {list.length > MAX_PER_DAY && <button type="button" className={styles.more} onClick={() => set({ view: 'DAY', date: d })}>{list.length - MAX_PER_DAY}개 더</button>}
              </div>
            );
          })}
        </div>
      )}

      {data && viewCd !== 'MONTH' && (
        <div className={styles.timeWrap}>
          <div className={styles.timeGrid} style={{ gridTemplateColumns: `56px repeat(${days.length}, minmax(0, 1fr))` }}>
            <div className={styles.corner} />
            {days.map((d) => (
              <button key={d} type="button" className={`${styles.colHead} ${d === today ? styles.todayHead : ''}`} onClick={() => set({ view: 'DAY', date: d })}>{WEEK[dayOfWeek(d)]} {Number(d.slice(8))}</button>
            ))}
            <div className={styles.allDayNm}>종일</div>
            {days.map((d) => <div key={d} className={styles.allDay}>{tasks.filter((t) => !isTimed(t) && onDay(t, d)).map((t) => <TaskBar key={t.taskId} task={t} showRoom={!roomId} onOpen={openTask} />)}</div>)}
            <div className={styles.hours}>{Array.from({ length: endHour - startHour }, (_, i) => <span key={i} style={{ height: HOUR_PX }}>{String(startHour + i).padStart(2, '0')}:00</span>)}</div>
            {days.map((d) => (
              <div key={d} className={styles.col} style={{ height: (endHour - startHour) * HOUR_PX, backgroundSize: `100% ${HOUR_PX}px` }}>
                {layoutDay(timed.filter((t) => onDay(t, d))).map(({ task, top, height, lane, lanes }) => (
                  <TaskBar key={task.taskId} task={task} showRoom={!roomId} onOpen={openTask} className={styles.block}
                    style={{ top: ((top - startHour * 60) / 60) * HOUR_PX, height: (height / 60) * HOUR_PX - 2, left: `${(lane / lanes) * 100}%`, width: `calc(${100 / lanes}% - 2px)` }} />
                ))}
              </div>
            ))}
          </div>
        </div>
      )}
      <p className={styles.caption}>점선 테두리는 내가 아직 참석 여부를 알리지 않은 일정, 금색 테두리는 24시간 안에 마감되는 일정입니다.</p>
    </div>
  );
}
