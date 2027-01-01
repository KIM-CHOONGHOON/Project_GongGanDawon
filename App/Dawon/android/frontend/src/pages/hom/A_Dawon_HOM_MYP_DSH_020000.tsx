// A_Dawon_HOM_MYP_DSH_020000 — 회원 홈 "내 홈" (안드로이드)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_HOM_MYP_DSH_020000 (회원 홈).md
import { useEffect, useRef, type ComponentType } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '../../components/AppText';
import { Button } from '../../components/Button';
import { HomeNotices } from '../../components/HomeNotices';
import { IconCalendar, IconChevronRight, IconMessageCircle, IconUserPlus } from '../../components/icons';
import { Badge } from '../../components/List';
import { Card, ErrorBox, LinkRow } from '../../components/Parts';
import { PlatformRow } from '../../components/Platform';
import { Screen } from '../../components/Screen';
import { fetchMyHome } from '../../api/A_Dawon_HOM_MYP_DSH_020000.api';
import { useLoad } from '../../lib/useLoad';
import type { ScreenProps } from '../../navigation/types';
import { useSocketConnected, useSocketEvent } from '../../socket/socketClient';
import { useAuth } from '../../state/auth';
import { color, space } from '../../styles/tokens';

type Row = { Icon: ComponentType<{ size?: number; color?: string }>; title: string; text: string; value: string; strong?: boolean; onPress: () => void };

export default function A_Dawon_HOM_MYP_DSH_020000({ navigation }: ScreenProps<'A_Dawon_HOM_MYP_DSH_020000'>) {
  const { can } = useAuth();
  const { data, error, reload } = useLoad(fetchMyHome, []);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const connected = useSocketConnected();
  const soon = () => { clearTimeout(timer.current); timer.current = setTimeout(() => { void reload(); }, 1000); }; // 한꺼번에 오는 소식을 묶음
  useSocketEvent(['notice:new', 'room:updated', 'room:created', 'task:changed', 'friend:requested', 'friend:accepted', 'friend:removed', 'friend:changed', 'group:changed'], soon);
  useEffect(() => { if (connected) soon(); return () => clearTimeout(timer.current); }, [connected]);

  const back = () => navigation.goBack();
  if (!data) return <Screen title="내 홈" onBack={back}><ErrorBox text={error} />{error ? <Button kind="secondary" label="다시 불러오기" onPress={reload} /> : <ActivityIndicator color={color.primary} style={{ marginTop: space[8] }} />}</Screen>;
  const { user, summary: v } = data;
  const req = v.friendReqCnt + v.joinReqCnt;
  const rows: Row[] = [
    { Icon: IconCalendar, title: '오늘 내 일정', value: `${v.todayTaskCnt}건`, text: v.todayTaskCnt ? `내가 완료한 일정 ${v.todayDoneCnt}건` : '오늘은 일정이 없어요', onPress: () => navigation.popTo('Main', { screen: 'tasks' }) },
    { Icon: IconMessageCircle, title: '안 읽은 대화방', value: `${v.unreadRoomCnt}개`, strong: v.unreadRoomCnt > 0, text: v.unreadRoomCnt ? '새 메시지가 있어요' : '모두 읽었어요', onPress: () => navigation.popTo('Main', { screen: 'chats' }) },
    { Icon: IconUserPlus, title: '받은 요청', value: `${req}건`, strong: req > 0, text: `친구 ${v.friendReqCnt} · 그룹 ${v.joinReqCnt}`, onPress: () => (v.friendReqCnt || !v.joinReqCnt ? navigation.popTo('Main', { screen: 'friends' }) : navigation.navigate('A_Dawon_MBR_INV_LST_020100')) },
  ];
  return (
    <Screen title="내 홈" onBack={back}>
      <View style={s.hello}>
        <AppText kind="title" style={{ flexShrink: 1 }}>{user.nickNm ?? user.userNm}님, 반가워요</AppText>
        <Badge text={user.userTypeNm} tone={user.userTypeCd === 'STAFF' ? 'dark' : 'mute'} />
      </View>
      <ErrorBox text={error} />
      <Card>
        {rows.map((r, i) => (
          <Pressable key={r.title} onPress={r.onPress} accessibilityRole="button" accessibilityLabel={`${r.title} ${r.value}, ${r.text}`} android_ripple={{ color: color.text10 }} style={[s.row, i < rows.length - 1 && s.under]}>
            <r.Icon size={24} color={color.primary} />
            <View style={{ flex: 1 }}><AppText kind="strong">{r.title}</AppText><AppText kind="sub" tone="text60">{r.text}</AppText></View>
            <AppText kind="head" tone={r.strong ? 'alert' : 'text'}>{r.value}</AppText>
            <IconChevronRight size={20} color={color.text40} />
          </Pressable>
        ))}
      </Card>
      {can('A_Dawon_HOM_STF_DSH_030000') && <Card><LinkRow label="직원 전용 홈" sub="회원 수, 문자 발송, 키 만료" onPress={() => navigation.navigate('A_Dawon_HOM_STF_DSH_030000')} last /></Card>}
      <HomeNotices title="공지" notices={data.notices} />
      <Card title="공간다원 플랫폼">
        {data.platforms.map((p, i, a) => <PlatformRow key={p.platformId} platform={p} last={i === a.length - 1} onPress={() => navigation.navigate('A_Dawon_HOM_PLT_DTL_010100', { platformId: p.platformId })} />)}
      </Card>
    </Screen>
  );
}
const s = StyleSheet.create({
  hello: { flexDirection: 'row', alignItems: 'center', gap: space[2], flexWrap: 'wrap' },
  row: { minHeight: 72, flexDirection: 'row', alignItems: 'center', gap: space[3], paddingLeft: space[4], paddingRight: space[3], paddingVertical: space[3] },
  under: { borderBottomWidth: 1, borderBottomColor: color.border },
});
