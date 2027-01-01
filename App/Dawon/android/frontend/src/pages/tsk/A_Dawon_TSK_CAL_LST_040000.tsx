// A_Dawon_TSK_CAL_LST_040000 — 팀 일정 달력 (안드로이드, 아래 탭 "일정" / 대화방에서 열면 그 방만)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_TSK_CAL_LST_040000 (팀 일정 달력).md
// 작은 화면이라 달은 점으로 표시하고 고른 날의 일정을 아래 목록으로, 주는 날짜 줄과 고른 날의 시간표로 보여 줍니다.
import { useMemo, useRef, useState } from 'react';
import { ActivityIndicator, PanResponder, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { AppText } from '../../components/AppText';
import { Button } from '../../components/Button';
import { IconButton } from '../../components/IconButton';
import { IconAdjustmentsHorizontal, IconChevronLeft, IconChevronRight, IconPlus } from '../../components/icons';
import { CheckRow, ErrorBox, LinkRow } from '../../components/Parts';
import { NoticeBell } from '../../components/NoticeBell';
import { Screen } from '../../components/Screen';
import { Sheet } from '../../components/Sheet';
import { stsColor, StsChip, TYPE_NM } from '../../components/TaskParts';
import { fetchCalendar, type CalFilter, type CalTask } from '../../api/A_Dawon_TSK_CAL_LST_040000.api';
import { addDays, addMonths, dayText, endOf, isSoon, isTimed, layoutDay, monthDays, onDay, startOf, timeOn, todayKst, WEEK, weekDays } from '../../lib/task';
import { useLoad } from '../../lib/useLoad';
import { useTaskEvents } from '../../lib/useTaskEvents';
import type { ScreenProps } from '../../navigation/types';
import { color, size, space } from '../../styles/tokens';

const HOUR = 56; // 한 시간 높이
const NONE: CalFilter = { roomId: '', teamId: '', taskStsCd: '', myYn: '' };

export default function A_Dawon_TSK_CAL_LST_040000({ navigation, route }: ScreenProps<'A_Dawon_TSK_CAL_LST_040000'>) {
  const inTab = (route.name as string) === 'tasks';
  const [view, setView] = useState<'MONTH' | 'WEEK'>('MONTH');
  const [day, setDay] = useState(todayKst());
  const [filter, setFilter] = useState<CalFilter>({ ...NONE, roomId: route.params?.roomId ?? '', taskStsCd: route.params?.taskStsCd ?? '' });
  const [sheet, setSheet] = useState<'filter' | 'room' | null>(null);
  const range = view === 'MONTH' ? day.slice(0, 7) : weekDays(day)[0] ?? day; // 같은 달·주 안에서 날을 고를 때는 다시 읽지 않음
  const { data, error, reload } = useLoad(() => fetchCalendar(view, day, filter), [view, range, filter]);
  useTaskEvents(() => { void reload(); }, filter.roomId || undefined);

  const days = useMemo(() => (view === 'MONTH' ? monthDays(day) : weekDays(day)), [view, day]);
  const tasks = data?.tasks ?? [];
  const today = todayKst();
  const list = tasks.filter((t) => onDay(t, day)).sort((a, b) => Number(isTimed(a)) - Number(isTimed(b)) || startOf(a).localeCompare(startOf(b)));
  const move = (n: number) => setDay((d) => (view === 'MONTH' ? addMonths(d, n) : addDays(d, n * 7)));
  const moveRef = useRef(move);
  moveRef.current = move;
  // 옆으로 밀면 앞뒤 달·주로
  const pan = useRef(PanResponder.create({
    onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 24 && Math.abs(g.dx) > Math.abs(g.dy) * 2,
    onPanResponderRelease: (_, g) => { if (Math.abs(g.dx) > 48) moveRef.current(g.dx < 0 ? 1 : -1); },
  })).current;
  const room = data?.rooms.find((r) => r.roomId === filter.roomId);
  const open = (t: CalTask) => navigation.navigate('A_Dawon_TSK_STS_REG_010200', { taskId: t.taskId });
  const add = (roomId: string) => { setSheet(null); navigation.navigate('A_Dawon_TSK_SHR_REG_010000', { roomId, date: day }); };
  const set = (p: Partial<CalFilter>) => setFilter((f) => ({ ...f, ...p }));
  const marks = [room?.roomNm, data?.teams.find((t) => t.teamId === filter.teamId)?.teamNm, data?.statuses.find((s) => s.dtlCd === filter.taskStsCd)?.dtlNm, filter.myYn && '내 일정만'].filter(Boolean);

  return (
    <Screen
      title={inTab ? '일정' : '달력'} inTab={inTab} onBack={inTab ? undefined : () => navigation.goBack()} scroll={false} flush
      right={<><IconButton label={marks.length ? `골라 보기, 지금 ${marks.join(', ')}` : '골라 보기'} onPress={() => setSheet('filter')}><View><IconAdjustmentsHorizontal size={24} color={marks.length ? color.primary : color.text} /></View></IconButton><IconButton label="일정 등록" onPress={() => (filter.roomId ? add(filter.roomId) : setSheet('room'))}><IconPlus size={24} color={color.text} /></IconButton>{inTab && <NoticeBell />}</>}
    >
      <View style={s.bar}>
        <IconButton label={view === 'MONTH' ? '지난달' : '지난주'} onPress={() => move(-1)}><IconChevronLeft size={22} color={color.text} /></IconButton>
        <AppText kind="strong" accessibilityLiveRegion="polite" center style={{ flexShrink: 1 }}>{day.slice(0, 4)}년 {Number(day.slice(5, 7))}월</AppText>
        <IconButton label={view === 'MONTH' ? '다음 달' : '다음 주'} onPress={() => move(1)}><IconChevronRight size={22} color={color.text} /></IconButton>
        <View style={{ flex: 1 }} />
        {day !== today && <Button small kind="text" label="오늘" onPress={() => setDay(today)} style={{ paddingHorizontal: space[2] }} />}
        <View style={s.seg} accessibilityRole="tablist">
          {(['MONTH', 'WEEK'] as const).map((v) => <Pressable key={v} onPress={() => setView(v)} accessibilityRole="tab" accessibilityLabel={v === 'MONTH' ? '달 보기' : '주 보기'} accessibilityState={{ selected: view === v }} style={[s.segOne, view === v && s.segOn]}><AppText kind="sub" tone={view === v ? 'card' : 'text60'}>{v === 'MONTH' ? '달' : '주'}</AppText></Pressable>)}
        </View>
      </View>
      {marks.length > 0 && inTab && <Pressable onPress={() => setFilter(NONE)} style={s.marks} accessibilityRole="button" accessibilityLabel={`${marks.join(', ')}만 보는 중. 모두 보기`}><AppText kind="sub" tone="primary" numberOfLines={1} style={{ flex: 1 }}>{marks.join(' · ')}</AppText><AppText kind="sub" tone="text60">모두 보기</AppText></Pressable>}

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: space[6] }}>
      <View {...pan.panHandlers} style={s.grid}>
        {WEEK.map((w) => <AppText key={w} kind="micro" tone="text60" center style={s.cell} maxFontSizeMultiplier={1.3}>{w}</AppText>)}
        {days.map((d) => {
          const own = tasks.filter((t) => onDay(t, d));
          const on = d === day;
          return (
            <Pressable key={d} onPress={() => setDay(d)} accessibilityRole="button" accessibilityLabel={`${dayText(d)}, 일정 ${own.length}개`} accessibilityState={{ selected: on }} style={[s.cell, s.day]}>
              <View style={[s.no, d === today && s.today, on && s.noOn]}><AppText kind={on || d === today ? 'strong' : 'body'} tone={on ? 'card' : d === today ? 'primary' : view === 'MONTH' && d.slice(0, 7) !== day.slice(0, 7) ? 'text40' : 'text'} maxFontSizeMultiplier={1.2}>{Number(d.slice(8))}</AppText></View>
              <View style={s.dots}>{own.slice(0, 3).map((t) => <View key={t.taskId} style={[s.dot, { backgroundColor: stsColor(t.taskStsCd) }, t.taskStsCd === 'DONE' && { opacity: 0.5 }]} />)}</View>
            </Pressable>
          );
        })}
      </View>

      <View style={s.dayHead}><AppText kind="strong">{dayText(day)}</AppText><AppText kind="sub" tone="text60">{data ? `일정 ${list.length}개` : ''}</AppText></View>
      <View style={s.body}>
        <ErrorBox text={error} />
        {error && !data && <Button kind="secondary" label="다시 불러오기" onPress={reload} />}
        {!data && !error && <ActivityIndicator color={color.primary} style={{ marginTop: space[4] }} />}
        {data?.overYn === 'Y' && <AppText kind="sub" tone="alert">일정이 많아 500개까지만 보입니다. 골라 보기로 좁혀 주세요.</AppText>}
        {data && !list.length && <AppText tone="text60" center style={{ paddingVertical: space[6] }}>이날은 일정이 없습니다</AppText>}
        {(view === 'MONTH' ? list : list.filter((t) => !isTimed(t))).map((t) => <TaskRow key={t.taskId} t={t} day={day} showRoom={!filter.roomId} onPress={() => open(t)} />)}
        {view === 'WEEK' && data && list.some(isTimed) && <TimeTable tasks={list.filter(isTimed)} showRoom={!filter.roomId} onOpen={open} />}
      </View>
      </ScrollView>

      <Sheet open={sheet === 'filter'} title="골라 보기" tall onClose={() => setSheet(null)} footer={<Button label="보기" onPress={() => setSheet(null)} />}>
        <View style={{ gap: space[4] }}>
          {inTab && (
            <View>
              <AppText kind="sub" tone="text60">대화방</AppText>
              <CheckRow one label="내 모든 일정" checked={!filter.roomId} onToggle={() => set({ roomId: '', teamId: '', myYn: '' })} />
              {data?.rooms.map((r) => <CheckRow one key={r.roomId} label={r.roomNm} checked={filter.roomId === r.roomId} onToggle={() => set({ roomId: r.roomId, teamId: '' })} />)}
            </View>
          )}
          {filter.roomId !== '' && <CheckRow label="내 일정만" checked={filter.myYn === 'Y'} onToggle={() => set({ myYn: filter.myYn ? '' : 'Y' })} />}
          {data && data.teams.length > 0 && (
            <View>
              <AppText kind="sub" tone="text60">팀</AppText>
              <CheckRow one label="모든 팀" checked={!filter.teamId} onToggle={() => set({ teamId: '' })} />
              {data.teams.map((t) => <CheckRow one key={t.teamId} label={t.teamNm} checked={filter.teamId === t.teamId} onToggle={() => set({ teamId: t.teamId })} />)}
            </View>
          )}
          <View>
            <AppText kind="sub" tone="text60">상태</AppText>
            <CheckRow one label="모든 상태" checked={!filter.taskStsCd} onToggle={() => set({ taskStsCd: '' })} />
            {data?.statuses.map((x) => <CheckRow one key={x.dtlCd} label={x.dtlNm} checked={filter.taskStsCd === x.dtlCd} onToggle={() => set({ taskStsCd: x.dtlCd })} />)}
          </View>
        </View>
      </Sheet>
      <Sheet open={sheet === 'room'} title="어느 대화방에 올릴까요?" onClose={() => setSheet(null)}>
        {data && !data.rooms.length && <View style={{ gap: space[3] }}><AppText tone="text60">일정은 대화방 사람들과 함께 봅니다. 먼저 대화를 시작해 주세요.</AppText><Button label="새 대화" onPress={() => { setSheet(null); navigation.navigate('A_Dawon_CHT_ROM_REG_010100'); }} /></View>}
        {data?.rooms.map((r, i) => <LinkRow key={r.roomId} label={r.roomNm} onPress={() => add(r.roomId)} last={i === data.rooms.length - 1} />)}
      </Sheet>
    </Screen>
  );
}

