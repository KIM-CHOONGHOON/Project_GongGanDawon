// A_Dawon_MBR_PRF_DEL_040100 — 회원 탈퇴 (안드로이드)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_MBR_PRF_DEL_040100 (회원 탈퇴).md
// 무엇이 지워지고 남는지 먼저 보고(1단계), 비밀번호를 넣어 탈퇴합니다(2단계). 되돌릴 수 없습니다.
import { useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { usePreventRemove } from '@react-navigation/native';
import { AppText } from '../../components/AppText';
import { Button } from '../../components/Button';
import { Field } from '../../components/Field';
import { Card, CheckRow, ErrorBox, StepBar } from '../../components/Parts';
import { Screen } from '../../components/Screen';
import { useToast } from '../../components/Toast';
import { API_CODE, ApiError, dropSession, errorText } from '../../api/http';
import { fetchInfo, withdraw } from '../../api/A_Dawon_MBR_PRF_DEL_040100.api';
import { useLoad } from '../../lib/useLoad';
import type { ScreenProps } from '../../navigation/types';
import { color, space } from '../../styles/tokens';

const Lines = ({ title, items }: { title: string; items: string[] }) => (
  <Card title={title}><View style={{ padding: space[4], gap: space[2] }}>{items.map((t) => <View key={t} style={{ flexDirection: 'row', gap: space[2] }}><AppText tone="text60">·</AppText><AppText style={{ flex: 1 }}>{t}</AppText></View>)}</View></Card>
);

export default function A_Dawon_MBR_PRF_DEL_040100({ navigation }: ScreenProps<'A_Dawon_MBR_PRF_DEL_040100'>) {
  const toast = useToast();
  const { data, error: loadError, reload } = useLoad(fetchInfo, []);
  const [step, setStep] = useState<1 | 2>(1);
  const [reasonCd, setReasonCd] = useState('');
  const [password, setPassword] = useState('');
  const [agree, setAgree] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const first = () => { setStep(1); setPassword(''); setError(null); };
  usePreventRemove(step === 2, () => { if (!busy) first(); });

  const submit = async () => {
    if (busy || !agree || !password) return;
    setBusy(true); setError(null);
    try {
      await withdraw(password, reasonCd || null);
    } catch (e) {
      setError(errorText(e)); setPassword(''); setBusy(false);
      if (e instanceof ApiError && e.code === API_CODE.CONFLICT) { setStep(1); void reload(); } // 그사이 그룹장이 된 경우
      return;
    }
    toast.show('탈퇴가 끝났습니다. 그동안 이용해 주셔서 고맙습니다.');
    await dropSession(); // 이 기기에 저장한 로그인도 지우고 로그인 화면으로
  };

  const back = () => navigation.goBack();
  if (!data) return <Screen title="회원 탈퇴" onBack={back}><ErrorBox text={loadError} />{loadError ? <Button kind="secondary" label="다시 불러오기" onPress={reload} /> : <ActivityIndicator color={color.primary} style={{ marginTop: space[8] }} />}</Screen>;
  if (step === 2) {
    return (
      <Screen key="two" title="회원 탈퇴" onBack={first} footer={<Button kind="danger" label="탈퇴하기" busy={busy} disabled={!agree || !password} onPress={submit} />}>
        <StepBar steps={['지워지는 것', '확인']} now={2} />
        <Card title="탈퇴 이유 (선택)"><View style={{ paddingHorizontal: space[4] }}>{data.reasons.map((r) => <CheckRow key={r.dtlCd} one label={r.dtlNm} checked={reasonCd === r.dtlCd} onToggle={() => setReasonCd(reasonCd === r.dtlCd ? '' : r.dtlCd)} />)}</View></Card>
        <Field label="현재 비밀번호" secret value={password} onChangeText={setPassword} autoComplete="current-password" maxLength={64} />
        <CheckRow label="지워진 정보는 되돌릴 수 없다는 것을 확인했습니다" checked={agree} onToggle={() => setAgree((v) => !v)} />
        <ErrorBox text={error} />
      </Screen>
    );
  }
  return (
    <Screen key="one" title="회원 탈퇴" onBack={back} footer={data.canYn === 'Y' ? <Button label="다음" onPress={() => { setError(null); setStep(2); }} /> : data.groups.length > 0 ? <Button label="그룹으로 가기" onPress={() => navigation.navigate('A_Dawon_MBR_GRP_LST_010000')} /> : undefined}>
      {data.canYn === 'Y' && <StepBar steps={['지워지는 것', '확인']} now={1} />}
      <ErrorBox text={error ?? loadError} />
      <AppText>탈퇴하면 바로 처리되고 되돌릴 수 없습니다.</AppText>
      {data.staffYn === 'Y' && <ErrorBox text="공간다원 직원은 바로 탈퇴할 수 없습니다. 다른 직원 관리자가 일반 회원으로 바꾼 뒤에 탈퇴할 수 있습니다." />}
      {data.groups.length > 0 && <><ErrorBox text="다른 회원이 있는 그룹의 그룹장입니다. 그룹장을 넘기거나 그룹을 삭제한 뒤에 탈퇴할 수 있습니다." /><Lines title="내가 그룹장인 그룹" items={data.groups.map((g) => `${g.grpNm} (다른 회원 ${g.otherCnt}명)`)} /></>}
      <Lines title="지워집니다" items={['이메일, 휴대전화, 이름, 대화명, 비밀번호', '사업자 정보와 사업자등록증', `친구 ${data.friendCnt}명과의 관계, 받은 알림`, `참여 중인 대화방 ${data.roomCnt}개와 그룹에서 나갑니다`]} />
      <Lines title="남습니다" items={['내가 쓴 대화와 올린 일정은 다른 회원에게 "탈퇴한 회원"으로 보입니다', '올린 파일은 올린 날부터 15일 뒤에 지워집니다', '약관 동의, 로그인, 신고 기록은 정해진 보관 기간 동안 남습니다']} />
      <AppText kind="sub" tone="text60">지우고 싶은 대화 내용이 있으면 탈퇴하기 전에 공간다원(031-979-3457)으로 알려 주세요.</AppText>
    </Screen>
  );
}
