// 작은 부품 — 체크 줄, 단계 표시, 오류 상자, 묶음 카드, 누르는 줄
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { IconCheck, IconChevronRight } from './icons';
import { AppText } from './AppText';
import { color, size, space } from '../styles/tokens';

export function CheckRow({ label, checked, onToggle, strong, right, one }: { one?: boolean; label: string; checked: boolean; onToggle: () => void; strong?: boolean; right?: ReactNode }) {
  return (
    <View style={s.row}>
      <Pressable style={s.check} onPress={onToggle} accessibilityRole={one ? 'radio' : 'checkbox'} accessibilityState={{ checked }} accessibilityLabel={label}>
        <View style={[s.box, one && s.round, checked && (one ? s.roundOn : s.boxOn)]}>{checked && (one ? <View style={s.dot} /> : <IconCheck size={16} color={color.card} strokeWidth={3} />)}</View>
        <AppText kind={strong ? 'strong' : 'body'} style={{ flex: 1 }}>{label}</AppText>
      </Pressable>
      {right}
    </View>
  );
}

/** 단계 표시 — 막대와 "2/3 휴대전화 인증" */
export function StepBar({ steps, now }: { steps: string[]; now: number }) {
  return (
    <View style={s.steps} accessible accessibilityLabel={`${steps.length}단계 가운데 ${now}단계, ${steps[now - 1]}`}>
      <View style={s.bars}>{steps.map((n, i) => <View key={n} style={[s.bar, i < now && s.barOn]} />)}</View>
      <AppText kind="sub" tone="text60">{now}/{steps.length} {steps[now - 1]}</AppText>
    </View>
  );
}

export function ErrorBox({ text }: { text?: string | null }) {
  return text ? <View style={s.error} accessibilityLiveRegion="assertive"><AppText kind="sub" tone="alert">{text}</AppText></View> : null;
}

export function Card({ title, children }: { title?: string; children: ReactNode }) {
  return <View style={{ gap: space[2] }}>{title && <AppText kind="sub" tone="text60">{title}</AppText>}<View style={s.card}>{children}</View></View>;
}

export function LinkRow({ label, sub, onPress, last, danger }: { label: string; sub?: string; onPress: () => void; last?: boolean; danger?: boolean }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" android_ripple={{ color: color.text10 }} style={[s.link, !last && s.under]}>
      <View style={{ flex: 1 }}><AppText tone={danger ? 'alert' : 'text'}>{label}</AppText>{sub && <AppText kind="sub" tone="text60">{sub}</AppText>}</View>
      <IconChevronRight size={20} color={color.text40} />
    </Pressable>
  );
}
const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  check: { flex: 1, minHeight: size.touch, flexDirection: 'row', alignItems: 'center', gap: space[3] },
  box: { width: 24, height: 24, borderRadius: 6, borderWidth: 1.5, borderColor: color.text40, backgroundColor: color.card, alignItems: 'center', justifyContent: 'center' },
  round: { borderRadius: 12 },
  roundOn: { borderColor: color.primary },
  dot: { width: 12, height: 12, borderRadius: 6, backgroundColor: color.primary },
  boxOn: { backgroundColor: color.primary, borderColor: color.primary },
  steps: { gap: space[2] },
  bars: { flexDirection: 'row', gap: space[1] },
  bar: { flex: 1, height: 4, borderRadius: 2, backgroundColor: color.border },
  barOn: { backgroundColor: color.primary },
  error: { backgroundColor: color.alert10, borderRadius: size.radiusButton, padding: space[3] },
  card: { backgroundColor: color.card, borderWidth: 1, borderColor: color.border, borderRadius: size.radiusCard, overflow: 'hidden' },
  link: { minHeight: 60, flexDirection: 'row', alignItems: 'center', gap: space[2], paddingHorizontal: space[4], paddingVertical: space[2] },
  under: { borderBottomWidth: 1, borderBottomColor: color.border },
});
