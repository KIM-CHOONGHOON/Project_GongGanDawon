// A_Dawon_CHT_ROM_DTL_020000 — 실시간 대화방 메인 (안드로이드)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_CHT_ROM_DTL_020000 (실시간 대화방 메인).md
// 작은 화면이라 대화만 크게 보여 주고, 참여자·할 일·대화명·나가기는 오른쪽 위 "대화방 정보"로 옮겼습니다.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, AppState, FlatList, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { useIsFocused, usePreventRemove } from '@react-navigation/native';
import { AppText } from '../../components/AppText';
import { Button } from '../../components/Button';
import { Confirm, type Ask } from '../../components/Confirm';
import { Empty } from '../../components/Empty';
import { Field } from '../../components/Field';
import { IconButton } from '../../components/IconButton';
import { IconArrowDown, IconCalendarPlus, IconMenu2, IconSend } from '../../components/icons';
import { Badge, PersonRow, Segments } from '../../components/List';
import { Card, ErrorBox, LinkRow } from '../../components/Parts';
import { Screen } from '../../components/Screen';
import { Sheet } from '../../components/Sheet';
import { StsChip, TYPE_NM } from '../../components/TaskParts';
import { useToast } from '../../components/Toast';
import { ApiError, errorText } from '../../api/http';
import { fetchMessages, fetchRoom, fetchTasks, putLeave, putNick, putRead, putRoomName, type LockCd, type Me, type Msg, type RoomInfo, type RoomMember, type Summary, type TaskCard, type TaskRow } from '../../api/A_Dawon_CHT_ROM_DTL_020000.api';
import { clock, count, dateLabel, period } from '../../lib/people';
import { mergeMessages, sentAlready, toLines, type Line, type Pending } from '../../lib/chat';
import type { ScreenProps } from '../../navigation/types';
import { emitOnly, emitWithAck, useSocketConnected, useSocketEvent } from '../../socket/socketClient';
import { useAuth } from '../../state/auth';
import { color, size, space, type } from '../../styles/tokens';

type Info = { room: RoomInfo; me: Me; members: RoomMember[]; summary: Summary };
type P = ScreenProps<'A_Dawon_CHT_ROM_DTL_020000'>;
const MSG_MAX = 2000;
const LOCK: Record<LockCd, string> = {
  NOT_FRIEND: '친구가 아니거나 지금 대화할 수 없는 회원이라 메시지를 보낼 수 없습니다',
  BLOCKED: '내가 차단한 회원이라 메시지를 보낼 수 없습니다',
  ROOM_CLOSED: '종료된 대화방입니다. 지난 대화만 볼 수 있습니다',
};
const canAsk = (m: RoomMember) => m.relationCd === 'NONE' || m.relationCd === 'RECEIVED';

export default function A_Dawon_CHT_ROM_DTL_020000(p: P) {
  return <Room key={p.route.params.roomId} {...p} />; // 다른 방으로 바뀌면 처음부터
}