/** 일정 한 줄 — 왼쪽 상태 색, 시각, 제목, 어느 방, 내가 할 일 */
function TaskRow({ t, day, showRoom, onPress }: { t: CalTask; day: string; showRoom: boolean; onPress: () => void }) {
  const wait = t.myConfirmStsCd === 'WAIT';
  return (
    <Pressable onPress={onPress} accessibilityRole="button" android_ripple={{ color: color.text10 }} style={[s.task, isSoon(t) && { borderColor: color.warn }, wait && { borderStyle: 'dashed', borderColor: color.text40 }]}>
      <View style={[s.edge, { backgroundColor: stsColor(t.taskStsCd) }]} />
      <View style={{ flex: 1, gap: 2 }}>
        <View style={s.taskTop}><AppText kind="micro" tone="text60">{timeOn(t, day)} · {TYPE_NM[t.taskTypeCd] ?? '일정'}</AppText><StsChip sts={t.taskStsCd} /></View>
        <AppText kind="strong" numberOfLines={2} style={t.taskStsCd === 'DONE' ? { textDecorationLine: 'line-through' } : undefined}>{t.taskTitle}</AppText>
        <AppText kind="sub" tone="text60" numberOfLines={1}>{[showRoom && t.roomNm, t.teamNm, `참석 ${t.acceptCnt}/${t.mbrCnt}`].filter(Boolean).join(' · ')}</AppText>
        {wait && <AppText kind="sub" tone="primary">참석 여부를 알려 주세요</AppText>}
      </View>
    </Pressable>
  );
}

