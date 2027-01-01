// A_Dawon_TSK_STS_DSH_020000 — 대화방 실시간 현황 대시보드 (안드로이드)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_TSK_STS_DSH_020000 (대화방 실시간 현황 대시보드).md
// 웹의 표 3개를 카드 목록으로 바꾸고, 지금 확인할 일(미완료·지연, 곧 마감)을 사람별 현황보다 위에 둡니다.
import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '../../components/AppText';
import { Button } from '../../components/Button';
import { Empty } from '../../components/Empty';
import { Segments } from '../../components/List';
import { Card, CheckRow } from '../../components/Parts';
import { Screen } from '../../components/Screen';
import { Sheet } from '../../components/Sheet';
import { StsChip, stsColor, stsName, type StsCd } from '../../components/TaskParts';
import { fetchDashboard, type Counts } from '../../api/A_Dawon_TSK_STS_DSH_020000.api';
import { clock, dayOf } from '../../lib/people';
import { useLoad } from '../../lib/useLoad';
import { useTaskEvents } from '../../lib/useTaskEvents';
import type { ScreenProps } from '../../navigation/types';
import { color, size, space } from '../../styles/tokens';

const STS: [keyof Counts, StsCd][] = [['incompleteCnt', 'INCOMPLETE'], ['delayedCnt', 'DELAYED'], ['pendingCnt', 'PENDING'], ['doneCnt', 'DONE']];
const when = (v: string) => (v.slice(11, 16) === '23:59' ? dayOf(v) : `${dayOf(v)} ${clock(v)}`); // 종일은 날짜만