function Room({ navigation, route }: P) {
  const { roomId } = route.params;
  const toast = useToast();
  const connected = useSocketConnected();
  const { online } = useAuth();
  const focused = useIsFocused();
  const [info, setInfo] = useState<Info | null>(null);
  const [messages, setMessages] = useState<Msg[]>([]); // 오래된 것부터
  const [pending, setPending] = useState<Pending[]>([]);
  const [hasMore, setHasMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [text, setText] = useState('');
  const [below, setBelow] = useState(0);
  const [away, setAway] = useState(false); // 맨 아래에서 떨어져 지난 대화를 보는 중
  const [showInfo, setShowInfo] = useState(false);
  const [taskSeq, setTaskSeq] = useState(0);
  const list = useRef<FlatList<Line>>(null);
  const live = useRef({ messages, myId: '', away: false, looking: false, read: null as string | null, older: false });
  live.current.messages = messages;
  live.current.myId = info?.me.userId ?? '';
  live.current.away = away;
  live.current.looking = focused && !showInfo;
  usePreventRemove(showInfo, () => setShowInfo(false)); // 정보에서 뒤로 → 대화

  const load = useCallback(async () => {
    setError(null);
    try {
      const d = await fetchRoom(roomId);
      live.current.read = d.myLastReadMsgId;
      setInfo({ room: d.room, me: d.me, members: d.members, summary: d.summary });
      setMessages((prev) => mergeMessages(prev, d.messages));
      setHasMore(d.hasMore);
    } catch (e) { setError(e instanceof ApiError && (e.detailCd === 'LEFT' || e.detailCd === 'NOT_MEMBER') ? '참여 중인 대화방이 아닙니다' : errorText(e)); }
  }, [roomId]);
  useEffect(() => { void load(); return () => emitOnly('room:leave', { roomId }); }, [load, roomId]);

  /** 화면이 보이고 맨 아래에 있을 때만 읽음 */
  const markRead = useCallback(() => {
    const l = live.current;
    const last = l.messages.at(-1)?.msgId;
    if (!last || !l.looking || l.away || AppState.currentState !== 'active' || (l.read && l.read >= last)) return;
    l.read = last;
    void emitWithAck('message:read', { roomId, lastReadMsgId: last }).then((a) => { if (!a.ok) putRead(roomId, last).catch(() => { l.read = null; }); });
  }, [roomId]);
  useEffect(markRead, [messages, away, focused, showInfo, markRead]);
  useEffect(() => { const s = AppState.addEventListener('change', (v) => { if (v === 'active') markRead(); }); return () => s.remove(); }, [markRead]);

  /** 마지막으로 받은 글 뒤를 모두 받아 옴 — 끊긴 동안의 글 채우기, 보냈는지 확인 */
  const catchUp = useCallback(async () => {
    const got: Msg[] = [];
    for (let i = 0; i < 20; i += 1) {
      const after = got.at(-1)?.msgId ?? live.current.messages.at(-1)?.msgId;
      if (!after) break;
      const d = await fetchMessages(roomId, { afterMsgId: after });
      got.push(...d.messages);
      if (!d.hasMore || !d.messages.length) break;
    }
    if (got.length) setMessages((prev) => mergeMessages(prev, got));
    return got;
  }, [roomId]);
  const open = info?.room.closedYn === 'N';
  useEffect(() => {
    if (!open || !connected) return undefined;
    let stop = false;
    void emitWithAck('room:join', { roomId }).then((a) => { if (!stop && a.ok) catchUp().catch(() => {}); });
    return () => { stop = true; };
  }, [open, connected, roomId, catchUp]);

  // ── 실시간 ──
  const mine = (p: { roomId: string }) => p.roomId === roomId;
  const setRoom = (fn: (r: RoomInfo) => RoomInfo) => setInfo((v) => (v ? { ...v, room: fn(v.room) } : v));
  const setMembers = (fn: (m: RoomMember[]) => RoomMember[]) => setInfo((v) => (v ? { ...v, members: fn(v.members) } : v));
  useSocketEvent<Msg & { roomId: string; clientMsgKey?: string }>('message:new', (p) => {
    if (!mine(p)) return;
    if (p.sendUserId === live.current.myId && p.clientMsgKey) setPending((l) => l.filter((x) => x.key !== p.clientMsgKey));
    else if (live.current.away && p.sendUserId !== live.current.myId) setBelow((n) => n + 1);
    setMessages((prev) => mergeMessages(prev, [p]));
  });
  useSocketEvent<{ roomId: string; userId: string; lastReadMsgId: string }>('message:read', (p) => { if (mine(p)) setMembers((l) => l.map((m) => (m.userId === p.userId && (!m.lastReadMsgId || m.lastReadMsgId < p.lastReadMsgId) ? { ...m, lastReadMsgId: p.lastReadMsgId } : m))); });
  useSocketEvent<{ roomId: string; userId: string; dispNm: string; roomNickNm: string | null }>('member:updated', (p) => {
    if (!mine(p)) return;
    setMembers((l) => l.map((m) => (m.userId === p.userId ? { ...m, dispNm: p.dispNm, roomNickNm: p.roomNickNm } : m)));
    setMessages((l) => l.map((m) => (m.sendUserId === p.userId ? { ...m, sendDispNm: p.dispNm } : m)));
  });
  useSocketEvent<{ roomId: string; userIds: string[]; newOwnerUserId: string | null }>('room:member-left', (p) => {
    if (!mine(p)) return;
    if (p.userIds.includes(live.current.myId)) { leftRef.current(); return; }
    if (p.newOwnerUserId === live.current.myId) setRoom((r) => ({ ...r, myRoomRoleCd: 'OWNER' }));
    setMembers((l) => l.filter((m) => !p.userIds.includes(m.userId)).map((m) => (m.userId === p.newOwnerUserId ? { ...m, roomRoleCd: 'OWNER' } : m)));
  });
  useSocketEvent<{ roomId: string }>('room:closed', (p) => { if (mine(p)) setRoom((r) => ({ ...r, closedYn: 'Y', canSendYn: 'N', lockReasonCd: 'ROOM_CLOSED', canLeaveYn: 'N' })); });
  useSocketEvent<{ roomId: string; roomNm: string }>('room:renamed', (p) => { if (mine(p)) setRoom((r) => ({ ...r, roomNm: p.roomNm })); });
  useSocketEvent<{ roomId: string; summary: Summary; task: (Partial<TaskCard> & { taskId: string }) | null }>('task:changed', (p) => {
    if (!mine(p)) return;
    if (p.summary) setInfo((v) => (v ? { ...v, summary: p.summary } : v));
    if (p.task) setMessages((l) => l.map((m) => (m.task && m.task.taskId === p.task?.taskId ? { ...m, task: { ...m.task, ...p.task } } : m)));
    setTaskSeq((n) => n + 1);
  });
  useSocketEvent(['friend:accepted', 'friend:removed', 'friend:changed', 'room:member-joined'], () => { fetchRoom(roomId).then((d) => setInfo((v) => (v ? { ...v, room: d.room, members: d.members } : v))).catch(() => {}); });

  const leftRef = useRef(() => {});
  leftRef.current = () => { setShowInfo(false); setTimeout(() => navigation.popToTop(), 0); };

  // ── 보내기 ──
  const fail = (key: string, why: string) => setPending((l) => l.map((x) => (x.key === key ? { ...x, failed: why } : x)));
  const send = async (item: Pending, again: boolean) => {
    setPending((l) => (again ? l.map((x) => (x.key === item.key ? { ...x, failed: null } : x)) : [...l, item]));
    // 답을 못 받았던 글은 실제로는 저장됐을 수 있어, 먼저 확인하고 없을 때만 다시 보냄
    const arrived = async () => sentAlready([...live.current.messages, ...(await catchUp())], item, live.current.myId);
    const drop = () => setPending((l) => l.filter((x) => x.key !== item.key));
    try {
      if (again && (await arrived())) { drop(); return; }
      const a = await emitWithAck<{ msgId: string; regDt: string }>('message:send', { roomId, msgCn: item.msgCn, clientMsgKey: item.key });
      if (a.ok) {
        drop();
        setMessages((prev) => mergeMessages(prev, [{ msgId: a.data.msgId, sendUserId: live.current.myId, sendDispNm: null, msgTypeCd: 'TEXT', msgCn: item.msgCn, regDt: a.data.regDt }]));
        return;
      }
      if (a.reason && a.reason in LOCK) setRoom((r) => ({ ...r, canSendYn: 'N', lockReasonCd: a.reason as LockCd }));
      if (a.error === 'TIMEOUT' && (await arrived())) { drop(); return; }
      fail(item.key, a.message);
    } catch (e) { fail(item.key, errorText(e)); }
  };
  const submit = () => {
    const msgCn = text.trimEnd();
    if (!msgCn.trim()) return;
    if (count(msgCn) > MSG_MAX) { toast.show(`메시지는 ${MSG_MAX}자 이하로 입력해 주세요`); return; }
    setText('');
    toBottom();
    void send({ key: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`, msgCn, afterMsgId: live.current.messages.at(-1)?.msgId ?? '', failed: null }, false);
  };
  const toBottom = () => { setBelow(0); setAway(false); list.current?.scrollToOffset({ offset: 0, animated: true }); };
  const older = async () => {
    const first = messages[0]?.msgId;
    if (!hasMore || !first || live.current.older) return;
    live.current.older = true;
    try { const d = await fetchMessages(roomId, { beforeMsgId: first }); setMessages((prev) => mergeMessages(prev, d.messages)); setHasMore(d.hasMore); } catch (e) { toast.show(errorText(e)); } finally { live.current.older = false; }
  };

  const lines = useMemo(() => toLines(messages, pending, info?.me.userId ?? ''), [messages, pending, info?.me.userId]);
  const room = info?.room;
  if (showInfo && info) return <RoomInfoView navigation={navigation} info={info} taskSeq={taskSeq} onBack={() => setShowInfo(false)} onLeft={leftRef.current} onNick={(n) => setInfo((v) => (v ? { ...v, me: { ...v.me, roomNickNm: n } } : v))} />;
  const ask = info?.members.find(canAsk);
  const unreadOf = (m: Msg) => info?.members.filter((u) => u.userId !== m.sendUserId && (!u.lastReadMsgId || u.lastReadMsgId < m.msgId)).length ?? 0;
  const nameOf = (m: Msg) => m.sendDispNm || info?.members.find((u) => u.userId === m.sendUserId)?.dispNm || '알 수 없음';

  const footer = !room ? undefined : room.canSendYn === 'Y' ? (
    <View style={s.inputRow}>
      <IconButton label="일정 올리기" onPress={() => navigation.navigate('A_Dawon_TSK_SHR_REG_010000', { roomId })}><IconCalendarPlus size={24} color={color.text60} /></IconButton>
      <TextInput
        value={text} onChangeText={setText} multiline placeholder="메시지" placeholderTextColor={color.text40} cursorColor={color.primary} selectionColor={color.primary40} accessibilityLabel="메시지 입력" maxFontSizeMultiplier={size.fontScaleMax} underlineColorAndroid="transparent" style={s.input}
      />
      <IconButton label="보내기" disabled={!text.trim()} onPress={submit}><View style={s.send}><IconSend size={22} color={color.card} /></View></IconButton>
    </View>
  ) : (
    <View style={s.lock}>
      <AppText kind="sub" center>{LOCK[room.lockReasonCd ?? 'ROOM_CLOSED']}</AppText>
      {room.lockReasonCd === 'NOT_FRIEND' && ask && <Button small kind="text" label="친구 요청" onPress={() => navigation.navigate('A_Dawon_MBR_FRD_REG_030100', { target: { roomId, userId: ask.userId, dispNm: ask.dispNm } })} />}
    </View>
  );
  return (
    <Screen
      title={room?.roomNm ?? route.params.roomNm ?? '대화'} onBack={() => navigation.goBack()} scroll={false} flush footer={footer}
      right={room ? <IconButton label="대화방 정보" onPress={() => setShowInfo(true)}><IconMenu2 size={24} color={color.text} /></IconButton> : null}
      top={info && online && !connected ? <AppText kind="sub" center style={s.band} accessibilityLiveRegion="polite">다시 연결하는 중…</AppText> : null}
    >
      {!info ? (error ? <Empty symbol="noWay" title={error} action={{ label: '다시 불러오기', onPress: load }} /> : <ActivityIndicator color={color.primary} style={{ marginTop: space[8] }} />) : (
        <>
          <FlatList
            ref={list} inverted data={lines} keyExtractor={(l) => l.key} style={{ flex: 1 }} contentContainerStyle={s.list} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag"
            maintainVisibleContentPosition={{ minIndexForVisible: 0, autoscrollToTopThreshold: 60 }} onEndReached={older} onEndReachedThreshold={0.5} scrollEventThrottle={100}
            onScroll={(e) => { const up = e.nativeEvent.contentOffset.y > 80; if (up !== away) { setAway(up); if (!up) setBelow(0); } }}
            ListFooterComponent={hasMore ? <ActivityIndicator color={color.primary} style={{ margin: space[4] }} /> : undefined}
            renderItem={({ item }) => <LineView line={item} nameOf={nameOf} unreadOf={unreadOf} oneToOne={room?.oneToOneYn === 'Y'} onTask={(taskId) => navigation.navigate('A_Dawon_TSK_STS_REG_010200', { taskId })} onRetry={(p) => void send(p, true)} onDrop={(p) => setPending((l) => l.filter((x) => x.key !== p.key))} />}
          />
          {!lines.length && <View style={s.first} pointerEvents="none"><AppText tone="text60" center>첫 메시지를 보내 보세요</AppText></View>}
          {away && (
            <Pressable onPress={toBottom} style={s.jump} accessibilityRole="button" accessibilityLabel={below ? `새 메시지 ${below}개, 맨 아래로` : '맨 아래로'}>
              <IconArrowDown size={20} color={color.text} />{below > 0 && <AppText kind="sub">새 메시지 {below}</AppText>}
            </Pressable>
          )}
        </>
      )}
    </Screen>
  );
}

type LineProps = { line: Line; oneToOne: boolean; nameOf: (m: Msg) => string; unreadOf: (m: Msg) => number; onRetry: (p: Pending) => void; onDrop: (p: Pending) => void; onTask: (taskId: string) => void };
function LineView({ line, oneToOne, nameOf, unreadOf, onRetry, onDrop, onTask }: LineProps) {
  if (line.type === 'date') return <AppText kind="micro" tone="text60" center style={s.date}>{dateLabel(line.date)}</AppText>;
  if (line.type === 'pending') {
    const p = line.pending;
    return (
      <View style={[s.mine, { marginTop: space[1] }]}>
        <View style={[s.bubble, s.bubbleMe, { opacity: 0.6 }]}><AppText tone="card">{p.msgCn}</AppText></View>
        {p.failed === null ? <AppText kind="micro" tone="text60">보내는 중</AppText> : (
          <>
            <AppText kind="sub" tone="alert" style={{ textAlign: 'right' }} accessibilityLiveRegion="polite">{p.failed}</AppText>
            <View style={{ flexDirection: 'row' }}><Button small kind="text" label="다시 보내기" onPress={() => onRetry(p)} /><Button small kind="dangerText" label="지우기" onPress={() => onDrop(p)} /></View>
          </>
        )}
      </View>
    );
  }
  const { msg: m, me, head, tail } = line;
  if (m.msgTypeCd === 'SYSTEM') return <AppText kind="sub" tone="text60" center style={s.system}>{m.msgCn}</AppText>;
  const unread = unreadOf(m);
  const body = m.task ? <TaskBubble task={m.task} onPress={onTask} /> : (
    <View style={[s.bubble, me ? s.bubbleMe : s.bubbleOther]}><AppText tone={me ? 'card' : 'text'} selectable>{m.msgTypeCd === 'FILE' ? '파일은 웹에서 볼 수 있습니다' : m.msgCn}</AppText></View>
  );
  const side = (unread > 0 || tail) && (
    <View style={{ alignItems: me ? 'flex-end' : 'flex-start' }}>
      {unread > 0 && <AppText kind="micro" tone="primary" maxFontSizeMultiplier={1.3} accessibilityLabel={`안 읽은 사람 ${unread}명`}>{unread}</AppText>}
      {tail && <AppText kind="micro" tone="text60" maxFontSizeMultiplier={1.3}>{clock(m.regDt)}</AppText>}
    </View>
  );
  return (
    <View style={{ marginTop: head ? space[3] : space[1] }}>
      {head && !me && (!oneToOne || m.adminYn === 'Y') && <AppText kind="sub" tone="text60" style={{ marginBottom: 2 }}>{m.adminYn === 'Y' ? '공간다원 관리자' : nameOf(m)}</AppText>}
      <View style={[s.line, me && { justifyContent: 'flex-end' }]}>{me && side}{body}{!me && side}</View>
    </View>
  );
}
function TaskBubble({ task, onPress }: { task: TaskCard; onPress: (taskId: string) => void }) {
  if (task.cancelYn === 'Y') return <View style={[s.bubble, s.bubbleOther]}><AppText kind="sub" tone="text60">취소된 {TYPE_NM[task.taskTypeCd] ?? '일정'} · {task.taskTitle}</AppText></View>;
  return (
    <Pressable onPress={() => onPress(task.taskId)} accessibilityRole="button" android_ripple={{ color: color.text10 }} style={[s.bubble, s.bubbleOther, s.task]}>
      <View style={s.chips}><AppText kind="micro" tone="text60">{TYPE_NM[task.taskTypeCd] ?? '일정'}</AppText><StsChip sts={task.taskStsCd} /></View>
      <AppText kind="strong">{task.taskTitle}</AppText>
      <AppText kind="sub" tone="text60">{period(task.startDt, task.dueDt, task.allDayYn)}</AppText>
      <AppText kind="sub" tone="primary">자세히 보기</AppText>
    </Pressable>
  );
}

/** 대화방 정보 — 참여자와 할 일 */
function RoomInfoView({ navigation, info, taskSeq, onBack, onLeft, onNick }: { navigation: P['navigation']; info: Info; taskSeq: number; onBack: () => void; onLeft: () => void; onNick: (n: string | null) => void }) {
  const { room, me, members, summary } = info;
  const toast = useToast();
  const [tab, setTab] = useState<'people' | 'tasks'>('people');
  const [tasks, setTasks] = useState<TaskRow[] | null>(null);
  const [taskError, setTaskError] = useState<string | null>(null);
  const [edit, setEdit] = useState<'nick' | 'name' | null>(null);
  const [value, setValue] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [ask, setAsk] = useState<Ask | null>(null);
  useEffect(() => {
    if (tab !== 'tasks') return undefined;
    let stop = false;
    fetchTasks(room.roomId).then((r) => { if (!stop) { setTasks(r.tasks); setTaskError(null); } }).catch((e) => { if (!stop) setTaskError(errorText(e)); });
    return () => { stop = true; };
  }, [tab, taskSeq, room.roomId]);
  const startEdit = (k: 'nick' | 'name') => { setValue(k === 'nick' ? me.roomNickNm ?? '' : room.roomNm); setError(null); setEdit(k); };
  const save = async () => {
    setBusy(true); setError(null);
    try {
      if (edit === 'nick') { const n = value.trim() || null; await putNick({ roomId: room.roomId, roomNickNm: n }); onNick(n); toast.show('대화명을 저장했습니다'); } else { await putRoomName(room.roomId, value.trim()); toast.show('방 이름을 바꿨습니다'); }
      setEdit(null);
    } catch (e) { setError(errorText(e)); } finally { setBusy(false); }
  };
  const canRename = room.myRoomRoleCd === 'OWNER' && room.oneToOneYn === 'N' && room.closedYn === 'N' && ['GROUP', 'STAFF'].includes(room.roomTypeCd);
  const myName = me.roomNickNm || me.nickNm || me.userNm;
  return (
    <Screen title="대화방 정보" onBack={onBack} footer={tab === 'tasks' && room.canSendYn === 'Y' ? <Button label="일정 올리기" onPress={() => navigation.navigate('A_Dawon_TSK_SHR_REG_010000', { roomId: room.roomId })} /> : undefined} top={<Segments value={tab} onChange={setTab} items={[{ key: 'people', label: `참여자 ${members.length}` }, { key: 'tasks', label: '할 일' }]} />}>
      {tab === 'people' ? (
        <>
          <Card>
            <LinkRow label="내 대화명" sub={`${myName} · 이 방에서만 쓰는 이름`} onPress={() => startEdit('nick')} last={!canRename} />
            {canRename && <LinkRow label="방 이름" sub={room.roomNm} onPress={() => startEdit('name')} last />}
          </Card>
          <Card>
            {members.map((m) => (
              <PersonRow
                key={m.userId} name={m.dispNm} sub={me.staffYn === 'Y' && m.userNm && m.userNm !== m.dispNm ? `실명 ${m.userNm}` : null}
                marks={<>{m.meYn === 'Y' && <Badge text="나" tone="mute" />}{m.roomRoleCd === 'OWNER' && room.oneToOneYn === 'N' && <Badge text="방장" tone="line" />}{m.staffYn === 'Y' && <Badge text="직원" tone="dark" />}</>}
                right={canAsk(m) ? <Button small kind="text" label="친구 요청" onPress={() => navigation.navigate('A_Dawon_MBR_FRD_REG_030100', { target: { roomId: room.roomId, userId: m.userId, dispNm: m.dispNm } })} /> : null}
              />
            ))}
          </Card>
          {room.canLeaveYn === 'Y' && <Button kind="dangerText" label="대화방 나가기" onPress={() => setAsk({ title: '대화방에서 나갈까요?', text: '나가면 대화 목록에서 사라지고 지난 대화를 볼 수 없습니다.', label: '나가기', danger: true, run: async () => { await putLeave(room.roomId); toast.show('대화방을 나갔습니다'); onLeft(); } })} />}
        </>
      ) : (
        <>
          <View style={s.chips}>
            {summary.incompleteCnt > 0 && <StsChip sts="INCOMPLETE" count={summary.incompleteCnt} />}
            <StsChip sts="DONE" count={summary.doneCnt} /><StsChip sts="DELAYED" count={summary.delayedCnt} /><StsChip sts="PENDING" count={summary.pendingCnt} />
            {summary.incompleteCnt === 0 && <StsChip sts="INCOMPLETE" count={0} />}
          </View>
          <Card>
            <LinkRow label="현황" sub="사람별로 얼마나 했는지" onPress={() => navigation.navigate('A_Dawon_TSK_STS_DSH_020000', { roomId: room.roomId })} />
            <LinkRow label="달력" sub="이 대화방의 일정" onPress={() => navigation.navigate('A_Dawon_TSK_CAL_LST_040000', { roomId: room.roomId })} last={room.oneToOneYn === 'Y'} />
            {room.oneToOneYn === 'N' && <LinkRow label="팀" sub="팀원을 묶어 일정을 나눔" onPress={() => navigation.navigate('A_Dawon_TSK_TEM_REG_030000', { roomId: room.roomId })} last />}
          </Card>
          <ErrorBox text={taskError} />
          {!tasks && !taskError && <ActivityIndicator color={color.primary} />}
          {tasks && !tasks.length && <Empty symbol="noTalk" title="등록한 일정이 없어요" />}
          {tasks?.map((t) => (
            <Pressable key={t.taskId} onPress={() => navigation.navigate('A_Dawon_TSK_STS_REG_010200', { taskId: t.taskId })} accessibilityRole="button" android_ripple={{ color: color.text10 }} style={[s.taskRow, t.soonYn === 'Y' && { borderColor: color.warn }]}>
              <View style={s.chips}><AppText kind="micro" tone="text60">{[TYPE_NM[t.taskTypeCd] ?? '일정', t.teamNm].filter(Boolean).join(' · ')}</AppText><StsChip sts={t.taskStsCd} /></View>
              <AppText kind="strong">{t.taskTitle}</AppText>
              <AppText kind="sub" tone="text60">{period(t.startDt, t.dueDt, t.allDayYn)}</AppText>
            </Pressable>
          ))}
        </>
      )}
      <Sheet open={Boolean(edit)} title={edit === 'nick' ? '내 대화명' : '방 이름'} onClose={() => setEdit(null)} footer={<><Button label="저장" busy={busy} disabled={edit === 'name' && !value.trim()} onPress={save} /><Button kind="text" label="취소" onPress={() => setEdit(null)} /></>}>
        <Field label={edit === 'nick' ? '이 방에서 쓸 대화명' : '방 이름'} hint={edit === 'nick' ? '비우면 기본 대화명이나 이름으로 보입니다' : undefined} value={value} onChangeText={setValue} maxLength={edit === 'nick' ? 20 : 100} autoFocus />
        <ErrorBox text={error} />
      </Sheet>
      <Confirm ask={ask} onClose={() => setAsk(null)} />
    </Screen>
  );
}
const s = StyleSheet.create({
  list: { paddingHorizontal: space[3], paddingVertical: space[3], width: '100%', maxWidth: 720, alignSelf: 'center' },
  band: { backgroundColor: color.primary10, paddingVertical: space[1] },
  date: { marginVertical: space[4] },
  system: { marginVertical: space[2], paddingHorizontal: space[4] },
  line: { flexDirection: 'row', alignItems: 'flex-end', gap: space[1] + 2 },
  mine: { alignItems: 'flex-end', gap: 2 },
  bubble: { maxWidth: '78%', borderRadius: 18, paddingHorizontal: space[3] + 2, paddingVertical: space[2] + 1 },
  bubbleMe: { backgroundColor: color.primary },
  bubbleOther: { backgroundColor: color.card, borderWidth: 1, borderColor: color.border },
  task: { minWidth: 200, gap: space[1] },
  taskRow: { backgroundColor: color.card, borderWidth: 1, borderColor: color.border, borderRadius: size.radiusCard, padding: space[4], gap: space[1] },
  chips: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: space[2] },
  inputRow: { flexDirection: 'row', alignItems: 'flex-end', gap: space[1] },
  input: { ...type.body, lineHeight: undefined, color: color.text, flex: 1, minHeight: size.touch, maxHeight: 132, backgroundColor: color.card, borderWidth: 1, borderColor: color.border, borderRadius: 24, paddingHorizontal: space[4], paddingVertical: space[3], outlineWidth: 0 },
  send: { width: 44, height: 44, borderRadius: 22, backgroundColor: color.primary, alignItems: 'center', justifyContent: 'center' },
  lock: { backgroundColor: color.text10, borderRadius: size.radiusButton, padding: space[3], alignItems: 'center' },
  first: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  jump: { position: 'absolute', right: space[4], bottom: space[3], minWidth: size.touch, minHeight: size.touch, borderRadius: 24, paddingHorizontal: space[3], flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space[1], backgroundColor: color.card, borderWidth: 1, borderColor: color.border },
});
