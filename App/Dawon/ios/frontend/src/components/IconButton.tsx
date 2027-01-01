import type { ReactNode } from 'react';
import { StyleSheet } from 'react-native';
import { color, size } from '../styles/tokens';
import { Press } from './Press';

/** 그림 단추 — 이름(label)을 꼭 붙입니다 */
export function IconButton({ label, onPress, children, disabled }: { label: string; onPress: () => void; children: ReactNode; disabled?: boolean }) {
  return <Press onPress={onPress} disabled={disabled} hitSlop={2} accessibilityRole="button" accessibilityLabel={label} style={[s.b, disabled && { opacity: 0.4 }]}>{children}</Press>;
}
const s = StyleSheet.create({ b: { width: size.touch, height: size.touch, alignItems: 'center', justifyContent: 'center' } });
