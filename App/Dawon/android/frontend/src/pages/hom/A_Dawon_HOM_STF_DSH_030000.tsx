// A_Dawon_HOM_STF_DSH_030000 — 직원 전용 홈 (안드로이드, 공간다원 직원만)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_HOM_STF_DSH_030000 (직원 전용 홈).md
// 숫자와 공지만 봅니다. 관리 작업은 PC 의 관리자 화면에서 합니다. 화면을 보는 동안 60초마다 다시 읽습니다.
import { useCallback, type ReactNode } from 'react';
import { ActivityIndicator, AppState, StyleSheet, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { AppText } from '../../components/AppText';
import { Button } from '../../components/Button';
import { HomeNotices } from '../../components/HomeNotices';
import { Badge } from '../../components/List';
import { Card, ErrorBox } from '../../components/Parts';
import { Screen } from '../../components/Screen';
import { fetchStaffHome, type SmsDay } from '../../api/A_Dawon_HOM_STF_DSH_030000.api';
import { clock } from '../../lib/people';
import { useLoad } from '../../lib/useLoad';
import type { ScreenProps } from '../../navigation/types';
import { color, size, space } from '../../styles/tokens';

const num = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const SMS = [['sentCnt', '발송', color.success], ['failedCnt', '실패', color.warn], ['blockedCnt', '차단', color.alert]] as const;

function Stat({ bar, title, value, children }: { bar: string; title: string; value: number; children: ReactNode }) {
  return <View style={[s.stat, { borderTopColor: bar }]}><AppText kind="sub" tone="text60">{title}</AppText><AppText kind="title" style={s.big}>{num(value)}</AppText>{children}</View>;
}
function Line({ label, value, mark, alert }: { label: string; value: number; mark?: string; alert?: boolean }) {
  return <View style={s.line}>{mark && <View style={[s.dot, { backgroundColor: mark }]} />}<AppText style={{ flex: 1 }}>{label}</AppText><AppText kind="strong" tone={alert && value > 0 ? 'alert' : 'text'}>{num(value)}</AppText></View>;
}
/** 최근 7일 막대 — 색의 뜻은 바로 위 줄의 이름과 점으로 함께 보임 */
function Bars({ days }: { days: SmsDay[] }) {
  const sum = (d: SmsDay) => d.sentCnt + d.failedCnt + d.blockedCnt;
  const max = Math.max(1, ...days.map(sum));
  return (
    <View style={s.bars} accessible accessibilityLabel={`일자별 문자, ${days.map((d) => `${Number(d.dt.slice(8))}일 ${sum(d)}건`).join(', ')}`}>
      {days.map((d) => (
        <View key={d.dt} style={s.day}>
          <View style={s.col}>{[...SMS].reverse().map(([k, , c]) => (d[k] > 0 ? <View key={k} style={{ height: Math.max(3, (d[k] / max) * 56), backgroundColor: c, borderRadius: 2 }} /> : null))}</View>
          <AppText kind="micro" tone="text60" maxFontSizeMultiplier={1.2}>{Number(d.dt.slice(8))}일</AppText>
        </View>
      ))}
    </View>
  );
}

export default function A_Dawon_HOM_STF_DSH_030000({ navigation }: ScreenProps<'A_Dawon_HOM_STF_DSH_030000'>) {
  const { data, error, reload } = useLoad(fetchStaffHome, []);
  useFocusEffect(useCallback(() => {
    const t = setInterval(() => { if (AppState.currentState === 'active') void reload(); }, 60_000);
    return () => clearInterval(t);
  }, [reload]));
  const total = (k: (typeof SMS)[number][0]) => data?.sms.days.reduce((n, d) => n + d[k], 0) ?? 0;
  return (
    <Screen title="직원 전용 홈" onBack={() => navigation.goBack()} right={<View style={{ paddingRight: space[4] }}><Badge text="직원 전용" tone="dark" /></View>}>
      <ErrorBox text={error} />
      {!data && (error ? <Button kind="secondary" label="다시 불러오기" onPress={reload} /> : <ActivityIndicator color={color.primary} style={{ marginTop: space[8] }} />)}
      {data && (
        <>
          <Stat bar={color.text} title="회원" value={data.members.byType.reduce((n, t) => n + t.cnt, 0)}>
            {data.members.byType.map((t) => <Line key={t.userTypeCd} label={t.userTypeNm} value={t.cnt} />)}
            <Line label="오늘 가입" value={data.members.todayJoinCnt} />
          </Stat>
          <Stat bar={color.primary} title="앱 링크 문자 (최근 7일)" value={SMS.reduce((n, [k]) => n + total(k), 0)}>
            {SMS.map(([k, label, c]) => <Line key={k} label={label} value={total(k)} mark={c} />)}
            {SMS.some(([k]) => total(k) > 0) && <Bars days={data.sms.days} />}
          </Stat>
          <Stat bar={color.alert} title="곧 만료되거나 만료된 키" value={data.keys.expire30Cnt + data.keys.expiredCnt}>
            <Line label="만료됨" value={data.keys.expiredCnt} alert />
            <Line label="7일 안에 만료" value={data.keys.expire7Cnt} alert />
            <Line label="30일 안에 만료" value={data.keys.expire30Cnt} />
          </Stat>
          <Card><View style={s.plain}><Line label="권한을 정하지 않은 화면" value={data.unassignedPgmCnt} alert /></View></Card>
          <HomeNotices title="직원 공지" notices={data.notices} />
          <AppText kind="sub" tone="text60">회원, 권한, 키를 관리하는 화면은 PC에서 열 수 있습니다. 60초마다 새로 읽고, 마지막은 {clock(data.serverDt)}입니다.</AppText>
        </>
      )}
    </Screen>
  );
}
const s = StyleSheet.create({
  stat: { backgroundColor: color.card, borderWidth: 1, borderColor: color.border, borderTopWidth: 4, borderRadius: size.radiusCard, padding: space[4], gap: space[1] },
  big: { fontSize: 28, lineHeight: 36 },
  line: { minHeight: 32, flexDirection: 'row', alignItems: 'center', gap: space[2] },
  dot: { width: 10, height: 10, borderRadius: 5 },
  plain: { paddingHorizontal: space[4], paddingVertical: space[2] },
  bars: { flexDirection: 'row', marginTop: space[2] },
  day: { flex: 1, alignItems: 'center', gap: space[1] },
  col: { height: 64, width: 16, justifyContent: 'flex-end', gap: 2 },
});
