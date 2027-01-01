// I_Dawon_AUT_LGN_DTL_020000 — 로그인 (iOS)
// 거래별 MD: docs/App/Dawon/ios/I_Dawon_AUT_LGN_DTL_020000 (로그인).md
import { useEffect, useRef, useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { AppText } from '../../components/AppText';
import { Button } from '../../components/Button';
import { Field, type InputRef } from '../../components/Field';
import { ErrorBox } from '../../components/Parts';
import { Screen } from '../../components/Screen';
import { Sheet } from '../../components/Sheet';
import { ApiError, errorText, keepSession } from '../../api/http';
import { login, type DeviceLimit } from '../../api/I_Dawon_AUT_LGN_DTL_020000.api';
import { getDevice } from '../../lib/device';
import { isEmail, shortDt } from '../../lib/rules';
import type { ScreenProps } from '../../navigation/types';
import { color, size, space } from '../../styles/tokens';
import { Press } from '../../components/Press';

export default function I_Dawon_AUT_LGN_DTL_020000({ navigation, route }: ScreenProps<'I_Dawon_AUT_LGN_DTL_020000'>) {
  const [email, setEmail] = useState(route.params?.email ?? '');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [limit, setLimit] = useState<DeviceLimit | null>(null);
  const [pick, setPick] = useState<string | null>(null);
  const given = route.params?.email;
  useEffect(() => { if (given) { setEmail(given); setPassword(''); } }, [given]); // 재설정·가입을 마치고 돌아온 경우
  const pwRef = useRef<InputRef>(null);
  const mail = email.trim().toLowerCase();

  const submit = async (revokeSessionId: string | null = null) => {
    if (busy) return;
    if (!isEmail(mail) || !password) { setError('이메일과 비밀번호를 입력해 주세요.'); return; }
    setBusy(true); setError(null);
    try {
      await keepSession(await login({ email: mail, password, device: await getDevice(), revokeSessionId })); // 로그인 상태가 바뀌면 첫 화면으로
    } catch (e) {
      const over = e instanceof ApiError && e.detailCd === 'DEVICE_LIMIT' ? (e.data?.deviceLimit as DeviceLimit) : null;
      setPick(null);
      setLimit(over);
      if (!over) setError(errorText(e));
      setBusy(false);
    }
  };

  return (
    <Screen>
      <View style={s.top}>
        <Image source={require('../../../assets/brand/logo-full.png')} style={s.logo} accessibilityLabel="공간다원" />
        <Image source={require('../../../assets/brand/gonggantalk-symbol.png')} style={s.symbol} accessible={false} />
        <AppText kind="title" center>공간톡</AppText>
        <AppText tone="text60" center>함께하는 사람들과 대화하고 일정을 나누세요</AppText>
      </View>
      <Field label="이메일" value={email} onChangeText={setEmail} keyboardType="email-address" autoComplete="email" returnKeyType="next" maxLength={100} onSubmitEditing={() => pwRef.current?.focus()} submitBehavior="submit" />
      <Field label="비밀번호" inputRef={pwRef} secret value={password} onChangeText={setPassword} autoComplete="current-password" returnKeyType="done" maxLength={128} onSubmitEditing={() => submit()} />
      <ErrorBox text={error} />
      <Button label="로그인" busy={busy && !limit} disabled={!email || !password} onPress={() => submit()} />
      <View style={s.links}>
        <Button small kind="text" label="이메일 찾기" onPress={() => navigation.navigate('I_Dawon_AUT_LGN_UPD_020100', { mode: 'find' })} />
        <Button small kind="text" label="비밀번호 재설정" onPress={() => navigation.navigate('I_Dawon_AUT_LGN_UPD_020100', { mode: 'reset' })} />
      </View>
      <View style={{ flex: 1, minHeight: space[4] }} />
      <Button kind="secondary" label="가입하기" onPress={() => navigation.navigate('I_Dawon_AUT_SGN_REG_010000')} />
      <View style={s.links}>
        <Press onPress={() => navigation.navigate('I_Dawon_HOM_PLT_LST_010000')} style={s.terms} accessibilityRole="button"><AppText kind="sub" tone="text60">공간다원 소개</AppText></Press>
        <Press onPress={() => navigation.navigate('I_Dawon_HOM_TRM_LST_040000')} style={s.terms} accessibilityRole="button"><AppText kind="sub" tone="text60">약관과 개인정보처리방침</AppText></Press>
      </View>

      <Sheet
        open={Boolean(limit)} title="로그아웃할 기기를 골라 주세요" onClose={() => setLimit(null)}
        footer={<><Button kind="danger" label="로그아웃하고 로그인" disabled={!pick} busy={busy} onPress={() => submit(pick)} /><Button kind="text" label="취소" onPress={() => setLimit(null)} /></>}
      >
        <View style={{ gap: space[2] }}>
          <AppText tone="text60">{limit?.deviceTypeCd === 'TABLET' ? '태블릿' : '휴대전화'}는 {limit?.limitCnt}대까지 로그인할 수 있습니다.</AppText>
          {limit?.sessions.map((d) => (
            <Press key={d.sessionId} onPress={() => setPick(d.sessionId)} style={[s.device, pick === d.sessionId && s.on]} accessibilityRole="radio" accessibilityState={{ checked: pick === d.sessionId }}>
              <View style={[s.radio, pick === d.sessionId && s.radioOn]} />
              <View style={{ flex: 1 }}>
                <AppText kind="strong" numberOfLines={1}>{d.deviceNm || '이름 없는 기기'}</AppText>
                <AppText kind="sub" tone="text60">최근 사용 {shortDt(d.lastUseDt)}</AppText>
              </View>
            </Press>
          ))}
        </View>
      </Sheet>
    </Screen>
  );
}
const s = StyleSheet.create({
  top: { alignItems: 'center', gap: space[2], paddingVertical: space[4] },
  logo: { height: 28, width: 72, resizeMode: 'contain', alignSelf: 'flex-start' },
  symbol: { width: 88, height: 88, resizeMode: 'contain' },
  links: { flexDirection: 'row', justifyContent: 'center', flexWrap: 'wrap' },
  terms: { minHeight: size.touch, paddingHorizontal: space[3], alignItems: 'center', justifyContent: 'center' },
  device: { flexDirection: 'row', alignItems: 'center', gap: space[3], minHeight: 68, padding: space[3], borderWidth: 1, borderColor: color.border, borderRadius: size.radiusButton },
  on: { borderColor: color.alert },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 1.5, borderColor: color.text40 },
  radioOn: { borderColor: color.alert, borderWidth: 7 },
});