export default function A_Dawon_TSK_STS_DSH_020000({ navigation, route }: ScreenProps<'A_Dawon_TSK_STS_DSH_020000'>) {
  const { roomId } = route.params;
  const [type, setType] = useState('');
  const [teamId, setTeam] = useState('');
  const [picking, setPicking] = useState(false);
  const { data, error, reload } = useLoad(() => fetchDashboard(roomId, type, teamId), [roomId, type, teamId]);
  const [kept, setKept] = useState<{ types: { dtlCd: string; dtlNm: string }[]; teams: { teamId: string; teamNm: string }[] }>({ types: [], teams: [] }); // 거르는 동안에도 탭이 사라지지 않게
  if (data && (data.types !== kept.types || data.teams !== kept.teams)) setKept({ types: data.types, teams: data.teams });
  useTaskEvents(() => { void reload(); }, roomId);
  const s = data?.summary;
  const open = (taskId: string) => navigation.navigate('A_Dawon_TSK_STS_REG_010200', { taskId });
  const row = (taskId: string, title: string, sub: string, sts?: StsCd, warn?: string | null, last?: boolean) => (
    <Pressable key={taskId} onPress={() => open(taskId)} accessibilityRole="button" android_ripple={{ color: color.text10 }} style={[st.row, !last && st.under]}>
      <View style={st.top}><AppText kind="strong" numberOfLines={2} style={{ flex: 1 }}>{title}</AppText>{sts && <StsChip sts={sts} />}</View>
      <AppText kind="sub" tone="text60">{sub}</AppText>
      {warn && <AppText kind="sub" tone="alert">{warn}</AppText>}
    </Pressable>
  );
  return (
    <Screen title="현황" onBack={() => navigation.goBack()} top={<Segments value={type} onChange={setType} items={[{ key: '', label: '전체' }, ...kept.types.map((t) => ({ key: t.dtlCd, label: t.dtlNm }))]} />}>
      {kept.teams.length > 0 && <Button small kind="secondary" label={`팀: ${kept.teams.find((t) => t.teamId === teamId)?.teamNm ?? '모든 팀'}`} onPress={() => setPicking(true)} style={{ alignSelf: 'flex-start' }} />}
      {!data && (error ? <Empty symbol="noWay" title={error} action={{ label: '다시 불러오기', onPress: reload }} /> : <ActivityIndicator color={color.primary} />)}
      {data && s && s.totalCnt === 0 && <Empty symbol="noTalk" title="올라온 일정이 없어요" action={{ label: '일정 올리기', onPress: () => navigation.navigate('A_Dawon_TSK_SHR_REG_010000', { roomId }) }} />}
      {data && s && s.totalCnt > 0 && (
        <>
          <View style={st.boxes}>
            {STS.map(([k, cd]) => (
              <Pressable key={k} onPress={() => navigation.navigate('A_Dawon_TSK_CAL_LST_040000', { roomId, taskStsCd: cd })} accessibilityRole="button" accessibilityLabel={`${stsName(cd)} ${s[k]}건, 달력에서 보기`} style={st.box}>
                <View style={[st.edge, { backgroundColor: stsColor(cd) }]} />
                <AppText kind="sub" tone="text60">{stsName(cd)}</AppText>
                <AppText kind="title">{s[k]}</AppText>
              </Pressable>
            ))}
          </View>
          <View style={{ gap: space[1] }} accessible accessibilityLabel={`완료율 ${s.doneRate}퍼센트`}>
            <View style={st.top}><AppText kind="sub" tone="text60" style={{ flex: 1 }}>완료율</AppText><AppText kind="strong">{s.doneRate}%</AppText></View>
            <View style={st.rate}><View style={{ width: `${s.doneRate}%`, backgroundColor: color.success }} /></View>
          </View>
          {data.alertTasks.length > 0 && <Card title="확인이 필요한 일정">{data.alertTasks.map((t, i, a) => row(t.taskId, t.taskTitle, [t.assigneeDispNm, t.changedDueDt ? `${when(t.changedDueDt)}로 미룸` : `마감 ${when(t.dueDt)}`, t.reasonNm, t.reasonCn].filter(Boolean).join(' · '), t.taskStsCd, null, i === a.length - 1))}</Card>}
          {data.dueSoonTasks.length > 0 && <Card title="마감이 가까운 일정">{data.dueSoonTasks.map((t, i, a) => row(t.taskId, t.taskTitle, [t.assigneeDispNm, `마감 ${when(t.dueDt)}`].filter(Boolean).join(' · '), undefined, t.overYn === 'Y' ? '마감이 지났습니다' : null, i === a.length - 1))}</Card>}
          {data.confirmPending.length > 0 && <Card title="참석 확인을 기다리는 일정">{data.confirmPending.map((t, i, a) => row(t.taskId, t.taskTitle, [`마감 ${when(t.dueDt)}`, t.waitCnt > 0 && `응답 전 ${t.waitCnt}명`, t.declineCnt > 0 && `어려움 ${t.declineCnt}명`].filter(Boolean).join(' · '), undefined, null, i === a.length - 1))}</Card>}
          <Card title="사람별 현황">
            {data.byMember.map((m, i, a) => {
              const has = STS.filter(([k]) => m[k] > 0);
              return (
                <View key={m.userId} style={[st.row, i < a.length - 1 && st.under]}>
                  <AppText kind="strong" numberOfLines={1}>{m.dispNm}</AppText>
                  <View style={st.stack} importantForAccessibility="no-hide-descendants">{has.map(([k, cd]) => <View key={k} style={{ flex: m[k], backgroundColor: stsColor(cd), borderRadius: 2 }} />)}</View>
                  <AppText kind="sub" tone="text60">{has.map(([k, cd]) => `${stsName(cd)} ${m[k]}`).join(' · ')}</AppText>
                </View>
              );
            })}
          </Card>
        </>
      )}
      <Sheet open={picking} title="팀 고르기" onClose={() => setPicking(false)}>
        {[{ teamId: '', teamNm: '모든 팀' }, ...kept.teams].map((t) => <CheckRow one key={t.teamId} label={t.teamNm} checked={teamId === t.teamId} onToggle={() => { setTeam(t.teamId); setPicking(false); }} />)}
      </Sheet>
    </Screen>
  );
}
const st = StyleSheet.create({
  boxes: { flexDirection: 'row', flexWrap: 'wrap', gap: space[2] },
  box: { flexGrow: 1, flexBasis: '45%', backgroundColor: color.card, borderWidth: 1, borderColor: color.border, borderRadius: size.radiusCard, padding: space[4], paddingTop: space[4] + 4, overflow: 'hidden' },
  edge: { position: 'absolute', left: 0, right: 0, top: 0, height: 4 },
  rate: { height: 12, borderRadius: 6, backgroundColor: color.text10, flexDirection: 'row', overflow: 'hidden' },
  row: { padding: space[4], gap: space[1] },
  under: { borderBottomWidth: 1, borderBottomColor: color.border },
  top: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
  stack: { flexDirection: 'row', height: 12, gap: 2 },
});
