// A_Dawon_CHT_ROM_REG_010100 — 1대1 및 N대N 대화방 개설 (안드로이드)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_CHT_ROM_REG_010100 (1대1 및 N대N 대화방 개설).md
// 친구 한 명(userId)이나 그룹(grpId)을 정해서 들어오면 고르는 단계를 건너뜁니다. 한 명을 고르면 바로 열고, 여러 명이면 방 이름을 정할 수 있습니다.
import { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { AppText } from '../../components/AppText';
import { Button } from '../../components/Button';
import { Empty } from '../../components/Empty';
import { Field } from '../../components/Field';
import { IconCircle, IconCircleCheckFilled } from '../../components/icons';
import { Badge, PersonRow } from '../../components/List';
import { Card, ErrorBox } from '../../components/Parts';
import { Screen } from '../../components/Screen';
import { Sheet } from '../../components/Sheet';
import { errorText } from '../../api/http';
import { createRoom, fetchCandidates, searchUsers, type Candidates, type FoundUser } from '../../api/A_Dawon_CHT_ROM_REG_010100.api';
import { has } from '../../lib/people';
import type { ScreenProps } from '../../navigation/types';
import { color, space } from '../../styles/tokens';

export default function A_Dawon_CHT_ROM_REG_010100({ navigation, route }: ScreenProps<'A_Dawon_CHT_ROM_REG_010100'>) {
  const { userId, grpId } = route.params ?? {};
  const direct = Boolean(userId || grpId);
  const [data, setData] = useState<Candidates | null>(null);
  const [q, setQ] = useState('');
  const [users, setUsers] = useState<FoundUser[] | null>(null);
  const [picked, setPicked] = useState<{ userId: string; dispNm: string }[]>([]);
  const [naming, setNaming] = useState(false);
  const [roomNm, setRoomNm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const started = useRef(false);
  const load = () => { setError(null); fetchCandidates().then(setData).catch((e) => setError(errorText(e))); };
  const open = async (b: Parameters<typeof createRoom>[0]) => {
    setBusy(true); setError(null);
    try { const r = await createRoom(b); navigation.replace('A_Dawon_CHT_ROM_DTL_020000', { roomId: r.roomId }); } catch (e) { setError(errorText(e)); setBusy(false); }
  };
  useEffect(() => {
    if (!direct) { load(); return; }
    if (started.current) return;
    started.current = true;
    void open(userId ? { userIds: [userId] } : { grpId });
  }, [direct]);

  const staff = data?.staffYn === 'Y';
  useEffect(() => { // 직원은 친구가 아니어도 회원을 찾아 상담방을 엶
    if (!staff || [...q.trim()].length < 2) { setUsers(null); return undefined; }
    const t = setTimeout(() => { searchUsers(q.trim()).then((r) => setUsers(r.users)).catch(() => setUsers([])); }, 400);
    return () => clearTimeout(t);
  }, [q, staff]);
  const friends = useMemo(() => (data?.friends ?? []).filter((f) => !q || has(f.dispNm, q)), [data, q]);
  const on = (id: string) => picked.some((p) => p.userId === id);
  const toggle = (id: string, dispNm: string) => setPicked((l) => (on(id) ? l.filter((x) => x.userId !== id) : [...l, { userId: id, dispNm }]));
  const mark = (id: string) => (on(id) ? <IconCircleCheckFilled size={26} color={color.primary} /> : <IconCircle size={26} color={color.text40} />);
  const ids = picked.map((p) => p.userId);

  if (direct) return <Screen title="대화" onBack={() => navigation.goBack()}>{error ? <Empty symbol="noWay" title={error} action={{ label: '돌아가기', onPress: () => navigation.goBack() }} /> : <ActivityIndicator color={color.primary} style={{ marginTop: space[8] }} />}</Screen>;
  return (
    <Screen title="새 대화" onBack={() => navigation.goBack()} footer={<Button label={picked.length > 1 ? `${picked.length}명과 대화하기` : '대화하기'} disabled={!picked.length} busy={busy && !naming} onPress={() => (picked.length > 1 ? setNaming(true) : open({ userIds: ids }))} />}>
      <ErrorBox text={naming ? null : error} />
      {!data && (error ? <Button kind="secondary" label="다시 불러오기" onPress={load} /> : <ActivityIndicator color={color.primary} />)}
      {data && (data.friends.length > 7 || staff) && <Field label={staff ? '이름·대화명, 또는 이메일·번호 전체' : '친구 이름 찾기'} hint={staff ? '직원이 여는 방은 상담방으로 열리며 친구가 아니어도 대화할 수 있습니다' : undefined} value={q} onChangeText={setQ} returnKeyType="search" maxLength={100} />}
      {picked.length > 0 && <AppText kind="sub" tone="primary">{picked.map((p) => p.dispNm).join(', ')}</AppText>}
      {users && users.length > 0 && <Card title="회원">{users.map((u) => <PersonRow key={u.userId} name={u.nickNm || u.userNm} sub={[u.nickNm && u.userNm, u.emailMasked].filter(Boolean).join(' · ')} marks={u.userTypeCd === 'STAFF' ? <Badge text="직원" tone="dark" /> : null} checked={on(u.userId)} onPress={() => toggle(u.userId, u.nickNm || u.userNm)} right={mark(u.userId)} />)}</Card>}
      {friends.length > 0 && <Card title="친구">{friends.map((f) => <PersonRow key={f.userId} name={f.dispNm} checked={on(f.userId)} onPress={() => toggle(f.userId, f.dispNm)} right={mark(f.userId)} />)}</Card>}
      {data && !friends.length && !users?.length && (q ? <Empty symbol="noTalk" title="찾는 사람이 없습니다" /> : <Empty symbol="noTalk" title="아직 친구가 없어요" text="친구가 되면 대화할 수 있어요" action={{ label: '친구 찾기', onPress: () => navigation.replace('A_Dawon_MBR_FRD_REG_030100') }} />)}
      <Sheet open={naming} title="방 이름" onClose={() => setNaming(false)} footer={<><Button label="대화방 열기" busy={busy} onPress={() => open({ userIds: ids, roomNm: roomNm.trim() || null })} /><Button kind="text" label="취소" onPress={() => setNaming(false)} /></>}>
        <View style={{ gap: space[3] }}>
          <Field label="방 이름 (선택)" hint="비우면 참여자 이름으로 정합니다" value={roomNm} onChangeText={setRoomNm} maxLength={100} />
          <ErrorBox text={error} />
        </View>
      </Sheet>
    </Screen>
  );
}
