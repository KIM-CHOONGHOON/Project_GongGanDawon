// A_Dawon_MBR_PRF_UPD_040000 — 회원 정보·사업자 정보 (안드로이드)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_MBR_PRF_UPD_040000 (회원 정보·사업자 정보).md
// 보기 화면에서 하나를 누르면 그것만 고칩니다 — 대화명(한 칸), 사업자 정보(구분 → 등록증 → 사업자 → 주소).
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import { usePreventRemove } from '@react-navigation/native';
import { AppText } from '../../components/AppText';
import { Button } from '../../components/Button';
import { Confirm, type Ask } from '../../components/Confirm';
import { Field } from '../../components/Field';
import { IconCamera, IconFile, IconPhoto } from '../../components/icons';
import { Card, CheckRow, ErrorBox, LinkRow, StepBar } from '../../components/Parts';
import { PhotoViewer } from '../../components/PhotoViewer';
import { Screen } from '../../components/Screen';
import { Sheet } from '../../components/Sheet';
import { useToast } from '../../components/Toast';
import { ApiError, errorText } from '../../api/http';
import { bizFileSource, fetchMyInfo, saveMyInfo, uploadBizFile, type BizForm, type MyInfo } from '../../api/A_Dawon_MBR_PRF_UPD_040000.api';
import { openDocument, pickDocs, pickPhotos, takePhoto, toForm, type Attach } from '../../lib/attach';
import { count } from '../../lib/people';
import { formatBizNo, isBizNo } from '../../lib/rules';
import { useLoad } from '../../lib/useLoad';
import type { ScreenProps } from '../../navigation/types';
import { color, size, space } from '../../styles/tokens';

const KEYS = ['bizRegNo', 'ceoNm', 'bizAddr', 'bizAddrDtl', 'bizCondNm', 'bizItemNm'] as const;
const bizOf = (d: MyInfo): BizForm => ({ ...(Object.fromEntries(KEYS.map((k) => [k, d[k] ?? ''])) as BizForm), bizRegNo: formatBizNo(d.bizRegNo) });
const HINT: Record<string, string> = { NONE: '일반 회원입니다. 사업자 정보를 받지 않습니다.', SELLER: '파는 쪽 사업자입니다.', BUYER: '사는 쪽 사업자입니다.', CARRIER: '배송업체입니다.' };
const READ: Record<string, string> = {
  OK: 'AI가 읽은 내용을 다음 칸에 채웠습니다. 맞는지 확인해 주세요.', NOT_CERT: '사업자등록증으로 보이지 않습니다. 파일을 확인하거나 직접 입력해 주세요.', NOT_CONFIGURED: '지금은 자동으로 읽을 수 없습니다. 직접 입력해 주세요.', SKIPPED: '사업자등록증을 저장했습니다.',
};
const STS = { WAIT: 'text60', VERIFIED: 'success', REJECTED: 'alert' } as const;

