import { Platform, Pressable, StyleSheet, View } from 'react-native';
import { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { AppText } from './AppText';
import { Field } from './Field';
import { IconCalendar } from './icons';
import { clock } from '../lib/people';
import { dayText, todayKst } from '../lib/task';
import { color, size, space } from '../styles/tokens';

type Props = { label: string; value: string; onChange: (v: string) => void; dateOnly?: boolean; min?: string; error?: string | null };
const buttons = { positiveButton: { label: '확인', textColor: color.primary }, negativeButton: { label: '취소', textColor: color.text60 } };
const p = (n: number) => String(n).padStart(2, '0');

/** 날짜·시각 고르기 — 안드로이드 대화상자(날짜 → 시각). value 는 'YYYY-MM-DD' 또는 'YYYY-MM-DD HH:mm' (한국 시각 글자) */
export function DateField({ label, value, onChange, dateOnly, min, error }: Props) {
  if (Platform.OS === 'web') return <Field label={label} value={value} onChangeText={onChange} error={error} />; // 미리보기용
  const open = () => {
    const v = value || min || `${todayKst()} 09:00`;
    const day = (x: string) => new Date(Number(x.slice(0, 4)), Number(x.slice(5, 7)) - 1, Number(x.slice(8, 10)), Number(x.slice(11, 13) || 0), Number(x.slice(14, 16) || 0));
    DateTimePickerAndroid.open({
      mode: 'date', value: day(v), minimumDate: min ? day(min.slice(0, 10)) : undefined,
      ...buttons,
      onValueChange: (_, d) => {
        const date = `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
        if (dateOnly) { onChange(date); return; }
        DateTimePickerAndroid.open({ mode: 'time', value: day(v), ...buttons, onValueChange: (_e, t) => { onChange(`${date} ${p(t.getHours())}:${p(t.getMinutes())}`); } });
      },
    });
  };
  const shown = value ? `${dayText(value)}${dateOnly ? '' : ` ${clock(value)}`}` : '골라 주세요';
  return (
    <View style={{ gap: space[1] + 2 }}>
      <AppText kind="sub">{label}</AppText>
      <Pressable onPress={open} accessibilityRole="button" accessibilityLabel={`${label}, ${shown}`} android_ripple={{ color: color.text10 }} style={[s.box, Boolean(error) && { borderColor: color.alert }]}>
        <AppText tone={value ? 'text' : 'text60'} style={{ flex: 1 }}>{shown}</AppText>
        <IconCalendar size={22} color={color.text60} />
      </Pressable>
      {error ? <AppText kind="sub" tone="alert">{error}</AppText> : null}
    </View>
  );
}
const s = StyleSheet.create({ box: { minHeight: size.control, flexDirection: 'row', alignItems: 'center', gap: space[2], paddingHorizontal: space[4], paddingVertical: space[2], backgroundColor: color.card, borderWidth: 1, borderColor: color.border, borderRadius: size.radiusButton, overflow: 'hidden' } });
