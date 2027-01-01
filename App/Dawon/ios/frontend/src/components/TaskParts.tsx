import { StyleSheet, View } from 'react-native';
import { AppText } from './AppText';
import { IconAlertTriangle, IconCheck, IconClock, IconHourglass } from './icons';
import { color, space } from '../styles/tokens';

const STS = { PENDING: ['대기', color.text, color.text10, IconClock], DONE: ['완료', color.success, 'rgba(16,185,129,0.1)', IconCheck], DELAYED: ['지연', color.warn, color.primary10, IconHourglass], INCOMPLETE: ['미완료', color.alert, color.alert10, IconAlertTriangle] } as const;
export type StsCd = keyof typeof STS;
export const TYPE_NM: Record<string, string> = { SCHEDULE: '일정', APPOINTMENT: '약속', WORK: '업무' };

export const stsColor = (c: StsCd) => STS[c][1];
export const stsName = (c: StsCd) => STS[c][0];

/** 업무 상태 칩 — 색과 함께 그림·글자로도 구분 (DESIGN_SYSTEM.md §4) */
export function StsChip({ sts, count }: { sts: StsCd; count?: number }) {
  const [nm, fg, bg, Icon] = STS[sts];
  return <View style={[s.chip, { backgroundColor: bg }]}><Icon size={14} color={fg} /><AppText kind="micro" style={{ color: fg }} maxFontSizeMultiplier={1.3}>{nm}{count === undefined ? '' : ` ${count}`}</AppText></View>;
}
const s = StyleSheet.create({ chip: { flexDirection: 'row', alignItems: 'center', gap: 3, borderRadius: 999, paddingHorizontal: space[2], minHeight: 24 } });
