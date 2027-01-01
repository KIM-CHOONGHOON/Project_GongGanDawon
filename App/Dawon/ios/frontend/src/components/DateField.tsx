import { useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { AppText } from './AppText';
import { Button } from './Button';
import { Field } from './Field';
import { IconCalendar } from './icons';
import { Press } from './Press';
import { Sheet } from './Sheet';
import { clock } from '../lib/people';
import { dayText, todayKst } from '../lib/task';
import { color, size, space } from '../styles/tokens';

type Props = { label: string; value: string; onChange: (v: string) => void; dateOnly?: boolean; min?: string; error?: string | null };
const p = (n: number) => String(n).padStart(2, '0');
const toDate = (x: string) => new Date(Number(x.slice(0, 4)), Number(x.slice(5, 7)) - 1, Number(x.slice(8, 10)), Number(x.slice(11, 13) || 0), Number(x.slice(14, 16) || 0));

/** 날짜·시각 고르기 — iOS 돌림판을 아래 창에. value 는 'YYYY-MM-DD' 또는 'YYYY-MM-DD HH:mm' (한국 시각 글자) */
export function DateField({ label, value, onChange, dateOnly, min, error }: Props) {
  const [pick, setPick] = useState<Date | null>(null); // 창이 열려 있는 동안 고르는 값
  if (Platform.OS === 'web') return <Field label={label} value={value} onChangeText={onChange} error={error} />; // 미리보기용
  const done = () => {
    if (!pick) return;
    const date = `${pick.getFullYear()}-${p(pick.getMonth() + 1)}-${p(pick.getDate())}`;
    onChange(dateOnly ? date : `${date} ${p(pick.getHours())}:${p(pick.getMinutes())}`);
    setPick(null);
  };
  const shown = value ? `${dayText(value)}${dateOnly ? '' : ` ${clock(value)}`}` : '골라 주세요';
  return (
    <View style={{ gap: space[1] + 2 }}>
      <AppText kind="sub">{label}</AppText>
      <Press onPress={() => setPick(toDate(value || min || `${todayKst()} 09:00`))} accessibilityRole="button" accessibilityLabel={`${label}, ${shown}`} style={[s.box, Boolean(error) && { borderColor: color.alert }]}>
        <AppText tone={value ? 'text' : 'text60'} style={{ flex: 1 }}>{shown}</AppText>
        <IconCalendar size={22} color={color.text60} />
      </Press>
      {error ? <AppText kind="sub" tone="alert">{error}</AppText> : null}
      <Sheet open={Boolean(pick)} title={label} onClose={() => setPick(null)} footer={<><Button label="확인" onPress={done} /><Button kind="text" label="취소" onPress={() => setPick(null)} /></>}>
        {pick && <DateTimePicker mode={dateOnly ? 'date' : 'datetime'} display="spinner" locale="ko-KR" themeVariant="light" textColor={color.text} value={pick} minimumDate={min ? toDate(min.slice(0, 10)) : undefined} onValueChange={(_, d) => setPick(d)} style={{ alignSelf: 'center' }} />}
      </Sheet>
    </View>
  );
}
const s = StyleSheet.create({ box: { minHeight: size.control, flexDirection: 'row', alignItems: 'center', gap: space[2], paddingHorizontal: space[4], paddingVertical: space[2], backgroundColor: color.card, borderWidth: 1, borderColor: color.border, borderRadius: size.radiusButton } });
