// A_Dawon_AUT_SGN_REG_010000 — 회원 가입 (안드로이드)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_AUT_SGN_REG_010000 (회원 가입).md
// 작은 화면에 맞춰 4단계: 약관 → 휴대전화 → 이메일·이름 → 비밀번호. 뒤로 가면 앞 단계로 돌아가고 입력한 내용은 남습니다.
import { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import { usePreventRemove } from '@react-navigation/native';
import { AppText } from '../../components/AppText';
import { Button } from '../../components/Button';
import { Empty } from '../../components/Empty';
import { Field, type InputRef } from '../../components/Field';
import { MobileVerify } from '../../components/MobileVerify';
import { Card, CheckRow, ErrorBox, StepBar } from '../../components/Parts';
import { Screen } from '../../components/Screen';
import { Sheet } from '../../components/Sheet';
import { TermsDoc } from '../../components/TermsDoc';
import { adoptRefreshToken, API_CODE, ApiError, errorText } from '../../api/http';
import { checkEmail, fetchInvite, fetchTerms, fetchTermsView, join, sendCode, verifyCode, type AgreeTypeCd, type Invite, type TermsInfo, type TermsView } from '../../api/A_Dawon_AUT_SGN_REG_010000.api';
import { getDevice } from '../../lib/device';
import { isEmail, isPassword } from '../../lib/rules';
import type { ScreenProps } from '../../navigation/types';
import { space } from '../../styles/tokens';

const STEPS = ['약관 동의', '휴대전화 인증', '이메일과 이름', '비밀번호'];
const TERMS: { cd: AgreeTypeCd; label: string; required: boolean }[] = [
  { cd: 'TERMS', label: '서비스 이용약관', required: true },
  { cd: 'PRIVACY', label: '개인정보 수집·이용', required: true },
  { cd: 'AGE14', label: '만 14세 이상입니다', required: true },
  { cd: 'MARKETING', label: '마케팅 정보 수신', required: false },
];
const PW_HINT = '8~64자, 영문과 숫자를 함께 사용';

export default function A_Dawon_AUT_SGN_REG_010000({ navigation, route }: ScreenProps<'A_Dawon_AUT_SGN_REG_010000'>) {
  const inviteCd = route.params?.inviteCd ?? null;
  const [step, setStep] = useState(1);
  const [docs, setDocs] = useState<TermsInfo | null>(null);
  const [agree, setAgree] = useState<Record<AgreeTypeCd, boolean>>({ TERMS: false, PRIVACY: false, AGE14: false, MARKETING: false });
  const [view, setView] = useState<{ cd: AgreeTypeCd; label: string } | null>(null);
  const [doc, setDoc] = useState<TermsView | null>(null);
  const [docError, setDocError] = useState<string | null>(null);
  const [mobile, setMobile] = useState('');
  const [token, setToken] = useState('');
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [pw, setPw] = useState('');
  const [pw2, setPw2] = useState('');
  const [invite, setInvite] = useState<Invite | null>(null);
  const [beFriend, setBeFriend] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<{ refreshToken: string; name: string } | null>(null);
  const nameRef = useRef<InputRef>(null);
  const pw2Ref = useRef<InputRef>(null);
  const mail = email.trim().toLowerCase();

  const loadTerms = () => { setError(null); fetchTerms().then(setDocs).catch((e) => setError(errorText(e))); };
  useEffect(() => {
    loadTerms();
    if (inviteCd) fetchInvite(inviteCd).then(setInvite).catch(() => {}); // 지난 초대여도 가입은 할 수 있음
  }, [inviteCd]);

  // 뒤로 버튼·밀기 → 앞 단계
  const back = () => { setError(null); setStep((n) => (n === 3 ? 1 : n - 1)); }; // 인증을 마친 번호 단계는 건너뜀
  usePreventRemove(!done && step > 1, back);
  const goBack = () => (step > 1 ? back() : navigation.goBack());

  const items = TERMS.filter((t) => t.required || docs?.terms.some((d) => d.agreeTypeCd === t.cd));
  const all = items.every((t) => agree[t.cd]);
  const open = docs?.joinOpenYn === 'Y';

  const showDoc = (t: { cd: AgreeTypeCd; label: string }) => {
    setView(t); setDoc(null); setDocError(null);
    fetchTermsView(t.cd).then(setDoc).catch((e) => setDocError(errorText(e)));
  };
  const nextFromTerms = () => { setError(null); setStep(token ? 3 : 2); };

  const nextFromEmail = async () => {
    if (!isEmail(mail)) { setEmailError('이메일 형식을 확인해 주세요'); return; }
    setBusy(true); setEmailError(null);
    try {
      if ((await checkEmail(mail)).availableYn === 'Y') setStep(4);
      else setEmailError('이미 가입한 이메일입니다');
    } catch (e) { setEmailError(errorText(e)); } finally { setBusy(false); }
  };

  const submit = async () => {
    if (busy || !isPassword(pw, mail, mobile) || pw !== pw2) return;
    setBusy(true); setError(null);
    try {
      const r = await join({
        verifyToken: token, mobileNo: mobile, email: mail, password: pw, userNm: name.trim(), device: await getDevice(), inviteCd: invite ? inviteCd : null, inviteFriendYn: beFriend ? 'Y' : 'N',
        agrees: items.map((t) => ({ agreeTypeCd: t.cd, agreeVer: docs?.terms.find((d) => d.agreeTypeCd === t.cd)?.agreeVer ?? '1.0', agreeYn: agree[t.cd] ? 'Y' : 'N' })),
      });
      setPw(''); setPw2('');
      setDone({ refreshToken: r.refreshToken, name: r.user.userNm });
    } catch (e) {
      setError(errorText(e));
      if (e instanceof ApiError) {
        if (e.code === API_CODE.UNAUTHORIZED) { setToken(''); setStep(2); } // 인증한 지 10분이 지남
        else if (e.detailCd === 'AUT_E_0017') { setError(null); setEmailError(e.message); setStep(3); }
        else if (e.detailCd === 'AUT_E_0019' || e.detailCd === 'AUT_E_0020') { // 가입하는 사이 약관이 바뀜
          setAgree({ TERMS: false, PRIVACY: false, AGE14: false, MARKETING: false }); setStep(1); fetchTerms().then(setDocs).catch(() => {}); }
      }
    } finally { setBusy(false); }
  };

  if (done) {
    return (
      <Screen footer={<Button label="시작하기" busy={busy} onPress={() => { setBusy(true); adoptRefreshToken(done.refreshToken).catch(() => navigation.replace('A_Dawon_AUT_LGN_DTL_020000', { email: mail })); }} />}>
        <Empty title="가입을 환영합니다" text={`${done.name} 님, 공간다원 회원이 되었습니다`} />
      </Screen>
    );
  }

  const footer = step === 1 ? <Button label="다음" disabled={!open || !items.every((t) => !t.required || agree[t.cd])} onPress={nextFromTerms} />
    : step === 2 ? <Button label="다음" disabled={!token} onPress={() => { setError(null); setStep(3); }} />
      : step === 3 ? <Button label="다음" busy={busy} disabled={!mail || !name.trim()} onPress={nextFromEmail} />
        : <Button label="가입하기" busy={busy} disabled={!isPassword(pw, mail, mobile) || pw !== pw2} onPress={submit} />;

  return (
    <Screen title="회원 가입" onBack={goBack} footer={footer}>
      <StepBar steps={STEPS} now={step} />
      <ErrorBox text={error} />
      {step === 1 && (
        <>
          {invite && <Card><View style={{ padding: space[4], gap: space[1] }}><AppText kind="strong">{invite.inviterNm} 님의 초대</AppText>{invite.grpNm && <AppText kind="sub" tone="text60">{invite.grpNm} 그룹</AppText>}</View></Card>}
          {docs && !open && <ErrorBox text="약관을 준비하고 있어 지금은 가입할 수 없습니다." />}
          {!docs && error && <Button kind="secondary" label="다시 불러오기" onPress={loadTerms} />}
          <CheckRow strong label="모두 동의합니다" checked={all} onToggle={() => setAgree((a) => ({ ...a, ...Object.fromEntries(items.map((t) => [t.cd, !all])) }))} />
          <View>
            {items.map((t) => (
              <CheckRow
                key={t.cd} label={`[${t.required ? '필수' : '선택'}] ${t.label}`} checked={agree[t.cd]} onToggle={() => setAgree((a) => ({ ...a, [t.cd]: !a[t.cd] }))}
                right={docs?.terms.some((d) => d.agreeTypeCd === t.cd) ? <Button small kind="text" label="보기" hint={`${t.label} 내용 보기`} onPress={() => showDoc(t)} /> : null}
              />
            ))}
          </View>
        </>
      )}
      {step === 2 && <MobileVerify mobile={mobile} onMobile={setMobile} verified={Boolean(token)} onVerified={setToken} send={sendCode} verify={verifyCode} />}
      {step === 3 && (
        <>
          <Field label="이메일" hint="로그인할 때 씁니다" value={email} onChangeText={(v) => { setEmail(v); setEmailError(null); }} error={emailError} keyboardType="email-address" autoComplete="email" returnKeyType="next" maxLength={100} onSubmitEditing={() => nameRef.current?.focus()} submitBehavior="submit" />
          <Field label="이름" inputRef={nameRef} value={name} onChangeText={setName} autoComplete="name" returnKeyType="done" maxLength={50} />
          {invite?.inviteTypeCd === 'FRIEND' && <CheckRow label={`${invite.inviterNm} 님과 친구 맺기`} checked={beFriend} onToggle={() => setBeFriend((v) => !v)} />}
        </>
      )}
      {step === 4 && (
        <>
          <Field label="비밀번호" secret value={pw} onChangeText={setPw} hint={PW_HINT} ok={isPassword(pw, mail, mobile) ? '쓸 수 있는 비밀번호입니다' : null} autoComplete="new-password" returnKeyType="next" maxLength={64} onSubmitEditing={() => pw2Ref.current?.focus()} submitBehavior="submit" />
          <Field label="비밀번호 확인" inputRef={pw2Ref} secret value={pw2} onChangeText={setPw2} error={pw2 && pw !== pw2 ? '비밀번호가 서로 다릅니다' : null} autoComplete="new-password" returnKeyType="done" maxLength={64} onSubmitEditing={submit} />
        </>
      )}
      <Sheet
        tall open={Boolean(view)} title={view?.label ?? ''} onClose={() => setView(null)}
        footer={<><Button label="동의하기" disabled={!doc} onPress={() => { if (view) setAgree((a) => ({ ...a, [view.cd]: true })); setView(null); }} /><Button kind="text" label="닫기" onPress={() => setView(null)} /></>}
      >
        <ErrorBox text={docError} />
        {doc && <TermsDoc html={doc.html} draft={doc.draftYn === 'Y'} />}
      </Sheet>
    </Screen>
  );
}
