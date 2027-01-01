import { ActivityIndicator, Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { AppText } from './AppText';
import { color, font, size, space } from '../styles/tokens';

type Props = { label: string; onPress: () => void; kind?: 'primary' | 'secondary' | 'danger' | 'text' | 'dangerText'; disabled?: boolean; busy?: boolean; small?: boolean; style?: StyleProp<ViewStyle>; hint?: string };

/** 버튼 — 처리하는 동안(busy) 다시 눌리지 않습니다 */
export function Button({ label, onPress, kind = 'primary', disabled, busy, small, style, hint }: Props) {
  const off = disabled || busy;
  const fill = kind === 'primary' ? color.primary : kind === 'danger' ? color.alert : kind === 'secondary' ? color.card : 'transparent';
  const tone = kind === 'primary' || kind === 'danger' ? 'card' : kind === 'dangerText' ? 'alert' : 'primary';
  return (
    <Pressable
      accessibilityRole="button" accessibilityLabel={label} accessibilityHint={hint} accessibilityState={{ disabled: Boolean(off), busy: Boolean(busy) }}
      disabled={off} onPress={onPress} android_ripple={{ color: color.text10 }}
      style={({ pressed }) => [s.base, small && s.small, { backgroundColor: fill }, kind === 'secondary' && s.line, disabled && s.off, pressed && s.pressed, style]}
    >
      {busy ? <ActivityIndicator color={color[tone]} /> : <AppText kind="strong" tone={tone} center style={{ fontFamily: font.bold }}>{label}</AppText>}
    </Pressable>
  );
}
const s = StyleSheet.create({
  base: { minHeight: size.control, borderRadius: size.radiusButton, paddingHorizontal: space[4], paddingVertical: space[2], alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  small: { minHeight: size.touch, paddingHorizontal: space[3] },
  line: { borderWidth: 1, borderColor: color.primary },
  off: { opacity: 0.4 },
  pressed: { opacity: 0.8 },
});
