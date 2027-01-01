// W_Dawon_CHT_ROM_DTL_020000 — 실시간 대화방 메인 (WEB 일반 사용자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_CHT_ROM_DTL_020000 (실시간 대화방 메인).md
// 2026-12-25 1단계(대화): 메시지·실시간 발신/수신·읽음·안 읽은 수·참여자 대화명(D-32)·나가기.
// 2026-12-25 2단계(배송, D-33·F-17): 약속어 확인 카드·배송 탭·요약어 관리·3개월 취소 조회 — 하위 모듈 W_Dawon_CHT_ROM_DTL_020000.Dlv.jsx
// 2026-12-25 D-34: 입력 구분(대화/주문, 배송 처리할 수 있는 회원만), 당일 배송, 방 이름 변경(방장).
// 할 일·일정·파일 탭은 다음 단계에서 붙입니다.
// 대화방 목록(W_Dawon_CHT_ROM_LST_010000)의 오른쪽에 공통 라우터가 중첩 경로(:roomId)로 그립니다.
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  IconAlertTriangle,
  IconArrowDown,
  IconCheck,
  IconClock,
  IconHourglass,
  IconLayoutSidebarRightCollapse,
  IconLayoutSidebarRightExpand,
  IconPackage,
  IconPencil,
  IconRefresh,
  IconSend,
  IconTrash,
} from '@tabler/icons-react';
import Button from '../../../components/common/Button.jsx';
import EmptyState from '../../../components/common/EmptyState.jsx';
import Modal from '../../../components/common/Modal.jsx';
import { emitWithAck, getSocket, useSocketStatus } from '../../../socket/socketClient.js';
import { getDlvCards, getDlvInfo, getMessages, getRoom, putLeave, putNick, putRead, putRoomName } from '../../../api/W_Dawon_CHT_ROM_DTL_020000.api.js';
import { CancelModal, DlvCard, InquiryCard, DlvTab, KeywordPanel } from './W_Dawon_CHT_ROM_DTL_020000.Dlv.jsx';
import styles from './W_Dawon_CHT_ROM_DTL_020000.module.css';

