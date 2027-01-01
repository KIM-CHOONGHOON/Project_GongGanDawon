import type { ReactNode } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { color, size } from '../styles/tokens';

/** 그림 단추 — 이름(label)을 꼭 붙입니다 */
export function IconButton({ label, onPress, children, disabled }: { label: string; onPress: () => void; children: ReactNode; disabled?: boolean }) {
  return <Pressable onPress={onPress} disabled={disabled} hitSlop={2} accessibilityRole="button" accessibilityLabel={label} android_ripple={{ color: color.text10, borderless: true }} style={[s.b, disabled && { opacity: 0.4 }]}>{children}</Pressable>;
}
const s = StyleSheet.create({ b: { width: size.touch, height: size.touch, alignItems: 'center', justifyContent: 'center' } });
