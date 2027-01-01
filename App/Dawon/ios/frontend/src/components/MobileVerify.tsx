import { useEffect, useRef, useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { IconCircleCheck } from './icons';
import { AppText } from './AppText';
import { Button } from './Button';
import { Field, type InputRef } from './Field';
import { API_CODE, ApiError, errorText } from '../api/http';
import { formatMobile, isMobile, mmss, onlyDigits } from '../lib/rules';
import { color, size, space, type } from '../styles/tokens';
import { Press } from './Press';

export type SentCode = { smsAuthId: string; expireSec: number; resendAfterSec: number };
type Props = { mobile: string; onMobile: (v: string) => void; verified: boolean; onVerified: (token: string) => void; send: (mobileNo: string) => Promise<SentCode>; verify: (smsAuthId: string, code: string) => Promise<{ verifyToken: string }>; label?: string; sentText?: string };
const LEN = 6;

/** 휴대전화 인증 — 번호 → 인증번호 6자리. 문자로 온 번호를 자동으로 채우고, 6자리가 되면 바로 확인합니다 */
export function MobileVerify({ mobile, onMobile, verified, onVerified, send, verify, label = '휴대전화 번호', sentText = '인증번호를 보냈습니다' }: Props) {
  const [sent, setSent] = useState<{ id: string; expireAt: number; resendAt: number } | null>(null);
  const [now, setNow] = useState(Date.now());
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState<'send' | 'verify' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [focus, setFocus] = useState(false);
  const box = useRef<InputRef>(null);
  const live = useRef(true);
  useEffect(() => { live.current = true; return () => { live.current = false; }; }, []);
  useEffect(() => {
    if (!sent || verified) return undefined;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [sent, verified]);

  const remain = sent ? Math.ceil((sent.expireAt - now) / 1000) : 0;
  const waitSec = sent ? Math.ceil((sent.resendAt - now) / 1000) : 0;
  const expired = Boolean(sent) && !verified && remain <= 0;

  const onSend = async () => {
    setBusy('send'); setError(null);
    try {
      const r = await send(mobile);
      if (!live.current) return;
      const t = Date.now();
      setNow(t); setCode('');
      setSent({ id: r.smsAuthId, expireAt: t + r.expireSec * 1000, resendAt: t + r.resendAfterSec * 1000 });
      setTimeout(() => box.current?.focus(), 100);
    } catch (e) { if (live.current) setError(errorText(e)); } finally { if (live.current) setBusy(null); }
  };
  const onCode = async (v: string) => {
    const d = onlyDigits(v).slice(0, LEN);
    setCode(d);
    if (d.length < LEN || !sent || busy) return;
    setBusy('verify'); setError(null);
    try {
      const r = await verify(sent.id, d);
      if (live.current) onVerified(r.verifyToken);
    } catch (e) {
      if (!live.current) return;
      const again = e instanceof ApiError && (e.code === API_CODE.FORBIDDEN || e.code === API_CODE.NOT_FOUND);
      setError(again ? `${errorText(e)} 다시 받기를 눌러 주세요.` : errorText(e));
      setCode('');
    } finally { if (live.current) setBusy(null); }
  };

  return (
    <View style={{ gap: space[4] }}>
      <Field
        label={label} value={formatMobile(mobile)} onChangeText={(v) => { onMobile(onlyDigits(v).slice(0, 11)); setSent(null); setError(null); }}
        editable={!verified} keyboardType="number-pad" autoComplete="tel" placeholder="010-0000-0000" maxLength={13} error={sent ? null : error}
      />
      {verified ? (
        <View style={s.row} accessibilityLiveRegion="polite"><IconCircleCheck size={20} color={color.success} /><AppText tone="success">인증되었습니다</AppText></View>
      ) : (
        <Button kind="secondary" label={sent ? (waitSec > 0 ? `다시 받기 (${waitSec}초)` : '다시 받기') : '인증번호 받기'} busy={busy === 'send'} disabled={!isMobile(mobile) || waitSec > 0} onPress={onSend} />
      )}
      {sent && !verified && (
        <View style={{ gap: space[2] }}>
          <View style={[s.row, { justifyContent: 'space-between', flexWrap: 'wrap' }]}>
            <AppText kind="sub" tone="text60">{sentText}</AppText>
            <AppText kind="sub" tone={remain < 60 ? 'alert' : 'text60'}>남은 시간 {mmss(remain)}</AppText>
          </View>
          <Press onPress={() => box.current?.focus()} style={s.boxes} accessible={false}>
            {Array.from({ length: LEN }, (_, i) => (
              <View key={i} style={[s.box, focus && i === Math.min(code.length, LEN - 1) && s.on]}><AppText kind="title" maxFontSizeMultiplier={1.2}>{code[i] ?? ''}</AppText></View>
            ))}
            <TextInput
              cursorColor={color.primary} selectionColor={color.primary40}
              ref={box} value={code} onChangeText={onCode} editable={!expired && busy !== 'verify'} keyboardType="number-pad" maxLength={LEN} autoComplete="one-time-code" textContentType="oneTimeCode"
              onFocus={() => setFocus(true)} onBlur={() => setFocus(false)} caretHidden accessibilityLabel="인증번호 6자리" style={s.hidden}
            />
          </Press>
          {(expired || error) && <AppText kind="sub" tone="alert" accessibilityLiveRegion="polite">{expired ? '인증 시간이 지났습니다. 다시 받기를 눌러 주세요.' : error}</AppText>}
        </View>
      )}
    </View>
  );
}
const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
  boxes: { flexDirection: 'row', gap: space[2] },
  box: { flex: 1, height: 56, borderRadius: size.radiusButton, borderWidth: 1, borderColor: color.border, backgroundColor: color.card, alignItems: 'center', justifyContent: 'center' },
  on: { borderColor: color.primary, borderWidth: 2 },
  hidden: { ...type.title, position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, color: 'transparent', opacity: 0.02, outlineWidth: 0 },
});
