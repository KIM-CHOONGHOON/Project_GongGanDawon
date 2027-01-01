// W_Dawon_CHT_ROM_DTL_020000 — 실시간 대화방 메인 (WEB 일반 사용자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_CHT_ROM_DTL_020000 (실시간 대화방 메인).md
// 2026-12-25 1단계(대화): 메시지·실시간 발신/수신·읽음·안 읽은 수·참여자 대화명(D-32)·나가기.
// 2026-12-25 D-34: 방 이름 변경(방장). 2027-01-01 D-53: 배송 기능은 다른 프로젝트로 분리해 모두 삭제.
// 2027-01-01 D-63: 할 일 탭, 일정 탭(달력으로 이동), 업무 카드, 일정 등록·현황·팀. 파일 탭은 다음 단계에서 붙입니다.
// 대화방 목록(W_Dawon_CHT_ROM_LST_010000)의 오른쪽에 공통 라우터가 중첩 경로(:roomId)로 그립니다.
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  IconAlertTriangle,
  IconArrowDown,
  IconCheck,
  IconClock,
  IconHourglass,
  IconLayoutSidebarRightCollapse,
  IconLayoutSidebarRightExpand,
  IconPencil,
  IconPlus,
  IconRefresh,
  IconSend,
  IconTrash,
} from '@tabler/icons-react';
import Button from '../../../components/common/Button.jsx';
import EmptyState from '../../../components/common/EmptyState.jsx';
import Modal from '../../../components/common/Modal.jsx';
import TaskStatusChip from '../../../components/common/TaskStatusChip.jsx';
import { periodText } from '../../../components/common/taskFormat.js';
import { CALENDAR_PATH, FRIEND_FIND_PATH, FRIEND_PATH, TASK_DASH_PATH } from '../../../router/paths.js';
import { useTaskOverlay } from '../../../router/taskOverlay.js';
import { emitWithAck, getSocket, useSocketStatus } from '../../../socket/socketClient.js';
import { getMessages, getRoom, getTasks, putLeave, putNick, putRead, putRoomName } from '../../../api/W_Dawon_CHT_ROM_DTL_020000.api.js';
import styles from './W_Dawon_CHT_ROM_DTL_020000.module.css';

const LIST_PATH = '/web/dawon/cht/rom/lst/010000';
const MSG_MAX = 2000;
const NICK_MAX = 20;
const ROOM_NM_MAX = 100;
const LOCK_TEXT = {
  NOT_FRIEND: '친구가 아니거나 지금 대화할 수 없는 회원이라 메시지를 보낼 수 없습니다.',
  BLOCKED: '내가 차단한 회원이라 메시지를 보낼 수 없습니다. 친구 목록에서 차단을 풀 수 있습니다.',
  ROOM_CLOSED: '운영이 종료된 대화방입니다.',
};
const ROLE_TEXT = { OWNER: '방장' };

const dateOf = (dt) => (dt ? dt.slice(0, 10) : '');
const hm = (dt) => (dt ? dt.slice(11, 16) : '');
function dateLabel(d) {
  if (!d) return '';
  const days = ['일', '월', '화', '수', '목', '금', '토'];
  const w = days[new Date(`${d}T12:00:00+09:00`).getUTCDay()]; // 한국 시각 정오 = 같은 날짜의 UTC 03시
  return `${d.slice(0, 4)}년 ${Number(d.slice(5, 7))}월 ${Number(d.slice(8, 10))}일 ${w}요일`;
}
const nickLength = (s) => [...(s ?? '')].length;
let keySeq = 0;
const newClientKey = () => `c${Date.now().toString(36)}${(keySeq += 1).toString(36)}`;