export default function A_Dawon_MBR_PRF_UPD_040000(props: ScreenProps<'A_Dawon_MBR_PRF_UPD_040000'>) {
  const { navigation, route } = props;
  const { data, setData, error, reload } = useLoad(fetchMyInfo, []);
  const mode = route.params?.mode;
  const back = () => navigation.goBack();
  if (!data) return <Screen title="내 정보" onBack={back}><ErrorBox text={error} />{error ? <Button kind="secondary" label="다시 불러오기" onPress={reload} /> : <ActivityIndicator color={color.primary} style={{ marginTop: space[8] }} />}</Screen>;
  if (mode === 'nick') return <NickForm info={data} onBack={back} />;
  if (mode === 'biz') return <BizSteps info={data} setInfo={setData} navigation={navigation} />;
  const typeNm = data.bizTypes.find((t) => t.dtlCd === data.userBizTypeCd)?.dtlNm ?? '없음';
  const biz = data.userBizTypeCd !== 'NONE';
  return (
    <Screen title="내 정보" onBack={back}>
      <ErrorBox text={error} />
      <Card title="기본 정보">
        <Value label="이름" value={data.userNm} />
        <Value label="이메일 (로그인 ID)" value={data.emailMasked} />
        <Value label="휴대전화" value={data.mobileMasked ?? '인증한 번호가 없습니다'} />
        <LinkRow label={data.nickNm ?? '대화명 정하기'} sub="대화명 — 모든 대화방에서 보이는 이름" onPress={() => navigation.push('A_Dawon_MBR_PRF_UPD_040000', { mode: 'nick' })} last />
      </Card>
      <Card title="사업자 정보">
        {biz && data.bizVerifyStsCd && <View style={s.value}><AppText kind="sub" tone="text60">직원 확인</AppText><AppText kind="strong" tone={STS[data.bizVerifyStsCd]}>{data.bizVerifyStsNm}</AppText>{data.bizVerifyStsCd === 'REJECTED' && <AppText kind="sub">알림함에서 이유를 보고 고친 뒤 다시 저장해 주세요.</AppText>}</View>}
        {biz && <><Value label="사업자등록번호" value={formatBizNo(data.bizRegNo)} /><Value label="대표자" value={data.ceoNm} /><Value label="업장 주소" value={[data.bizAddr, data.bizAddrDtl].filter(Boolean).join(' ')} /><Value label="업태 · 업종" value={[data.bizCondNm, data.bizItemNm].filter(Boolean).join(' · ')} /></>}
        <LinkRow label={biz ? '사업자 정보 고치기' : '사업자 정보 등록하기'} sub={biz ? typeNm : '판매점, 구매점, 배송사만 등록합니다'} onPress={() => navigation.push('A_Dawon_MBR_PRF_UPD_040000', { mode: 'biz' })} last />
      </Card>
      <Button kind="text" label="회원 탈퇴" onPress={() => navigation.navigate('A_Dawon_MBR_PRF_DEL_040100')} />
    </Screen>
  );
}
const Value = ({ label, value }: { label: string; value: string | null }) => <View style={s.value} accessible><AppText kind="sub" tone="text60">{label}</AppText><AppText>{value || '-'}</AppText></View>;

function NickForm({ info, onBack }: { info: MyInfo; onBack: () => void }) {
  const toast = useToast();
  const [nick, setNick] = useState(info.nickNm ?? '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const save = async () => {
    setBusy(true); setError(null);
    try {
      await saveMyInfo({ ...bizOf(info), nickNm: nick.trim() || null, userBizTypeCd: info.userBizTypeCd });
      toast.show('대화명을 저장했습니다'); onBack();
    } catch (e) { setError(errorText(e)); setBusy(false); }
  };
  return (
    <Screen title="대화명" onBack={onBack} footer={<Button label="저장" busy={busy} disabled={count(nick.trim()) > 20 || nick.trim() === (info.nickNm ?? '')} onPress={save} />}>
      <Field label="대화명" value={nick} onChangeText={setNick} placeholder={info.userNm} maxLength={40} error={error ?? (count(nick.trim()) > 20 ? '20자까지 쓸 수 있습니다' : null)} hint={`비우면 이름(${info.userNm})이 보입니다. 방마다 다른 이름은 대화방 정보에서 정합니다. ${count(nick.trim())}/20`} returnKeyType="done" autoFocus />
    </Screen>
  );
}

