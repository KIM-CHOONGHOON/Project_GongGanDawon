// A_Dawon_TSK_TEM_REG_030000 — 대화방 팀 등록 (안드로이드)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_TSK_TEM_REG_030000 (대화방 팀 등록).md
// 팀 목록 → 만들기·고치기(같은 화면 안). 방장만 바꾸고 다른 참여자는 보기만 합니다.
import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import { usePreventRemove } from '@react-navigation/native';
import { AppText } from '../../components/AppText';
import { Button } from '../../components/Button';
import { Confirm, type Ask } from '../../components/Confirm';
import { Empty } from '../../components/Empty';
import { Field } from '../../components/Field';
import { IconCircle, IconDotsVertical } from '../../components/icons';
import { PersonRow, SheetActions } from '../../components/List';
import { Card, ErrorBox } from '../../components/Parts';
import { Screen } from '../../components/Screen';
import { Sheet } from '../../components/Sheet';
import { useToast } from '../../components/Toast';
import { errorText } from '../../api/http';
import { createTeam, deleteTeam, fetchTeams, updateTeam, type Team, type TeamList, type TeamRole } from '../../api/A_Dawon_TSK_TEM_REG_030000.api';
import { useLoad } from '../../lib/useLoad';
import { useTaskEvents } from '../../lib/useTaskEvents';
import type { ScreenProps } from '../../navigation/types';
import { color, space } from '../../styles/tokens';

export default function A_Dawon_TSK_TEM_REG_030000({ navigation, route }: ScreenProps<'A_Dawon_TSK_TEM_REG_030000'>) {
  const { roomId } = route.params;
  const toast = useToast();
  const { data, error, reload } = useLoad(() => fetchTeams(roomId), [roomId]);
  useTaskEvents(() => { void reload(); }, roomId);
  const [edit, setEdit] = useState<Team | 'new' | null>(null);
  const [menu, setMenu] = useState<Team | null>(null);
  const [ask, setAsk] = useState<Ask | null>(null);
  if (edit && data) return <Edit roomId={roomId} data={data} team={edit === 'new' ? null : edit} onBack={() => setEdit(null)} onDone={(text) => { setEdit(null); toast.show(text); void reload(); }} />;
  const can = data?.canEditYn === 'Y';
  return (
    <Screen title="팀" onBack={() => navigation.goBack()} footer={can ? <Button label="팀 만들기" onPress={() => setEdit('new')} /> : undefined}>
      {!data && (error ? <Empty symbol="noWay" title={error} action={{ label: '다시 불러오기', onPress: reload }} /> : <ActivityIndicator color={color.primary} />)}
      {data && !data.teams.length && <Empty symbol="noTalk" title="아직 팀이 없어요" text={can ? '팀을 만들면 일정을 올릴 때 팀원을 한 번에 더할 수 있어요' : '팀은 방장이 만들 수 있습니다'} />}
      {data?.teams.map((t) => (
        <Card key={t.teamId}>
          <Pressable onPress={can ? () => setMenu(t) : undefined} disabled={!can} accessibilityRole={can ? 'button' : undefined} android_ripple={{ color: color.text10 }} style={s.team}>
            <View style={{ flex: 1, gap: 2 }}>
              <AppText kind="strong">{t.teamNm} <AppText kind="sub" tone="text60">{t.members.length}명</AppText></AppText>
              {t.teamDesc && <AppText kind="sub">{t.teamDesc}</AppText>}
              <AppText kind="sub" tone="text60">{t.members.map((m) => (m.teamRoleCd === 'LEADER' ? `${m.dispNm}(팀장)` : m.dispNm)).join(', ') || '팀원이 없습니다'}</AppText>
            </View>
            {can && <IconDotsVertical size={20} color={color.text40} />}
          </Pressable>
        </Card>
      ))}
      <Sheet open={Boolean(menu)} title={menu?.teamNm ?? ''} onClose={() => setMenu(null)}>
        {menu && <SheetActions items={[
          { label: '이름·팀원 고치기', onPress: () => { setEdit(menu); setMenu(null); } },
          { label: '팀 삭제', danger: true, onPress: () => { const t = menu; setMenu(null); setAsk({ title: `'${t.teamNm}' 팀을 삭제할까요?`, text: '이 팀의 일정은 대화방 전체 일정으로 남습니다.', label: '삭제', danger: true, run: async () => { await deleteTeam(roomId, t.teamId); toast.show('팀을 삭제했습니다'); void reload(); } }); } },
        ]} />}
      </Sheet>
      <Confirm ask={ask} onClose={() => setAsk(null)} />
    </Screen>
  );
}

