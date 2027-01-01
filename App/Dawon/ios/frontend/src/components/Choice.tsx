import { StyleSheet, View } from 'react-native';
import { AppText } from './AppText';
import { color, size, space } from '../styles/tokens';
import { Press } from './Press';

/** 하나 고르기 — 짧은 보기 2~4개를 한 줄에. 좁거나 글자가 크면 다음 줄로 */
export function Choice<T extends string>({ label, items, value, onChange }: { label: string; items: { key: T; label: string }[]; value: T; onChange: (k: T) => void }) {
  return (
    <View style={s.row} accessibilityRole="radiogroup" accessibilityLabel={label}>
      {items.map((i) => (
        <Press key={i.key} onPress={() => onChange(i.key)} accessibilityRole="radio" accessibilityLabel={i.label} accessibilityState={{ checked: i.key === value }} style={[s.one, i.key === value && s.on]}>
          <AppText kind={i.key === value ? 'strong' : 'body'} tone={i.key === value ? 'primary' : 'text60'}>{i.label}</AppText>
        </Press>
      ))}
    </View>
  );
}
const s = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: space[2] },
  one: { flexGrow: 1, minHeight: size.touch, paddingHorizontal: space[3], borderWidth: 1, borderColor: color.border, borderRadius: size.radiusButton, backgroundColor: color.card, alignItems: 'center', justifyContent: 'center' },
  on: { borderColor: color.primary, backgroundColor: color.primary10 },
});
