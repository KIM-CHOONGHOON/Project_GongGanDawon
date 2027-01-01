// A_Dawon_AUT_LGN_UPD_020100 — 이메일 찾기·비밀번호 변경 (안드로이드)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_AUT_LGN_UPD_020100 (이메일 찾기·비밀번호 변경).md
// 작은 화면이라 탭으로 모으지 않고, 들어온 목적 하나만 단계로 보여 줍니다: 이메일 찾기 / 재설정 / 비밀번호 변경 / 휴대전화 변경
import { useRef, useState } from 'react';
import { usePreventRemove } from '@react-navigation/native';
import { AppText } from '../../components/AppText';
import { Button } from '../../components/Button';
import { Empty } from '../../components/Empty';
import { Field, type InputRef } from '../../components/Field';
import { MobileVerify } from '../../components/MobileVerify';
import { ErrorBox, StepBar } from '../../components/Parts';
import { Screen } from '../../components/Screen';
import { ApiError, errorText } from '../../api/http';
import { changeMobile, changePassword, findEmail, resetPassword, sendCode, verifyCode, type PurposeCd } from '../../api/A_Dawon_AUT_LGN_UPD_020100.api';
import { getDevice } from '../../lib/device';
import { isEmail, isPassword } from '../../lib/rules';
import type { FindMode, ScreenProps } from '../../navigation/types';
import { useAuth } from '../../state/auth';

const TITLE: Record<FindMode, string> = { find: '이메일 찾기', reset: '비밀번호 재설정', change: '비밀번호 변경', mobile: '휴대전화 변경' };
const PURPOSE: Record<FindMode, PurposeCd> = { find: 'FIND_EMAIL', reset: 'RESET_PWD', change: 'RESET_PWD', mobile: 'CHANGE_MOBILE' };
const STEPS: Record<FindMode, string[]> = { find: [], reset: ['이메일과 휴대전화', '새 비밀번호'], change: [], mobile: ['새 번호 인증', '비밀번호 확인'] };
const TOKEN_EXPIRED = 'AUT_E_0016';