const LIST_PATH = '/web/dawon/cht/rom/lst/010000';
const MSG_MAX = 2000;
const NICK_MAX = 20;
const ROOM_NM_MAX = 100;
const PARTNER_TYPE_NM = { RETAIL: '소매점', WHOLESALE: '도매점' };
const LOCK_TEXT = {
  NOT_FRIEND: '친구가 아니어서 메시지를 보낼 수 없습니다.',
  BLOCKED: '차단된 대화 상대라 메시지를 보낼 수 없습니다.',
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
  const [panelOpen, setPanelOpen] = useState(true);
  const [newBelow, setNewBelow] = useState(0);
  const [nickOpen, setNickOpen] = useState(false);
  const [leaveOpen, setLeaveOpen] = useState(false);
  const [toast, setToast] = useState('');
  // 배송 (2단계)
  const [panelTab, setPanelTab] = useState('MEMBER');
  const [dlvInfo, setDlvInfo] = useState(null);
  const [dlvVer, setDlvVer] = useState(0);
  const [cards, setCards] = useState([]);
  const [inquiry, setInquiry] = useState(null); // 약속어 조회 결과 (D-45)
  const [kwOpen, setKwOpen] = useState(false);
  const [cancelPreset, setCancelPreset] = useState(null); // null 이면 닫힘
  const [inputMode, setInputMode] = useState('TALK'); // D-34: TALK 대화 / ORDER 주문
  const [renameOpen, setRenameOpen] = useState(false);
  const dlvUsable = dlvInfo?.usableYn === 'Y';

  const scrollRef = useRef(null);
  const atBottomRef = useRef(true);
  const myReadRef = useRef(null);
  const lastMsgIdRef = useRef(null);
  const restoreRef = useRef(null); // 이전 메시지를 붙인 뒤 스크롤 위치 유지용
  const stickRef = useRef(false); // 다음 그리기에서 맨 아래로

  const me = info?.me;
  const room = info?.room;
  const members = useMemo(() => info?.members ?? [], [info]);
  const canSend = room?.canSendYn === 'Y';

  const showToast = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2500);
  }, []);

  // ── 읽음 처리: 창이 보이고 맨 아래를 보고 있을 때만 ──
  const markRead = useCallback(() => {
    const last = lastMsgIdRef.current;
    if (!last || document.visibilityState !== 'visible' || !atBottomRef.current) return;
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

  // ── 배송 정보·확정 전 카드 (업체가 연결된 방만) ──
  const loadDlv = useCallback(async () => {
    try {
      const d = await getDlvInfo(roomId);
      setDlvInfo(d);
      if (d.usableYn === 'Y') {
        const c = await getDlvCards(roomId);
        setCards((prev) => [...c.cards, ...prev.filter((x) => x.manual)]);
      } else {
        setCards([]);
      }
    } catch {
      setDlvInfo(null);
    }
  }, [roomId]);

  useEffect(() => {
    setDlvInfo(null);
    setCards([]);
    setInquiry(null);
    setPanelTab('MEMBER');
    setCancelPreset(null);
    setKwOpen(false);
    loadDlv();
  }, [roomId, loadDlv]);

  const closeCard = useCallback((key) => {
    if (!key) return;
    setCards((prev) => prev.filter((c) => (c.parseLogId ?? c.localKey) !== key));
  }, []);

  useEffect(() => {
    setInfo(null);
    setMessages([]);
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
      setInfo((prev) => (prev ? { ...prev, members: prev.members.filter((m) => !p.userIds?.includes(m.userId)) } : prev));
    };
    const onClosed = (p) => {
      if (p.roomId !== roomId) return;
      setInfo((prev) => (prev ? { ...prev, room: { ...prev.room, closedYn: 'Y', canSendYn: 'N', lockReasonCd: 'ROOM_CLOSED', canLeaveYn: 'N' } } : prev));
    };
    const onParseCard = (p) => {
      if (p.roomId !== roomId) return;
      setCards((prev) => (prev.some((c) => c.parseLogId === p.parseLogId) ? prev : [...prev, p]));
    };
    const onCardClosed = (p) => {
      if (p.roomId !== roomId) return;
      setCards((prev) => prev.filter((c) => c.parseLogId !== p.parseLogId));
    };
    const onRenamed = (p) => {
      if (p.roomId !== roomId) return;
      setInfo((prev) => (prev ? { ...prev, room: { ...prev.room, roomNm: p.roomNm } } : prev));
    };
    const onParseFailed = (p) => {
      if (p.roomId !== roomId) return;
      showToast('주문으로 읽지 못했습니다. 출발>도착>대1>신발 형식으로 보내 주세요.');
    };
    const onInquiry = (p) => { if (p.roomId === roomId) setInquiry(p); };
    const onDlvChanged = (p) => {
      if (p.roomId !== roomId) return;
      if (p.reasonCd === 'COMPANY') loadDlv();
      else setDlvVer((v) => v + 1);
    };
    s.on('message:new', onNew);
    s.on('dlv:parse-card', onParseCard);
    s.on('dlv:card-closed', onCardClosed);
    s.on('dlv:changed', onDlvChanged);
    s.on('room:renamed', onRenamed);
    s.on('dlv:parse-failed', onParseFailed);
    s.on('dlv:inquiry', onInquiry);
    s.on('message:read', onRead);
    s.on('member:updated', onMemberUpdated);
    s.on('room:member-left', onMemberLeft);
    s.on('room:closed', onClosed);
    return () => {
      s.off('message:new', onNew);
      s.off('dlv:parse-card', onParseCard);
      s.off('dlv:card-closed', onCardClosed);
      s.off('dlv:changed', onDlvChanged);
      s.off('room:renamed', onRenamed);
      s.off('dlv:parse-failed', onParseFailed);
      s.off('dlv:inquiry', onInquiry);
      s.off('message:read', onRead);
      s.off('member:updated', onMemberUpdated);
      s.off('room:member-left', onMemberLeft);
      s.off('room:closed', onClosed);
    };
  }, [roomId, info, navigate, loadDlv]);

  // 배송 목록이 바뀌면 오늘 현황도 다시
  useEffect(() => {
    if (dlvVer) getDlvInfo(roomId).then(setDlvInfo).catch(() => {});
  }, [dlvVer, roomId]);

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
    const ack = await emitWithAck('message:send', { roomId, msgCn: item.msgCn, clientMsgKey: item.clientMsgKey, inputModeCd: item.inputModeCd });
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
    const item = { clientMsgKey: newClientKey(), msgCn, status: 'sending', error: '', inputModeCd: dlvUsable ? inputMode : undefined };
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

  const showDlvTab = !!dlvInfo && (!!dlvInfo.company || dlvInfo.canLinkYn === 'Y');
  const canRename = room.myRoomRoleCd === 'OWNER' && room.oneToOneYn === 'N' && room.closedYn === 'N' && ['GROUP', 'STAFF'].includes(room.roomTypeCd);
  const myPartnerText = (dlvInfo?.myPartners ?? []).map((p) => `${p.partnerNm}(${PARTNER_TYPE_NM[p.partnerTypeCd] ?? '거래처'})`).join(', ');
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
            <span key={key} className={`${styles.chip} ${cls}`}>
              <Icon size={14} stroke={2} aria-hidden="true" /> {label} {cnt}
            </span>
          ))}
        </div>

        {reconnecting && <div className={styles.reconnect} role="status">다시 연결 중…</div>}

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
                    {showName && <span className={styles.sender}>{nameOf(m)}</span>}
                    <div className={styles.bubbleLine}>
                      {m.msgTypeCd === 'DLV' ? (
                        <p className={`${styles.bubble} ${styles.bubbleDlv}`}>
                          <IconPackage size={16} stroke={1.75} aria-hidden="true" className={styles.dlvIcon} />{m.msgCn}
                        </p>
                      ) : (
                        <p className={`${styles.bubble} ${mine ? styles.bubbleMine : ''}`}>
                          {m.msgTypeCd === 'TASK' && m.task ? `[업무] ${m.task.taskTitle}` : m.msgCn}
                        </p>
                      )}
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

        {(cards.length > 0 || inquiry) && (
          <div className={styles.cardTray} aria-label="확인 카드">
            {inquiry && <InquiryCard d={inquiry} companyId={dlvInfo?.company?.companyId ?? ''} onClose={() => setInquiry(null)} />}
            {cards.map((c) => (
              <DlvCard key={c.parseLogId ?? c.localKey} card={c} roomId={roomId} dlvInfo={dlvInfo} onClosed={closeCard} onToast={showToast}
                onOpenCancel={(preset) => setCancelPreset(preset)} />
            ))}
          </div>
        )}

        {canSend && dlvUsable && inputMode === 'ORDER' && (
          <div className={styles.orderHint} role="note">
            <b>주문 입력</b> · 당일 배송만, 시간은 입력하지 않습니다 · 형식 <code>출발&gt;도착&gt;대1&gt;신발</code>
            {myPartnerText && <span> · 내 거래처 {myPartnerText}</span>}
            {dlvInfo?.managerYn === 'Y' && !myPartnerText && <span> · 배송업체 관리자로 등록</span>}
          </div>
        )}
        {canSend ? (
          <div className={styles.inputBar}>
            {dlvUsable && (
              <div className={styles.modeSeg} role="group" aria-label="입력 구분">
                <button type="button" className={inputMode === 'TALK' ? styles.modeOn : ''} aria-pressed={inputMode === 'TALK'} onClick={() => setInputMode('TALK')}>대화</button>
                <button type="button" className={inputMode === 'ORDER' ? styles.modeOn : ''} aria-pressed={inputMode === 'ORDER'} onClick={() => setInputMode('ORDER')}>주문</button>
              </div>
            )}
            <textarea
              className={styles.input}
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={onKeyDown}
              placeholder={!dlvUsable ? '메시지 입력 (Enter 보내기 · Shift+Enter 줄바꿈)' : inputMode === 'ORDER' ? '주문 입력 · 예: 동대문A>강남슈즈>대2>신발' : '메시지 입력 · 주문은 1.출발>도착>대1'}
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
          <div className={styles.lockBar} role="status">{LOCK_TEXT[room.lockReasonCd] ?? '메시지를 보낼 수 없습니다.'}</div>
        )}
      </div>

      {panelOpen && (
        <aside className={styles.panel} aria-label={panelTab === 'DLV' ? '배송' : '참여자'}>
          {showDlvTab && (
            <div className={styles.panelTabs} role="tablist" aria-label="오른쪽 패널">
              <button type="button" role="tab" aria-selected={panelTab === 'MEMBER'} className={panelTab === 'MEMBER' ? styles.panelTabOn : ''} onClick={() => setPanelTab('MEMBER')}>참여자</button>
              <button type="button" role="tab" aria-selected={panelTab === 'DLV'} className={panelTab === 'DLV' ? styles.panelTabOn : ''} onClick={() => setPanelTab('DLV')}>배송</button>
            </div>
          )}
          {panelTab === 'DLV' && showDlvTab ? (
            <DlvTab roomId={roomId} dlvInfo={dlvInfo} ver={dlvVer} closed={room.closedYn === 'Y'} onChanged={loadDlv}
              onOpenKeywords={() => setKwOpen(true)} onOpenCancel={(preset) => setCancelPreset(preset)} onToast={showToast} />
          ) : (
          <>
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
              </li>
            ))}
          </ul>

          {room.canLeaveYn === 'Y' && (
            <div className={styles.panelFoot}>
              <Button variant="secondary" size="sm" onClick={() => setLeaveOpen(true)}>대화방 나가기</Button>
            </div>
          )}
          </>
          )}
        </aside>
      )}

      {toast && <div className={styles.toast} role="status">{toast}</div>}

      {dlvInfo?.managerYn === 'Y' && <KeywordPanel open={kwOpen} roomId={roomId} onClose={() => setKwOpen(false)} onToast={showToast} />}
      {dlvInfo?.usableYn === 'Y' && (
        <CancelModal
          open={cancelPreset !== null}
          roomId={roomId}
          dlvInfo={dlvInfo}
          preset={cancelPreset}
          onToast={showToast}
          onClose={(doneParseLogId) => { closeCard(doneParseLogId); setCancelPreset(null); }}
          onReturn={(r) => {
            setCancelPreset(null);
            setCards((prev) => [...prev, {
              localKey: `ret-${r.dlvReqId}`, manual: true, action: 'CREATE', dlvTypeCd: 'RETURN', dlvModeCd: 'IMMEDIATE', orgDlvReqId: r.dlvReqId,
              fromPartner: { partnerId: r.toPartnerId }, toPartner: { partnerId: r.fromPartnerId }, items: r.items, products: r.products,
              senderDispNm: '반품', missingFields: [], warnings: [],
            }].filter((c, i, arr) => arr.findIndex((x) => (x.parseLogId ?? x.localKey) === (c.parseLogId ?? c.localKey)) === i));
          }}
        />
      )}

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