export default function W_Dawon_CHT_ROM_DTL_020000() {
  const { roomId } = useParams();
  const navigate = useNavigate();
  const socketStatus = useSocketStatus();

  const [info, setInfo] = useState(null); // { room, me, members, summary }
  const [messages, setMessages] = useState([]);
  const [pending, setPending] = useState([]); // { clientMsgKey, msgCn, status: 'sending'|'failed', error }
  const [hasMore, setHasMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(null); // { title, description, symbol }
  const [text, setText] = useState('');
  const [panelOpen, setPanelOpen] = useState(() => window.innerWidth >= (document.documentElement.dataset.theme === 'staff' ? 1440 : 1280)); // 좁은 화면은 접고 시작 — 대화 영역 확보 (D-63)
  const [newBelow, setNewBelow] = useState(0);
  const [nickOpen, setNickOpen] = useState(false);
  const [leaveOpen, setLeaveOpen] = useState(false);
  const [toast, setToast] = useState('');
  const [renameOpen, setRenameOpen] = useState(false);
  const [tab, setTab] = useState('chat'); // chat | task
  const [taskFilter, setTaskFilter] = useState('');
  const [taskSeq, setTaskSeq] = useState(0); // 일정이 바뀔 때마다 +1 → 할 일 목록을 다시 읽음
  const overlay = useTaskOverlay();

  const scrollRef = useRef(null);
  const atBottomRef = useRef(true);
  const myReadRef = useRef(null);
  const lastMsgIdRef = useRef(null);
  const restoreRef = useRef(null); // 이전 메시지를 붙인 뒤 스크롤 위치 유지용
  const stickRef = useRef(false); // 다음 그리기에서 맨 아래로
  const tabRef = useRef('chat');
  tabRef.current = tab;

  const me = info?.me;
  const room = info?.room;
  const members = useMemo(() => info?.members ?? [], [info]);
  const canSend = room?.canSendYn === 'Y';
  const canAsk = (m) => m.relationCd === 'NONE' || m.relationCd === 'RECEIVED';
  const askFriend = (m) => navigate(FRIEND_FIND_PATH, { state: { target: { roomId, userId: m.userId, dispNm: m.dispNm } } });
  const peerToAsk = info?.members.find(canAsk);

  const showToast = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2500);
  }, []);

  // ── 읽음 처리: 창이 보이고 맨 아래를 보고 있을 때만 ──
  const markRead = useCallback(() => {
    const last = lastMsgIdRef.current;
    if (!last || document.visibilityState !== 'visible' || !atBottomRef.current || tabRef.current !== 'chat') return;
    if (myReadRef.current && myReadRef.current >= last) return;
    myReadRef.current = last;
    const s = getSocket();
    if (s.connected) emitWithAck('message:read', { roomId, lastReadMsgId: last });
    else putRead(roomId, last).catch(() => {});
  }, [roomId]);

  // ── 처음 불러오기 ──
  const loadRoom = useCallback(async () => {
    setError(null);
    try {
      const d = await getRoom(roomId);
      setInfo({ room: d.room, me: d.me, members: d.members, summary: d.summary });
      setMessages(d.messages);
      setHasMore(d.hasMore);
      setPending([]);
      setNewBelow(0);
      myReadRef.current = d.myLastReadMsgId;
      stickRef.current = true;
    } catch (e) {
      if (e.detailCd === 'LEFT' || e.detailCd === 'NOT_MEMBER') {
        setError({ symbol: 'noWay', title: '참여 중인 대화방이 아닙니다', description: '대화방 목록에서 다시 골라 주세요.' });
      } else if (e.code === '4040') {
        setError({ symbol: 'noTalk', title: '대화방을 찾을 수 없습니다', description: '' });
      } else {
        setError({ symbol: 'noWay', title: '대화방을 열지 못했습니다', description: e.message });
      }
    }
  }, [roomId]);

  useEffect(() => {
    setInfo(null);
    setMessages([]);
    setTab('chat');
    setTaskFilter('');
    loadRoom();
    return () => {
      const s = getSocket();
      if (s.connected) s.emit('room:leave', { roomId });
    };
  }, [roomId, loadRoom]);

  // ── 스크롤 ──
  useLayoutEffect(() => {
    // 마지막 메시지 ID 는 그리기 직후 바로 맞춥니다(읽음 처리가 같은 시점에 씀)
    lastMsgIdRef.current = messages.length ? messages[messages.length - 1].msgId : null;
    const el = scrollRef.current;
    if (!el) return;
    if (restoreRef.current !== null) {
      el.scrollTop = el.scrollHeight - restoreRef.current;
      restoreRef.current = null;
    } else if (stickRef.current) {
      el.scrollTop = el.scrollHeight;
      stickRef.current = false;
      atBottomRef.current = true;
      markRead();
    }
  }, [messages, pending, markRead]);

  const loadOlder = useCallback(async () => {
    if (!hasMore || loadingMore || !messages.length) return;
    setLoadingMore(true);
    try {
      const el = scrollRef.current;
      const d = await getMessages(roomId, { beforeMsgId: messages[0].msgId });
      restoreRef.current = el ? el.scrollHeight - el.scrollTop : null;
      setMessages((prev) => [...d.messages.filter((m) => !prev.some((p) => p.msgId === m.msgId)), ...prev]);
      setHasMore(d.hasMore);
    } catch (e) {
      showToast(e.message || '이전 메시지를 불러오지 못했습니다.');
    } finally {
      setLoadingMore(false);
    }
  }, [hasMore, loadingMore, messages, roomId, showToast]);

  const onScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    atBottomRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < 40;
    if (atBottomRef.current) {
      setNewBelow(0);
      markRead();
    }
    if (el.scrollTop < 60) loadOlder();
  };

  const scrollToBottom = () => {
    stickRef.current = true;
    setNewBelow(0);
    setMessages((prev) => [...prev]);
  };

  useEffect(() => { if (tab === 'chat') markRead(); }, [tab, markRead]);

  useEffect(() => {
    const onVis = () => markRead();
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, [markRead]);

  // ── 소켓 이벤트 ──
  useEffect(() => {
    const s = getSocket();
    const appendMessage = (msg) => {
      setMessages((prev) => (prev.some((m) => m.msgId === msg.msgId) ? prev : [...prev, msg].sort((a, b) => (a.msgId < b.msgId ? -1 : 1))));
    };
    const onNew = (p) => {
      if (p.roomId !== roomId) return;
      if (p.clientMsgKey) setPending((prev) => prev.filter((x) => x.clientMsgKey !== p.clientMsgKey));
      const mine = p.sendUserId === info?.me?.userId;
      if (atBottomRef.current || mine) stickRef.current = true;
      else setNewBelow((n) => n + 1);
      appendMessage(p);
    };
    const onRead = (p) => {
      if (p.roomId !== roomId) return;
      setInfo((prev) => (prev ? {
        ...prev,
        members: prev.members.map((m) => (m.userId === p.userId && (!m.lastReadMsgId || m.lastReadMsgId < p.lastReadMsgId) ? { ...m, lastReadMsgId: p.lastReadMsgId } : m)),
      } : prev));
    };
    const onMemberUpdated = (p) => {
      if (p.roomId !== roomId) return;
      setInfo((prev) => (prev ? {
        ...prev,
        members: prev.members.map((m) => (m.userId === p.userId ? { ...m, dispNm: p.dispNm, roomNickNm: p.roomNickNm } : m)),
      } : prev));
      setMessages((prev) => prev.map((m) => (m.sendUserId === p.userId ? { ...m, sendDispNm: p.dispNm } : m)));
    };
    const onMemberLeft = (p) => {
      if (p.roomId !== roomId) return;
      if (p.userIds?.includes(info?.me?.userId)) {
        navigate(LIST_PATH, { replace: true });
        return;
      }
      // 관리자가 방장을 내보내면 새 방장이 정해짐 (D-67)
      setInfo((prev) => (prev ? {
        ...prev,
        room: p.newOwnerUserId && p.newOwnerUserId === prev.me?.userId ? { ...prev.room, myRoomRoleCd: 'OWNER' } : prev.room,
        members: prev.members.filter((m) => !p.userIds?.includes(m.userId)).map((m) => (m.userId === p.newOwnerUserId ? { ...m, roomRoleCd: 'OWNER' } : m)),
      } : prev));
    };
    const onClosed = (p) => {
      if (p.roomId !== roomId) return;
      setInfo((prev) => (prev ? { ...prev, room: { ...prev.room, closedYn: 'Y', canSendYn: 'N', lockReasonCd: 'ROOM_CLOSED', canLeaveYn: 'N' } } : prev));
    };
    const onRenamed = (p) => {
      if (p.roomId !== roomId) return;
      setInfo((prev) => (prev ? { ...prev, room: { ...prev.room, roomNm: p.roomNm } } : prev));
    };
    // 일정 등록·변경 — 요약 바와 대화 속 업무 카드를 바로 맞춤 (D-63)
    const onTask = (p) => {
      if (p.roomId !== roomId) return;
      setInfo((prev) => (prev ? { ...prev, summary: p.summary } : prev));
      if (p.task) setMessages((prev) => prev.map((m) => (m.task?.taskId === p.task.taskId ? { ...m, task: { ...m.task, ...p.task } } : m)));
      setTaskSeq((n) => n + 1);
    };
    // 친구가 되거나 끊기면 입력창 잠금과 "친구 요청" 버튼을 바로 맞춤 (D-64)
    const onFriend = (p) => {
      if (!p?.userId) return;
      getRoom(roomId).then((d) => setInfo((prev) => (prev && d.room.roomId === prev.room.roomId ? { ...prev, room: d.room, members: d.members } : prev))).catch(() => {});
    };
    s.on('friend:accepted', onFriend);
    s.on('friend:removed', onFriend);
    s.on('friend:changed', onFriend);
    s.on('task:changed', onTask);
    s.on('message:new', onNew);
    s.on('room:renamed', onRenamed);
    s.on('message:read', onRead);
    s.on('member:updated', onMemberUpdated);
    s.on('room:member-left', onMemberLeft);
    s.on('room:closed', onClosed);
    return () => {
      s.off('task:changed', onTask);
      s.off('friend:accepted', onFriend);
      s.off('friend:removed', onFriend);
      s.off('friend:changed', onFriend);
      s.off('message:new', onNew);
      s.off('room:renamed', onRenamed);
      s.off('message:read', onRead);
      s.off('member:updated', onMemberUpdated);
      s.off('room:member-left', onMemberLeft);
      s.off('room:closed', onClosed);
    };
  }, [roomId, info, navigate]);

  // ── 소켓 방 입장: 연결될 때마다(처음·다시 연결) 들어가고, 끊긴 동안의 메시지를 보충 ──
  const roomReady = !!info && info.room.closedYn === 'N';
  useEffect(() => {
    if (!roomReady || socketStatus !== 'connected') return undefined;
    let cancelled = false;
    (async () => {
      const ack = await emitWithAck('room:join', { roomId });
      if (cancelled || !ack.ok) return;
      const after = lastMsgIdRef.current;
      if (after) {
        try {
          const d = await getMessages(roomId, { afterMsgId: after });
          if (!cancelled && d.messages.length) {
            if (atBottomRef.current) stickRef.current = true;
            setMessages((prev) => [...prev, ...d.messages.filter((m) => !prev.some((p) => p.msgId === m.msgId))]);
          }
        } catch { /* 다음 연결에 다시 보충 */ }
      }
      markRead();
    })();
    return () => { cancelled = true; };
  }, [roomReady, socketStatus, roomId, markRead]);

  // ── 보내기 ──
  const sendOne = useCallback(async (item) => {
    setPending((prev) => prev.map((x) => (x.clientMsgKey === item.clientMsgKey ? { ...x, status: 'sending', error: '' } : x)));
    const ack = await emitWithAck('message:send', { roomId, msgCn: item.msgCn, clientMsgKey: item.clientMsgKey });
    if (ack.ok) {
      setPending((prev) => prev.filter((x) => x.clientMsgKey !== item.clientMsgKey));
      stickRef.current = true;
      setMessages((prev) => (prev.some((m) => m.msgId === ack.data.msgId) ? prev : [...prev, {
        msgId: ack.data.msgId, sendUserId: info?.me?.userId, sendDispNm: '', msgTypeCd: 'TEXT', msgCn: item.msgCn, regDt: ack.data.regDt,
      }]));
      return;
    }
    if (ack.reason === 'NOT_FRIEND' || ack.reason === 'BLOCKED' || ack.reason === 'ROOM_CLOSED') {
      setInfo((prev) => (prev ? { ...prev, room: { ...prev.room, canSendYn: 'N', lockReasonCd: ack.reason } } : prev));
    }
    setPending((prev) => prev.map((x) => (x.clientMsgKey === item.clientMsgKey ? { ...x, status: 'failed', error: ack.message } : x)));
  }, [roomId, info]);

  const send = () => {
    const msgCn = text.replace(/\s+$/, '');
    if (!msgCn.trim() || !canSend) return;
    if ([...msgCn].length > MSG_MAX) {
      showToast(`메시지는 ${MSG_MAX}자 이하로 입력해 주세요.`);
      return;
    }
    const item = { clientMsgKey: newClientKey(), msgCn, status: 'sending', error: '' };
    setPending((prev) => [...prev, item]);
    setText('');
    stickRef.current = true;
    sendOne(item);
  };

  const onKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      send();
    }
  };

  // ── 읽지 않은 사람 수 (보낸 사람 제외, 참여 중인 회원 중 아직 안 읽은 수) ──
  const unreadOf = useCallback((msg) => members.filter((m) => m.userId !== msg.sendUserId && (!m.lastReadMsgId || m.lastReadMsgId < msg.msgId)).length, [members]);

  // 보낸 사람 표시 이름 — 메시지에 없으면 참여자 목록에서
  const nameOf = useCallback((msg) => msg.sendDispNm || members.find((m) => m.userId === msg.sendUserId)?.dispNm || '알 수 없음', [members]);

  if (error) {
    return (
      <div className={styles.center}>
        <EmptyState symbol={error.symbol} title={error.title} description={error.description}
          action={<Button variant="secondary" onClick={() => navigate(LIST_PATH)}>목록으로</Button>} />
      </div>
    );
  }
  if (!info) return <div className={styles.center}><p className={styles.loading}>대화방을 여는 중…</p></div>;

  const { summary } = info;
  const chips = [
    { key: 'incomplete', label: '미완료', cnt: summary.incompleteCnt, cls: styles.chipAlert, Icon: IconAlertTriangle },
    { key: 'done', label: '완료', cnt: summary.doneCnt, cls: styles.chipSuccess, Icon: IconCheck },
    { key: 'delayed', label: '지연', cnt: summary.delayedCnt, cls: styles.chipPrimary, Icon: IconHourglass },
    { key: 'pending', label: '대기', cnt: summary.pendingCnt, cls: styles.chipText, Icon: IconClock },
  ];
  if (summary.incompleteCnt === 0) chips.push(chips.shift()); // 미완료가 있을 때만 맨 앞

  const canRename = room.myRoomRoleCd === 'OWNER' && room.oneToOneYn === 'N' && room.closedYn === 'N' && ['GROUP', 'STAFF'].includes(room.roomTypeCd);
  let prevDate = '';
  let prevSender = '';
  const reconnecting = socketStatus === 'disconnected' || socketStatus === 'connecting';

  return (
    <div className={styles.wrap}>
      <div className={styles.chat}>
        <header className={styles.head}>
          <div className={styles.headMain}>
            <h3 className={styles.roomNm}>{room.roomNm}</h3>
            {canRename && (
              <button type="button" className={styles.iconButton} onClick={() => setRenameOpen(true)} aria-label="방 이름 바꾸기" title="방 이름 바꾸기">
                <IconPencil size={18} stroke={1.75} aria-hidden="true" />
              </button>
            )}
            {room.roomTypeCd === 'STAFF' && <span className={styles.typeBadge}>상담</span>}
            {room.closedYn === 'Y' && <span className={styles.closedBadge}>종료됨</span>}
            <span className={styles.mbrCnt}>참여자 {members.length}</span>
          </div>
          <button
            type="button"
            className={styles.iconButton}
            onClick={() => setPanelOpen((v) => !v)}
            aria-label={panelOpen ? '참여자 패널 접기' : '참여자 패널 펼치기'}
            aria-expanded={panelOpen}
          >
            {panelOpen ? <IconLayoutSidebarRightCollapse size={22} stroke={1.75} /> : <IconLayoutSidebarRightExpand size={22} stroke={1.75} />}
          </button>
        </header>

        <div className={styles.summary} aria-label="업무 현황 요약">
          {chips.map(({ key, label, cnt, cls, Icon }) => (
            <button key={key} type="button" className={`${styles.chip} ${cls}`} aria-label={`${label} ${cnt}건 보기`} onClick={() => { setTab('task'); setTaskFilter(key.toUpperCase()); }}>
              <Icon size={14} stroke={2} aria-hidden="true" /> {label} {cnt}
            </button>
          ))}
        </div>

        <div className={styles.tabBar}>
          <div role="tablist" aria-label="대화방 보기" className={styles.tabs}>
            <button type="button" role="tab" aria-selected={tab === 'chat'} className={tab === 'chat' ? styles.tabOn : ''} onClick={() => setTab('chat')}>대화</button>
            <button type="button" role="tab" aria-selected={tab === 'task'} className={tab === 'task' ? styles.tabOn : ''} onClick={() => { setTab('task'); setTaskFilter(''); }}>할 일</button>
            <Link to={`${CALENDAR_PATH}?roomId=${roomId}`}>일정</Link>
          </div>
          <Link to={`${TASK_DASH_PATH}?roomId=${roomId}`} className={styles.tabLink}>현황</Link>
          {room.oneToOneYn === 'N' && <button type="button" className={styles.tabLink} onClick={() => overlay.open({ teams: roomId })}>팀</button>}
          {canSend && <Button size="sm" variant="secondary" onClick={() => overlay.open({ taskForm: roomId })}><IconPlus size={16} aria-hidden="true" /> 일정</Button>}
        </div>

        {reconnecting && <div className={styles.reconnect} role="status">다시 연결 중…</div>}

        {/* 할 일 탭은 대화 위에 덮어 그려 대화의 스크롤 위치를 그대로 둡니다 */}
        <div className={styles.content}>
        {tab === 'task' && <TaskPane roomId={roomId} filter={taskFilter} setFilter={setTaskFilter} seq={taskSeq} onOpen={(id) => overlay.open({ task: id })} />}
        <div className={styles.messages} ref={scrollRef} onScroll={onScroll}>
          {hasMore && (
            <button type="button" className={styles.more} onClick={loadOlder} disabled={loadingMore}>
              {loadingMore ? '불러오는 중…' : '이전 메시지 보기'}
            </button>
          )}
          {messages.map((m) => {
            const d = dateOf(m.regDt);
            const showDate = d !== prevDate;
            prevDate = d;
            if (m.msgTypeCd === 'SYSTEM') {
              prevSender = '';
              return (
                <div key={m.msgId}>
                  {showDate && <div className={styles.dateLine}><span>{dateLabel(d)}</span></div>}
                  <p className={styles.system}>{m.msgCn}</p>
                </div>
              );
            }
            const mine = m.sendUserId === me.userId;
            const showName = !mine && (showDate || prevSender !== m.sendUserId);
            prevSender = m.sendUserId;
            const unread = unreadOf(m);
            return (
              <div key={m.msgId}>
                {showDate && <div className={styles.dateLine}><span>{dateLabel(d)}</span></div>}
                <div className={`${styles.row} ${mine ? styles.rowMine : ''}`}>
                  {!mine && <span className={`${styles.avatar} ${showName ? '' : styles.avatarHidden}`} aria-hidden="true">{[...nameOf(m)][0]}</span>}
                  <div className={styles.bubbleCol}>
                    {showName && <span className={styles.sender}>{nameOf(m)}{m.adminYn === 'Y' && ' '}{m.adminYn === 'Y' && <span className={styles.staffChip}>관리자</span>}</span>}
                    <div className={styles.bubbleLine}>
                      {m.msgTypeCd === 'TASK' && m.task
                        ? <TaskCard task={m.task} onOpen={() => overlay.open({ task: m.task.taskId })} />
                        : <p className={`${styles.bubble} ${mine ? styles.bubbleMine : ''}`}>{m.msgCn}</p>}
                      <span className={styles.meta}>
                        {unread > 0 && <span className={styles.unread}>{unread}</span>}
                        <span className={styles.time}>{hm(m.regDt)}</span>
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
          {pending.map((p) => (
            <div key={p.clientMsgKey} className={`${styles.row} ${styles.rowMine}`}>
              <div className={styles.bubbleCol}>
                <div className={styles.bubbleLine}>
                  <p className={`${styles.bubble} ${styles.bubbleMine} ${styles.bubblePending}`}>{p.msgCn}</p>
                  <span className={styles.meta}>
                    {p.status === 'sending' && <span className={styles.time}>보내는 중</span>}
                  </span>
                </div>
                {p.status === 'failed' && (
                  <div className={styles.failed} role="alert">
                    <span>{p.error || '보내지 못했습니다.'}</span>
                    <button type="button" onClick={() => sendOne(p)} aria-label="다시 보내기"><IconRefresh size={16} /> 다시 보내기</button>
                    <button type="button" onClick={() => setPending((prev) => prev.filter((x) => x.clientMsgKey !== p.clientMsgKey))} aria-label="지우기">
                      <IconTrash size={16} /> 지우기
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
          {messages.length === 0 && pending.length === 0 && (
            <div className={styles.center}><EmptyState symbol="noTalk" title="아직 대화가 없어요" description="첫 메시지를 보내 보세요." /></div>
          )}
        </div>

        {newBelow > 0 && (
          <button type="button" className={styles.newBelow} onClick={scrollToBottom}>
            <IconArrowDown size={16} /> 새 메시지 {newBelow}
          </button>
        )}

        {canSend ? (
          <div className={styles.inputBar}>
            <textarea
              className={styles.input}
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={onKeyDown}
              placeholder="메시지 입력 (Enter 보내기 · Shift+Enter 줄바꿈)"
              rows={2}
              aria-label="메시지 입력"
            />
            <div className={styles.inputSide}>
              <span className={`${styles.counter} ${[...text].length > MSG_MAX ? styles.counterOver : ''}`}>{[...text].length}/{MSG_MAX}</span>
              <Button size="sm" onClick={send} disabled={!text.trim() || [...text].length > MSG_MAX} aria-label="보내기">
                <IconSend size={18} stroke={1.75} aria-hidden="true" /> 전송
              </Button>
            </div>
          </div>
        ) : (
          <div className={styles.lockBar} role="status">
            {LOCK_TEXT[room.lockReasonCd] ?? '메시지를 보낼 수 없습니다.'}
            {room.lockReasonCd === 'BLOCKED' && <Button size="sm" variant="text" onClick={() => navigate(FRIEND_PATH)}>친구 목록</Button>}
            {room.lockReasonCd === 'NOT_FRIEND' && peerToAsk && <Button size="sm" variant="text" onClick={() => askFriend(peerToAsk)}>친구 요청</Button>}
          </div>
        )}
        </div>
      </div>

      {panelOpen && (
        <aside className={styles.panel} aria-label="참여자">
          <h4 className={styles.panelTitle}>내 대화명</h4>
          <div className={styles.myNick}>
            <div>
              <p className={styles.myNickNm}>{members.find((m) => m.meYn === 'Y')?.dispNm}</p>
              <p className={styles.caption}>{me.roomNickNm ? '이 방에서만 쓰는 이름' : me.nickNm ? '기본 대화명 (모든 방)' : '대화명이 없어 실명으로 보입니다'}</p>
            </div>
            {room.closedYn === 'N' && (
              <Button variant="text" size="sm" onClick={() => setNickOpen(true)}><IconPencil size={16} aria-hidden="true" /> 수정</Button>
            )}
          </div>

          <h4 className={styles.panelTitle}>참여자 {members.length}</h4>
          <ul className={styles.memberList}>
            {members.map((m) => (
              <li key={m.userId} className={styles.member}>
                <span className={styles.avatar} aria-hidden="true">{[...m.dispNm][0]}</span>
                <span className={styles.memberMain}>
                  <span className={styles.memberNm}>
                    {m.dispNm}
                    {m.meYn === 'Y' && <span className={styles.meTag}>나</span>}
                  </span>
                  {me.staffYn === 'Y' && m.userNm && m.userNm !== m.dispNm && <span className={styles.caption}>실명 {m.userNm}</span>}
                </span>
                {ROLE_TEXT[m.roomRoleCd] && <span className={styles.roleChip}>{ROLE_TEXT[m.roomRoleCd]}</span>}
                {m.staffYn === 'Y' && <span className={styles.staffChip}>직원</span>}
                {/* 친구가 아닌 참여자에게 친구 요청 (D-64) */}
                {canAsk(m) && <Button size="sm" variant="text" onClick={() => askFriend(m)}>친구 요청</Button>}
              </li>
            ))}
          </ul>

          {room.canLeaveYn === 'Y' && (
            <div className={styles.panelFoot}>
              <Button variant="secondary" size="sm" onClick={() => setLeaveOpen(true)}>대화방 나가기</Button>
            </div>
          )}
        </aside>
      )}

      {toast && <div className={styles.toast} role="status">{toast}</div>}

      <RenameModal
        open={renameOpen}
        roomId={roomId}
        roomNm={room.roomNm}
        onClose={() => setRenameOpen(false)}
        onSaved={(nm) => {
          setInfo((prev) => ({ ...prev, room: { ...prev.room, roomNm: nm } }));
          setRenameOpen(false);
          showToast('방 이름을 바꿨습니다.');
        }}
      />

      <NickModal
        open={nickOpen}
        roomId={roomId}
        me={me}
        onClose={() => setNickOpen(false)}
        onSaved={(d) => {
          setInfo((prev) => ({
            ...prev,
            me: { ...prev.me, roomNickNm: d.roomNickNm, nickNm: d.nickNm },
            members: prev.members.map((m) => (m.meYn === 'Y' ? { ...m, dispNm: d.dispNm, roomNickNm: d.roomNickNm } : m)),
          }));
          setMessages((prev) => prev.map((m) => (m.sendUserId === me.userId ? { ...m, sendDispNm: d.dispNm } : m)));
          setNickOpen(false);
          showToast('대화명을 저장했습니다.');
        }}
      />

      <Modal
        open={leaveOpen}
        title="대화방 나가기"
        onClose={() => setLeaveOpen(false)}
        footer={(
          <>
            <Button variant="secondary" onClick={() => setLeaveOpen(false)}>취소</Button>
            <Button
              variant="danger"
              onClick={async () => {
                try {
                  await putLeave(roomId);
                  setLeaveOpen(false);
                  navigate(LIST_PATH, { replace: true });
                } catch (e) {
                  setLeaveOpen(false);
                  showToast(e.message || '나가지 못했습니다.');
                }
              }}
            >
              나가기
            </Button>
          </>
        )}
      >
        <p className={styles.modalText}>이 대화방을 나가면 목록에서 사라지고 더 이상 메시지를 받지 않습니다.</p>
      </Modal>
    </div>
  );
}

const TYPE_NM = { SCHEDULE: '일정', APPOINTMENT: '약속', WORK: '업무' };

/** 대화 속 업무 카드 (D-63) */
function TaskCard({ task, onOpen }) {
  if (task.cancelYn === 'Y') return <p className={`${styles.taskCard} ${styles.taskCanceled}`}>취소된 {TYPE_NM[task.taskTypeCd] ?? '일정'} · {task.taskTitle}</p>;
  return (
    <button type="button" className={styles.taskCard} onClick={onOpen}>
      <span className={styles.taskTop}><span className={styles.caption}>{TYPE_NM[task.taskTypeCd] ?? '일정'}</span><TaskStatusChip cd={task.taskStsCd} /></span>
      <strong>{task.taskTitle}</strong>
      <span className={styles.caption}>{periodText(task)}</span>
    </button>
  );
}

/** 할 일 탭 (D-63) */
function TaskPane({ roomId, filter, setFilter, seq, onOpen }) {
  const [myYn, setMyYn] = useState('N');
  const [tasks, setTasks] = useState(null);
  const [err, setErr] = useState('');
  useEffect(() => {
    const ac = new AbortController();
    getTasks({ roomId, myYn, taskStsCd: filter }, { signal: ac.signal })
      .then((d) => { setTasks(d.tasks); setErr(''); })
      .catch((e) => { if (e.name !== 'AbortError') setErr(e.message || '할 일을 불러오지 못했습니다.'); });
    return () => ac.abort();
  }, [roomId, myYn, filter, seq]);
  return (
    <div className={styles.taskPane}>
      <div className={styles.taskFilter}>
        <select value={filter} aria-label="상태" onChange={(e) => setFilter(e.target.value)}>
          <option value="">모든 상태</option>
          <option value="INCOMPLETE">미완료</option>
          <option value="DELAYED">지연</option>
          <option value="PENDING">대기</option>
          <option value="DONE">완료</option>
        </select>
        <label><input type="checkbox" checked={myYn === 'Y'} onChange={(e) => setMyYn(e.target.checked ? 'Y' : 'N')} />내 일정만</label>
      </div>
      {err && <p className={styles.errText} role="alert">{err}</p>}
      {tasks && !tasks.length && <EmptyState symbol="noTalk" title="할 일이 없어요" />}
      <ul className={styles.taskList}>
        {(tasks ?? []).map((t) => (
          <li key={t.taskId}>
            <button type="button" className={`${styles.taskRow} ${t.soonYn === 'Y' ? styles.taskSoon : ''}`} onClick={() => onOpen(t.taskId)}>
              <span className={styles.taskTop}><strong>{t.taskTitle}</strong><TaskStatusChip cd={t.taskStsCd} /></span>
              <span className={styles.caption}>{[TYPE_NM[t.taskTypeCd], periodText(t), t.teamNm, t.assigneeNms && `담당 ${t.assigneeNms}`].filter(Boolean).join(' · ')}</span>
              {t.myConfirmStsCd === 'WAIT' && t.taskStsCd !== 'DONE' && <span className={styles.taskWait}>참석 여부를 알려 주세요</span>}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** 대화명 수정 모달 — 기본 대화명(모든 방)과 이 방 대화명 */
function NickModal({ open, roomId, me, onClose, onSaved }) {
  const [roomNick, setRoomNick] = useState('');
  const [baseNick, setBaseNick] = useState('');
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');

  useEffect(() => {
    if (open) {
      setRoomNick(me?.roomNickNm ?? '');
      setBaseNick(me?.nickNm ?? '');
      setErr('');
    }
  }, [open, me]);

  const tooLong = nickLength(roomNick.trim()) > NICK_MAX || nickLength(baseNick.trim()) > NICK_MAX;

  const save = async () => {
    setSaving(true);
    setErr('');
    try {
      const d = await putNick({ roomId, roomNickNm: roomNick.trim(), nickNm: baseNick.trim() });
      onSaved(d);
    } catch (e) {
      setErr(e.message || '저장하지 못했습니다.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      title="대화명 수정"
      onClose={onClose}
      footer={(
        <>
          <Button variant="secondary" onClick={onClose}>취소</Button>
          <Button onClick={save} disabled={saving || tooLong}>{saving ? '저장 중…' : '저장'}</Button>
        </>
      )}
    >
      <label className={styles.field}>
        <span className={styles.fieldLabel}>기본 대화명 (모든 방)</span>
        <input value={baseNick} onChange={(e) => setBaseNick(e.target.value)} maxLength={40} placeholder={me?.userNm ?? ''} />
        <span className={`${styles.caption} ${nickLength(baseNick.trim()) > NICK_MAX ? styles.over : ''}`}>{nickLength(baseNick.trim())}/{NICK_MAX}</span>
      </label>
      <label className={styles.field}>
        <span className={styles.fieldLabel}>이 방 대화명</span>
        <input value={roomNick} onChange={(e) => setRoomNick(e.target.value)} maxLength={40} placeholder="이 방에서만 쓰는 이름" />
        <span className={`${styles.caption} ${nickLength(roomNick.trim()) > NICK_MAX ? styles.over : ''}`}>{nickLength(roomNick.trim())}/{NICK_MAX}</span>
      </label>
      <p className={styles.caption}>비우면 이 방 대화명 → 기본 대화명 → 실명 순으로 보입니다.</p>
      {err && <p className={styles.errText} role="alert">{err}</p>}
    </Modal>
  );
}

/** 방 이름 변경 모달 (방장, D-34) */
function RenameModal({ open, roomId, roomNm, onClose, onSaved }) {
  const [nm, setNm] = useState('');
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');
  useEffect(() => {
    if (open) {
      setNm(roomNm ?? '');
      setErr('');
    }
  }, [open, roomNm]);
  const length = nickLength(nm.trim());
  const save = async () => {
    setSaving(true);
    setErr('');
    try {
      const d = await putRoomName(roomId, nm.trim());
      onSaved(d.roomNm);
    } catch (e) {
      setErr(e.message || '바꾸지 못했습니다.');
    } finally {
      setSaving(false);
    }
  };
  return (
    <Modal
      open={open}
      title="방 이름 바꾸기"
      onClose={onClose}
      footer={(
        <>
          <Button variant="secondary" onClick={onClose}>취소</Button>
          <Button onClick={save} disabled={saving || !length || length > ROOM_NM_MAX}>{saving ? '저장 중…' : '저장'}</Button>
        </>
      )}
    >
      <label className={styles.field}>
        <span className={styles.fieldLabel}>방 이름</span>
        <input value={nm} onChange={(e) => setNm(e.target.value)} maxLength={120} />
        <span className={`${styles.caption} ${length > ROOM_NM_MAX ? styles.over : ''}`}>{length}/{ROOM_NM_MAX}</span>
      </label>
      <p className={styles.caption}>바꾼 이름은 참여자 모두에게 보이고, 대화방에 안내 메시지가 남습니다.</p>
      {err && <p className={styles.errText} role="alert">{err}</p>}
    </Modal>
  );
}