export default function A_Dawon_AUT_LGN_UPD_020100({ navigation, route }: ScreenProps<'A_Dawon_AUT_LGN_UPD_020100'>) {
  const { mode } = route.params;
  const { mobileVerified } = useAuth();
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [token, setToken] = useState('');
  const [current, setCurrent] = useState('');
  const [pw, setPw] = useState('');
  const [pw2, setPw2] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<{ title: string; text?: string } | null>(null);
  const pwRef = useRef<InputRef>(null);
  const pw2Ref = useRef<InputRef>(null);
  const mail = email.trim().toLowerCase();
  const pwOk = isPassword(pw, mail, mobile) && pw === pw2;

  const back = () => { setError(null); setStep(1); };
  usePreventRemove(!done && step > 1, back);

  const run = async (job: () => Promise<{ title: string; text?: string }>) => {
    if (busy) return;
    setBusy(true); setError(null);
    try {
      const r = await job();
      setCurrent(''); setPw(''); setPw2('');
      setDone(r);
    } catch (e) {
      if (e instanceof ApiError && e.detailCd === TOKEN_EXPIRED) { setToken(''); setStep(1); }
      setError(errorText(e));
    } finally { setBusy(false); }
  };
  const submit = () => {
    if (mode === 'find') return run(async () => ({ title: (await findEmail(token)).emailMasked, text: '가입한 이메일입니다' }));
    if (mode === 'reset') return run(async () => { await resetPassword({ verifyToken: token, email: mail, newPassword: pw, device: await getDevice() }); return { title: '비밀번호를 바꿨습니다', text: '모든 기기에서 로그아웃했습니다. 새 비밀번호로 로그인해 주세요.' }; });
    if (mode === 'change') return run(async () => { const r = await changePassword({ currentPassword: current, newPassword: pw }); return { title: '비밀번호를 바꿨습니다', text: r.revokedCnt ? `다른 기기 ${r.revokedCnt}대에서 로그아웃했습니다` : undefined }; });
    return run(async () => { const r = await changeMobile({ verifyToken: token, mobileNo: mobile, currentPassword: current }); mobileVerified(); return { title: '휴대전화 번호를 바꿨습니다', text: r.mobileMasked }; });
  };

  if (done) {
    const toLogin = mode === 'find' || mode === 'reset';
    return (
      <Screen footer={<Button label={toLogin ? '로그인하기' : '확인'} onPress={() => (toLogin ? navigation.popTo('A_Dawon_AUT_LGN_DTL_020000', mode === 'reset' ? { email: mail } : undefined) : navigation.goBack())} />}>
        <Empty title={done.title} text={done.text} />
      </Screen>
    );
  }

  const first = step === 1 && mode !== 'change';
  const ready = mode === 'find' ? Boolean(token) : mode === 'change' ? Boolean(current) && pwOk : first ? Boolean(token) && (mode !== 'reset' || isEmail(mail)) : mode === 'reset' ? pwOk : Boolean(current);
  const label = mode === 'find' ? '이메일 찾기' : first ? '다음' : mode === 'mobile' ? '번호 바꾸기' : '비밀번호 바꾸기';
  const next = () => { if (first && mode !== 'find') { setError(null); setStep(2); } else void submit(); };
  const newPw = (
    <>
      <Field label="새 비밀번호" inputRef={pwRef} secret value={pw} onChangeText={setPw} hint="8~64자, 영문과 숫자를 함께 사용. 최근 3번 쓴 비밀번호는 쓸 수 없습니다" ok={isPassword(pw, mail, mobile) ? '쓸 수 있는 비밀번호입니다' : null} autoComplete="new-password" returnKeyType="next" maxLength={64} onSubmitEditing={() => pw2Ref.current?.focus()} submitBehavior="submit" />
      <Field label="새 비밀번호 확인" inputRef={pw2Ref} secret value={pw2} onChangeText={setPw2} error={pw2 && pw !== pw2 ? '비밀번호가 서로 다릅니다' : null} autoComplete="new-password" returnKeyType="done" maxLength={64} />
    </>
  );

  return (
    <Screen title={TITLE[mode]} onBack={() => (step > 1 ? back() : navigation.goBack())} footer={<Button label={label} busy={busy} disabled={!ready} onPress={next} />}>
      {STEPS[mode].length > 0 && <StepBar steps={STEPS[mode]} now={step} />}
      <ErrorBox text={error} />
      {first && (
        <>
          {mode === 'find' && <AppText tone="text60">가입할 때 인증한 휴대전화 번호로 이메일을 찾습니다.</AppText>}
          {mode === 'reset' && <Field label="가입한 이메일" value={email} onChangeText={setEmail} keyboardType="email-address" autoComplete="email" maxLength={100} />}
          <MobileVerify
            label={mode === 'mobile' ? '새 휴대전화 번호' : '휴대전화 번호'} sentText={mode === 'mobile' ? undefined : '가입한 번호라면 인증번호가 도착합니다'} mobile={mobile} onMobile={setMobile} verified={Boolean(token)} onVerified={setToken}
            send={(no) => sendCode(PURPOSE[mode], no)} verify={(id, code) => verifyCode(PURPOSE[mode], id, code)}
          />
        </>
      )}
      {(mode === 'change' || (mode === 'mobile' && step === 2)) && (
        <Field label="현재 비밀번호" secret value={current} onChangeText={setCurrent} autoComplete="current-password" maxLength={128} returnKeyType={mode === 'change' ? 'next' : 'done'} onSubmitEditing={() => { if (mode === 'change') pwRef.current?.focus(); }} submitBehavior={mode === 'change' ? 'submit' : 'blurAndSubmit'} />
      )}
      {(mode === 'change' || (mode === 'reset' && step === 2)) && newPw}
    </Screen>
  );
}