const STEPS = ['회원 구분', '사업자등록증', '사업자', '주소'];
function BizSteps({ info, setInfo, navigation }: { info: MyInfo; setInfo: (f: (d: MyInfo | null) => MyInfo | null) => void; navigation: ScreenProps<'A_Dawon_MBR_PRF_UPD_040000'>['navigation'] }) {
  const toast = useToast();
  const [step, setStep] = useState(1);
  const [type, setType] = useState(info.userBizTypeCd);
  const [form, setForm] = useState<BizForm>(() => bizOf(info));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ai, setAi] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [pick, setPick] = useState(false);
  const [view, setView] = useState(false);
  const [ask, setAsk] = useState<Ask | null>(null);
  const [done, setDone] = useState(false);
  const set = (p: Partial<BizForm>) => setForm((f) => ({ ...f, ...p }));
  const none = type === 'NONE';
  const dirty = type !== info.userBizTypeCd || KEYS.some((k) => form[k] !== bizOf(info)[k]);
  useEffect(() => { if (done) navigation.goBack(); }, [done, navigation]);
  // 뒤로 — 앞 단계로, 첫 단계에서 바꾼 것이 있으면 먼저 물음
  usePreventRemove(!done && (step > 1 || dirty), () => {
    if (busy) return;
    if (step > 1) { setError(null); setStep(step - 1); return; }
    setAsk({ title: '저장하지 않고 나갈까요?', text: '바꾼 내용이 사라집니다.', label: '나가기', danger: true, run: async () => setDone(true) });
  });

  const save = async () => {
    const r = await saveMyInfo({ ...form, nickNm: info.nickNm, userBizTypeCd: type });
    toast.show(r.waitYn === 'Y' ? '저장했습니다. 공간다원 직원이 확인합니다' : '저장했습니다');
    setDone(true);
  };
  const submit = async () => {
    setBusy(true); setError(null);
    try { await save(); } catch (e) {
      setError(errorText(e)); setBusy(false);
      if (e instanceof ApiError && e.detailCd === 'MBR_E_0034') setStep(3);
    }
  };
  const next = () => {
    setError(null);
    if (!none) { setStep(step + 1); return; }
    if (info.userBizTypeCd === 'NONE') { navigation.goBack(); return; }
    setAsk({ title: '사업자 정보를 지울까요?', text: '저장한 사업자 정보와 올린 사업자등록증이 지워집니다. 되돌릴 수 없습니다.', label: '지우기', danger: true, run: save });
  };
  const add = async (get: () => Promise<Attach[] | null>) => {
    setPick(false); setError(null); setNote(null);
    await new Promise((r) => { setTimeout(r, 300); }); // 창이 닫힌 뒤에 카메라·고르기 창을 엶
    try {
      const got = await get();
      if (!got) { setError('카메라를 쓸 수 없습니다. 휴대전화 설정에서 공간톡의 카메라 권한을 허용해 주세요'); return; }
      const file = got[0];
      if (!file) return;
      if (file.size > 10 * 1024 * 1024) { setError('파일은 10MB까지 올릴 수 있습니다'); return; }
      setBusy(true);
      const r = await uploadBizFile(await toForm({ aiAgreeYn: ai ? 'Y' : 'N' }, [file], 'file'));
      setInfo((d) => d && { ...d, bizFile: r.bizFile });
      const f = r.extract.fields;
      if (r.extract.status === 'OK' && f) set({ bizRegNo: f.bizRegNo ? formatBizNo(f.bizRegNo) : form.bizRegNo, ceoNm: f.ceoNm ?? form.ceoNm, bizAddr: f.bizAddr ?? form.bizAddr, bizCondNm: f.bizCondNm ?? form.bizCondNm, bizItemNm: f.bizItemNm ?? form.bizItemNm });
      setNote(READ[r.extract.status] ?? '자동으로 읽지 못했습니다. 직접 입력해 주세요.');
    } catch (e) { setError(errorText(e)); } finally { setBusy(false); }
  };
  const show = async () => {
    if (!info.bizFile) return;
    if (info.bizFile.ext !== 'pdf') { setView(true); return; }
    try { await openDocument(bizFileSource(), `${info.bizFile.orgNm}.pdf`); } catch { toast.show('파일을 열지 못했습니다. 잠시 후 다시 시도해 주세요'); }
  };
  const noOk = isBizNo(form.bizRegNo);
  const ok3 = noOk && form.ceoNm.trim() && form.bizCondNm.trim() && form.bizItemNm.trim();
  const footer = step === 1 ? <Button label={none ? '저장' : '다음'} disabled={none && !dirty} onPress={next} />
    : step === 2 ? <Button label={info.bizFile ? '다음' : '나중에 올리고 다음'} busy={busy} onPress={next} />
      : step === 3 ? <Button label="다음" disabled={!ok3} onPress={next} />
        : <Button label="저장" busy={busy} disabled={!form.bizAddr.trim()} onPress={submit} />;
  const refs = useRef<Record<string, { focus: () => void } | null>>({});
  return (
    <Screen key={step} title="사업자 정보" onBack={() => navigation.goBack()} footer={footer}>
      {!none && <StepBar steps={STEPS} now={step} />}
      {step === 1 && (
        <>
          <Card title="회원 구분"><View style={{ paddingHorizontal: space[4] }}>{info.bizTypes.map((t) => <CheckRow key={t.dtlCd} one label={t.dtlNm} checked={type === t.dtlCd} onToggle={() => setType(t.dtlCd)} />)}</View></Card>
          <AppText kind="sub" tone="text60">{HINT[type]}</AppText>
        </>
      )}
      {step === 2 && (
        <>
          <AppText>사업자등록증을 올리면 공간다원 직원이 확인합니다.</AppText>
          {info.bizFile && <Card><LinkRow label={`${info.bizFile.orgNm}.${info.bizFile.ext}`} sub="눌러서 보기" onPress={show} last /></Card>}
          {info.aiExtractYn === 'Y' && <CheckRow label="AI로 내용 읽기에 동의합니다 — 대표자 이름과 주소가 담긴 등록증이 외부 AI(Anthropic Claude)로 전송됩니다" checked={ai} onToggle={() => setAi((v) => !v)} />}
          <Button kind="secondary" label={info.bizFile ? '다른 파일로 바꾸기' : '사업자등록증 올리기'} disabled={busy} onPress={() => setPick(true)} />
          <AppText kind="sub" tone="text60">사진이나 PDF, 10MB까지. 고르면 바로 저장됩니다.</AppText>
          {note && <View style={s.note} accessibilityLiveRegion="polite"><AppText kind="sub">{note}</AppText></View>}
        </>
      )}
      {step === 3 && (
        <>
          <Field label="사업자등록번호" value={form.bizRegNo} onChangeText={(v) => set({ bizRegNo: formatBizNo(v) })} placeholder="000-00-00000" keyboardType="number-pad" maxLength={12} error={form.bizRegNo.length === 12 && !noOk ? '번호를 다시 확인해 주세요' : null} />
          <Field label="대표자" value={form.ceoNm} onChangeText={(v) => set({ ceoNm: v })} maxLength={50} returnKeyType="next" submitBehavior="submit" onSubmitEditing={() => refs.current.cond?.focus()} />
          <Field label="업태" inputRef={(r) => { refs.current.cond = r; }} value={form.bizCondNm} onChangeText={(v) => set({ bizCondNm: v })} placeholder="예: 도소매" maxLength={100} returnKeyType="next" submitBehavior="submit" onSubmitEditing={() => refs.current.item?.focus()} />
          <Field label="업종" inputRef={(r) => { refs.current.item = r; }} value={form.bizItemNm} onChangeText={(v) => set({ bizItemNm: v })} placeholder="예: 의류" maxLength={100} returnKeyType="done" />
        </>
      )}
      {step === 4 && (
        <>
          <Field label="업장 주소" value={form.bizAddr} onChangeText={(v) => set({ bizAddr: v })} placeholder="도로명 주소" maxLength={300} multiline returnKeyType="next" submitBehavior="submit" onSubmitEditing={() => refs.current.dtl?.focus()} />
          <Field label="상세 주소 (선택)" inputRef={(r) => { refs.current.dtl = r; }} value={form.bizAddrDtl} onChangeText={(v) => set({ bizAddrDtl: v })} placeholder="층, 호수" maxLength={200} returnKeyType="done" />
          <AppText kind="sub" tone="text60">사업자 정보를 바꾸면 직원이 다시 확인합니다.</AppText>
        </>
      )}
      <ErrorBox text={error} />
      <Sheet open={pick} title="사업자등록증 올리기" onClose={() => setPick(false)} footer={<Button kind="text" label="닫기" onPress={() => setPick(false)} />}>
        {([['사진 찍기', IconCamera, takePhoto], ['사진 고르기', IconPhoto, () => pickPhotos(1)], ['파일 고르기', IconFile, () => pickDocs({ types: ['image/png', 'image/jpeg', 'image/webp', 'application/pdf'] })]] as const).map(([label, Icon, get]) => (
          <Pressable key={label} onPress={() => { void add(get); }} accessibilityRole="button" android_ripple={{ color: color.text10 }} style={s.pick}><Icon size={24} color={color.text} /><AppText>{label}</AppText></Pressable>
        ))}
      </Sheet>
      {view && info.bizFile && <PhotoViewer name={`${info.bizFile.orgNm}.${info.bizFile.ext}`} source={bizFileSource} onClose={() => setView(false)} />}
      <Confirm ask={ask} onClose={() => setAsk(null)} />
    </Screen>
  );
}
const s = StyleSheet.create({
  value: { paddingHorizontal: space[4], paddingVertical: space[3], borderBottomWidth: 1, borderBottomColor: color.border },
  note: { backgroundColor: color.primary10, borderRadius: size.radiusButton, padding: space[3] },
  pick: { minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: space[3] },
});
