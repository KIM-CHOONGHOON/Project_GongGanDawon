// A_Dawon_MBR_GRP_REG_010100 — 회원 및 그룹 등록 (안드로이드)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_MBR_GRP_REG_010100 (회원 및 그룹 등록).md
// 새 그룹은 2단계(그룹 정보 → 함께할 회원), 회원 추가와 정보 수정은 그 단계만 보여 줍니다.
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { usePreventRemove } from '@react-navigation/native';
import { AppText } from '../../components/AppText';
import { Button } from '../../components/Button';
import { Field } from '../../components/Field';
import { IconCircle, IconCircleCheckFilled } from '../../components/icons';
import { Badge, PersonRow } from '../../components/List';
import { Card, CheckRow, ErrorBox, LinkRow, StepBar } from '../../components/Parts';
import { Screen } from '../../components/Screen';
import { useToast } from '../../components/Toast';
import { errorText } from '../../api/http';
import { addMembers, createGroup, fetchForm, searchMember, updateGroup, type GrpForm, type NewMember } from '../../api/A_Dawon_MBR_GRP_REG_010100.api';
import { has } from '../../lib/people';
import type { ScreenProps } from '../../navigation/types';
import { color, space } from '../../styles/tokens';

type Picked = { key: string; dispNm: string; who: NewMember };
export default function A_Dawon_MBR_GRP_REG_010100({ navigation, route }: ScreenProps<'A_Dawon_MBR_GRP_REG_010100'>) {
  const { grpId, mode = 'new' } = route.params ?? {};
  const toast = useToast();
  const [form, setForm] = useState<GrpForm | null>(null);
  const [step, setStep] = useState(mode === 'add' ? 2 : 1);
  const [grpNm, setGrpNm] = useState('');
  const [grpTypeCd, setType] = useState('');
  const [grpDesc, setDesc] = useState('');
  const [picked, setPicked] = useState<Picked[]>([]);
  const [q, setQ] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<'save' | 'find' | null>(null);
  const load = () => {
    setError(null);
    fetchForm(grpId).then((f) => { setForm(f); setType(f.group?.grpTypeCd ?? f.types[0]?.dtlCd ?? ''); if (f.group) { setGrpNm(f.group.grpNm); setDesc(f.group.grpDesc ?? ''); } }).catch((e) => setError(errorText(e)));
  };
  useEffect(load, [grpId]);
  const back = () => { setError(null); setStep(1); };
  usePreventRemove(mode === 'new' && step === 2 && busy !== 'save', back);

  const friends = useMemo(() => (form?.friends ?? []).filter((f) => !q || has(f.dispNm, q)), [form, q]);
  const isOn = (k: string) => picked.some((p) => p.key === k);
  const toggle = (p: Picked) => setPicked((l) => (isOn(p.key) ? l.filter((x) => x.key !== p.key) : [...l, p]));
  const canFind = q.trim().length >= 8 && /[@\d]|^[A-Za-z0-9]{8}$/.test(q.trim());
  const find = async () => {
    setBusy('find'); setError(null);
    try { const { user } = await searchMember(q.trim()); setPicked((l) => [...l, { key: user.findToken, dispNm: user.dispNm, who: { findToken: user.findToken } }]); setQ(''); } catch (e) { setError(errorText(e)); } finally { setBusy(null); }
  };
  const info = { grpNm: grpNm.trim(), grpTypeCd, grpDesc: grpDesc.trim() || null };
  const save = async () => {
    setBusy('save'); setError(null);
    try {
      const members = picked.map((p) => p.who);
      if (mode === 'edit' && grpId) { await updateGroup({ grpId, ...info }); toast.show('그룹 정보를 저장했습니다'); navigation.goBack(); return; }
      if (mode === 'add' && grpId) { await addMembers(grpId, members); toast.show(`${members.length}명에게 가입 요청을 보냈습니다`); navigation.goBack(); return; }
      const r = await createGroup({ ...info, members });
      toast.show('그룹을 만들었습니다');
      navigation.replace('A_Dawon_MBR_GRP_LST_010000', { grpId: r.grpId });
    } catch (e) { setError(errorText(e)); setBusy(null); }
  };

  const title = mode === 'edit' ? '그룹 정보 수정' : mode === 'add' ? '회원 추가' : '그룹 만들기';
  const footer = !form ? undefined : step === 1
    ? <Button label={mode === 'edit' ? '저장' : '다음'} busy={busy === 'save'} disabled={!info.grpNm} onPress={() => { if (mode === 'edit') void save(); else { setError(null); setStep(2); } }} />
    : <Button label={mode === 'add' ? (picked.length ? `${picked.length}명에게 가입 요청` : '가입 요청') : picked.length ? `그룹 만들고 ${picked.length}명 초대` : '그룹 만들기'} busy={busy === 'save'} disabled={mode === 'add' && !picked.length} onPress={save} />;
  return (
    <Screen title={title} onBack={() => (mode === 'new' && step === 2 ? back() : navigation.goBack())} footer={footer}>
      {mode === 'new' && <StepBar steps={['그룹 정보', '함께할 회원']} now={step} />}
      <ErrorBox text={error} />
      {!form && (error ? <Button kind="secondary" label="다시 불러오기" onPress={load} /> : <ActivityIndicator color={color.primary} />)}
      {form && step === 1 && (
        <>
          <Field label="그룹 이름" value={grpNm} onChangeText={setGrpNm} maxLength={50} returnKeyType="done" />
          <View><AppText kind="sub">유형</AppText>{form.types.map((t) => <CheckRow one key={t.dtlCd} label={t.dtlNm} checked={grpTypeCd === t.dtlCd} onToggle={() => setType(t.dtlCd)} />)}</View>
          <Field label="설명 (선택)" value={grpDesc} onChangeText={setDesc} maxLength={500} multiline />
        </>
      )}
      {form && step === 2 && (
        <>
          <AppText kind="sub" tone="text60">고른 회원이 수락하면 그룹 회원이 됩니다.{mode === 'new' ? ' 나중에 추가해도 됩니다.' : ''}</AppText>
          <Field label="친구 이름, 또는 번호·이메일·친구 코드" value={q} onChangeText={(v) => { setQ(v); setError(null); }} returnKeyType="search" onSubmitEditing={() => { if (canFind) void find(); }} maxLength={200} />
          {canFind && !friends.length && <Button kind="secondary" label="이 값으로 회원 찾기" busy={busy === 'find'} onPress={find} />}
          {picked.some((p) => 'findToken' in p.who) && <Card title="찾아서 고른 회원">{picked.filter((p) => 'findToken' in p.who).map((p) => <PersonRow key={p.key} name={p.dispNm} checked onPress={() => toggle(p)} right={<IconCircleCheckFilled size={26} color={color.primary} />} label={`${p.dispNm} 빼기`} />)}</Card>}
          {friends.length > 0 && (
            <Card title="친구에서 고르기">
              {friends.map((f) => <PersonRow key={f.userId} name={f.dispNm} off={f.inGroupYn === 'Y'} checked={isOn(f.userId)} onPress={f.inGroupYn === 'Y' ? undefined : () => toggle({ key: f.userId, dispNm: f.dispNm, who: { userId: f.userId } })} right={f.inGroupYn === 'Y' ? <Badge text="이미 있음" tone="mute" /> : isOn(f.userId) ? <IconCircleCheckFilled size={26} color={color.primary} /> : <IconCircle size={26} color={color.text40} />} />)}
            </Card>
          )}
          {!form.friends.length && !q && <AppText tone="text60" center style={{ padding: space[4] }}>아직 친구가 없습니다. 번호나 이메일로 찾을 수 있습니다.</AppText>}
          <Card><LinkRow last label="가입하지 않은 사람 초대" sub="링크를 만들어 문자나 메신저로 보내기" onPress={() => navigation.navigate('A_Dawon_MBR_INV_REG_020000', grpId ? { grpId } : undefined)} /></Card>
        </>
      )}
    </Screen>
  );
}