function Edit({ roomId, data, team, onBack, onDone }: { roomId: string; data: TeamList; team: Team | null; onBack: () => void; onDone: (text: string) => void }) {
  const [teamNm, setNm] = useState(team?.teamNm ?? '');
  const [teamDesc, setDesc] = useState(team?.teamDesc ?? '');
  const [roles, setRoles] = useState<Record<string, TeamRole>>(Object.fromEntries((team?.members ?? []).map((m) => [m.userId, m.teamRoleCd])));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  usePreventRemove(true, () => { if (!busy) onBack(); });
  const ids = Object.keys(roles);
  const lead = Object.values(roles).includes('LEADER');
  const toggle = (id: string) => setRoles((r) => { const n = { ...r }; if (n[id]) delete n[id]; else n[id] = Object.values(n).includes('LEADER') ? 'MEMBER' : 'LEADER'; return n; });
  const save = async () => {
    setBusy(true); setError(null);
    const b = { teamNm: teamNm.trim(), teamDesc: teamDesc.trim() || null, members: Object.entries(roles).map(([userId, teamRoleCd]) => ({ userId, teamRoleCd })) };
    try { if (team) await updateTeam(roomId, team.teamId, b); else await createTeam(roomId, b); onDone(team ? '팀을 고쳤습니다' : '팀을 만들었습니다'); } catch (e) { setError(errorText(e)); setBusy(false); }
  };
  return (
    <Screen title={team ? '팀 고치기' : '팀 만들기'} onBack={onBack} footer={<Button label={ids.length ? `${ids.length}명으로 저장` : '저장'} disabled={!teamNm.trim() || !lead} busy={busy} onPress={save} />}>
      <ErrorBox text={error} />
      <Field label="팀 이름" value={teamNm} onChangeText={setNm} maxLength={100} returnKeyType="done" />
      <Field label="설명 (선택)" value={teamDesc} onChangeText={setDesc} maxLength={500} />
      <AppText kind="sub" tone={ids.length && !lead ? 'alert' : 'text60'}>{ids.length && !lead ? '팀장을 정해 주세요. 이름 오른쪽을 누르면 팀장이 됩니다.' : '이름을 누르면 더하거나 빠집니다. 팀장은 한 명입니다.'}</AppText>
      <Card>
        {data.roomMembers.map((m) => {
          const r = roles[m.userId];
          return (
            <PersonRow
              key={m.userId} name={m.dispNm} off={!r} checked={Boolean(r)} onPress={() => toggle(m.userId)}
              right={r ? <Pressable onPress={() => setRoles((x) => Object.fromEntries(Object.keys(x).map((id) => [id, id === m.userId ? 'LEADER' : 'MEMBER'])))} accessibilityRole="button" accessibilityLabel={`${m.dispNm}, 지금 ${r === 'LEADER' ? '팀장' : '팀원'}. 팀장으로 정하기`} style={[s.role, r === 'LEADER' && s.roleOn]}><AppText kind="sub" tone={r === 'LEADER' ? 'card' : 'text'}>{r === 'LEADER' ? '팀장' : '팀원'}</AppText></Pressable> : <IconCircle size={26} color={color.text40} />}
            />
          );
        })}
      </Card>
    </Screen>
  );
}
const s = StyleSheet.create({
  team: { flexDirection: 'row', alignItems: 'center', gap: space[2], padding: space[4] },
  role: { minHeight: 40, minWidth: 64, paddingHorizontal: space[3], borderRadius: 999, borderWidth: 1, borderColor: color.border, alignItems: 'center', justifyContent: 'center', backgroundColor: color.card },
  roleOn: { backgroundColor: color.primary, borderColor: color.primary },
});