/** 고른 날의 시간표 — 일정이 있는 시간 앞뒤로 한 시간씩만 그림 */
function TimeTable({ tasks, showRoom, onOpen }: { tasks: CalTask[]; showRoom: boolean; onOpen: (t: CalTask) => void }) {
  const blocks = layoutDay(tasks);
  const from = Math.max(0, Math.floor(Math.min(...blocks.map((b) => b.top)) / 60) - 1);
  const to = Math.min(24, Math.ceil(Math.max(...blocks.map((b) => b.top + b.height)) / 60) + 1);
  return (
    <View style={{ height: (to - from) * HOUR, marginTop: space[2] }}>
      {Array.from({ length: to - from }, (_, i) => <View key={i} style={[s.hour, { top: i * HOUR }]}><AppText kind="micro" tone="text60" style={s.hourNo} maxFontSizeMultiplier={1.2}>{String(from + i).padStart(2, '0')}:00</AppText></View>)}
      <View style={s.blocks}>
        {blocks.map(({ task: t, top, height, lane, lanes }) => (
          <Pressable
            key={t.taskId} onPress={() => onOpen(t)} accessibilityRole="button" accessibilityLabel={`${startOf(t).slice(11, 16)}부터 ${endOf(t).slice(11, 16)}까지 ${t.taskTitle}`}
            style={[s.block, { top: ((top - from * 60) / 60) * HOUR, height: (height / 60) * HOUR - 2, left: `${(lane / lanes) * 100}%`, width: `${100 / lanes}%`, borderLeftColor: stsColor(t.taskStsCd) }, t.myConfirmStsCd === 'WAIT' && { borderStyle: 'dashed', borderColor: color.text40 }]}
          >
            <AppText kind="sub" numberOfLines={height >= 60 ? 2 : 1} maxFontSizeMultiplier={1.3}>{t.taskTitle}</AppText>
            {height >= 90 && <AppText kind="micro" tone="text60" numberOfLines={1} maxFontSizeMultiplier={1.3}>{[`${startOf(t).slice(11, 16)}~${endOf(t).slice(11, 16)}`, showRoom && t.roomNm].filter(Boolean).join(' · ')}</AppText>}
          </Pressable>
        ))}
      </View>
    </View>
  );
}
const s = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', paddingLeft: space[1], paddingRight: space[3] },
  seg: { flexDirection: 'row', borderWidth: 1, borderColor: color.border, borderRadius: 999, backgroundColor: color.card, overflow: 'hidden' },
  segOne: { minWidth: 44, minHeight: 36, alignItems: 'center', justifyContent: 'center', borderRadius: 999 },
  segOn: { backgroundColor: color.primary },
  marks: { minHeight: size.touch, flexDirection: 'row', alignItems: 'center', gap: space[2], paddingHorizontal: space[4], backgroundColor: color.primary10 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', width: '100%', maxWidth: size.maxWidth, alignSelf: 'center', paddingHorizontal: space[2] },
  cell: { width: `${100 / 7}%` },
  day: { alignItems: 'center', minHeight: size.touch, justifyContent: 'center' },
  no: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  today: { borderWidth: 1, borderColor: color.primary },
  noOn: { backgroundColor: color.primary },
  dots: { flexDirection: 'row', gap: 3, height: 8, alignItems: 'center' },
  dot: { width: 6, height: 6, borderRadius: 3 },
  dayHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: space[4], paddingVertical: space[2], borderTopWidth: 1, borderTopColor: color.border },
  body: { paddingHorizontal: space[4], gap: space[2], width: '100%', maxWidth: size.maxWidth, alignSelf: 'center' },
  task: { flexDirection: 'row', gap: space[3], backgroundColor: color.card, borderWidth: 1, borderColor: color.border, borderRadius: size.radiusCard, padding: space[3], overflow: 'hidden' },
  edge: { width: 3, borderRadius: 2 },
  taskTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space[2], flexWrap: 'wrap' },
  hour: { position: 'absolute', left: 0, right: 0, height: HOUR, borderTopWidth: 1, borderTopColor: color.border },
  hourNo: { width: 48, paddingTop: 2 },
  blocks: { position: 'absolute', left: 52, right: 0, top: 0, bottom: 0 },
  block: { position: 'absolute', backgroundColor: color.card, borderWidth: 1, borderLeftWidth: 3, borderColor: color.border, borderRadius: 8, paddingHorizontal: space[2], paddingVertical: space[1], overflow: 'hidden' },
});
