import { useEffect, useRef, useState, type ComponentRef, type ReactNode, type Ref } from 'react';
import { Pressable, StyleSheet, TextInput, View, type TextInputProps } from 'react-native';
import { IconCircleCheck, IconEye, IconEyeOff } from './icons';
import { AppText } from './AppText';
import { color, size, space, type } from '../styles/tokens';

export type InputRef = ComponentRef<typeof TextInput>;
type Props = TextInputProps & { label: string; error?: string | null; ok?: string | null; hint?: string; secret?: boolean; right?: ReactNode; inputRef?: Ref<InputRef> };

/** 입력칸 — 이름은 위, 오류·안내는 바로 아래. secret 이면 보기 단추를 붙입니다 */
export function Field({ label, error, ok, hint, secret, right, inputRef, style, onFocus, onBlur, editable = true, autoFocus, ...rest }: Props) {
  const own = useRef<InputRef | null>(null);
  // 창이 올라오는 중에 포커스를 주면 안드로이드에서 키보드가 나오지 않아, 다 올라온 뒤에 줌
  useEffect(() => {
    if (!autoFocus) return undefined;
    const t = setTimeout(() => own.current?.focus(), 350);
    return () => clearTimeout(t);
  }, [autoFocus]);
  const [focus, setFocus] = useState(false);
  const [show, setShow] = useState(false);
  const note = error || ok || hint;
  return (
    <View style={{ gap: space[1] + 2 }}>
      <AppText kind="sub">{label}</AppText>
      <View style={[s.box, focus && s.focus, Boolean(error) && s.bad, !editable && s.locked]}>
        <TextInput
          ref={(r) => { own.current = r; if (typeof inputRef === 'function') inputRef(r); else if (inputRef) inputRef.current = r; }} {...rest} editable={editable} secureTextEntry={secret && !show} accessibilityLabel={label} accessibilityHint={error ?? undefined}
          maxFontSizeMultiplier={size.fontScaleMax} placeholderTextColor={color.text40} cursorColor={color.primary} selectionColor={color.primary40} underlineColorAndroid="transparent"
          autoCapitalize={rest.autoCapitalize ?? 'none'} autoCorrect={false}
          onFocus={(e) => { setFocus(true); onFocus?.(e); }} onBlur={(e) => { setFocus(false); onBlur?.(e); }}
          style={[s.input, style]}
        />
        {secret && (
          <Pressable onPress={() => setShow((v) => !v)} style={s.eye} accessibilityRole="button" accessibilityLabel={`${label} ${show ? '숨기기' : '보기'}`}>
            {show ? <IconEyeOff size={22} color={color.text60} /> : <IconEye size={22} color={color.text60} />}
          </Pressable>
        )}
        {right}
      </View>
      {note ? (
        <View style={s.note}>
          {!error && ok ? <IconCircleCheck size={16} color={color.success} /> : null}
          <AppText kind="sub" tone={error ? 'alert' : ok ? 'success' : 'text60'} accessibilityLiveRegion={error ? 'polite' : 'none'} style={{ flex: 1 }}>{note}</AppText>
        </View>
      ) : null}
    </View>
  );
}
const s = StyleSheet.create({
  box: { minHeight: size.control, flexDirection: 'row', alignItems: 'center', backgroundColor: color.card, borderWidth: 1, borderColor: color.border, borderRadius: size.radiusButton },
  focus: { borderColor: color.primary },
  bad: { borderColor: color.alert },
  locked: { backgroundColor: color.bg },
  input: { ...type.body, lineHeight: undefined, color: color.text, flex: 1, minWidth: 0, paddingHorizontal: space[4], paddingVertical: space[3], outlineWidth: 0 },
  eye: { width: size.touch, height: size.touch, alignItems: 'center', justifyContent: 'center' },
  note: { flexDirection: 'row', alignItems: 'center', gap: space[1] },
});
