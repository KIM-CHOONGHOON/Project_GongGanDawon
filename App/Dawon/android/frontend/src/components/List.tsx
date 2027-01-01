// 목록 부품 — 얼굴 글자, 회원 줄, 배지, 나눔 탭, 불러오는 중, 새로고침 되는 목록
import type { ReactElement, ReactNode } from 'react';
import { ActivityIndicator, FlatList, Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { AppText } from './AppText';
import { Button } from './Button';
import { Empty } from './Empty';
import { color, size, space } from '../styles/tokens';

export function Face({ name, small, off }: { name: string; small?: boolean; off?: boolean }) {
  const d = small ? 36 : 44;
  return <View style={[s.face, { width: d, height: d, borderRadius: d / 2 }, off && { opacity: 0.5 }]} importantForAccessibility="no-hide-descendants"><AppText kind="strong" tone="primary" maxFontSizeMultiplier={1.2}>{[...name.trim()][0] ?? '?'}</AppText></View>;
}
export function Badge({ count, text, tone = 'alert' }: { count?: number; text?: string; tone?: 'alert' | 'line' | 'dark' | 'mute' }) {
  if (count === 0) return null;
  const label = text ?? (count! > 99 ? '99+' : String(count));
  return <View style={[s.badge, s[tone]]}><AppText kind="micro" tone={tone === 'line' ? 'primary' : tone === 'mute' ? 'text60' : 'card'} maxFontSizeMultiplier={1.3}>{label}</AppText></View>;
}

type RowProps = { name: string; sub?: string | null; onPress?: () => void; onLongPress?: () => void; right?: ReactNode; marks?: ReactNode; off?: boolean; label?: string; checked?: boolean };
/** 회원·대화방 한 줄 — 이름 1줄 + 보조 1줄, 오른쪽에 상태 하나 */
export function PersonRow({ name, sub, onPress, onLongPress, right, marks, off, label, checked }: RowProps) {
  return (
    <Pressable onPress={onPress} onLongPress={onLongPress} disabled={!onPress && !onLongPress} android_ripple={{ color: color.text10 }} style={s.row} accessibilityRole={checked === undefined ? (onPress ? 'button' : undefined) : 'checkbox'} accessibilityState={checked === undefined ? undefined : { checked }} accessibilityLabel={label}>
      <Face name={name} off={off} />
      <View style={s.mid}>
        <View style={s.names}><AppText kind="strong" numberOfLines={1} tone={off ? 'text60' : 'text'} style={{ flexShrink: 1 }}>{name}</AppText>{marks}</View>
        {sub ? <AppText kind="sub" tone="text60" numberOfLines={1}>{sub}</AppText> : null}
      </View>
      {right}
    </Pressable>
  );
}

/** 나눔 탭 — 3개까지. 좁으면 옆으로 밀림 */
export function Segments<T extends string>({ items, value, onChange }: { items: { key: T; label: string; count?: number }[]; value: T; onChange: (k: T) => void }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.segBar} contentContainerStyle={s.segs} keyboardShouldPersistTaps="handled">
      {items.map((i) => (
        <Pressable key={i.key} onPress={() => onChange(i.key)} accessibilityRole="tab" accessibilityState={{ selected: i.key === value }} style={[s.seg, i.key === value && s.segOn]}>
          <AppText kind={i.key === value ? 'strong' : 'body'} tone={i.key === value ? 'primary' : 'text60'}>{i.label}</AppText>
          {i.count ? <Badge count={i.count} /> : null}
        </Pressable>
      ))}
    </ScrollView>
  );
}

type ListProps<T> = { data: T[] | null; error: string | null; keyOf: (i: T) => string; row: (i: T) => ReactElement; empty: ReactElement; reload: () => void; pull: () => void; pulling: boolean; header?: ReactElement | null; onEnd?: () => void; footer?: ReactElement | null };
/** 새로고침 되는 목록 — 불러오는 중·오류·빈 목록까지 처리 */
export function PullList<T>({ data, error, keyOf, row, empty, reload, pull, pulling, header, onEnd, footer }: ListProps<T>) {
  return (
    <FlatList
      data={data ?? []} keyExtractor={keyOf} renderItem={({ item }) => row(item)} ItemSeparatorComponent={Line} ListHeaderComponent={header ?? undefined} ListFooterComponent={footer ?? undefined} onEndReached={onEnd} onEndReachedThreshold={0.4} style={{ flex: 1 }} contentContainerStyle={s.list} keyboardShouldPersistTaps="handled"
      refreshControl={<RefreshControl refreshing={pulling} onRefresh={pull} colors={[color.primary]} tintColor={color.primary} />}
      ListEmptyComponent={data ? empty : error ? <Empty title={error} action={{ label: '다시 불러오기', onPress: reload }} /> : <ActivityIndicator color={color.primary} style={{ marginTop: space[8] }} />}
    />
  );
}
export const Line = () => <View style={s.gap} />;
export function SheetActions({ items }: { items: { label: string; onPress: () => void; danger?: boolean }[] }) {
  return <View>{items.map((i) => <Button key={i.label} kind={i.danger ? 'dangerText' : 'text'} label={i.label} onPress={i.onPress} style={s.action} />)}</View>;
}
const s = StyleSheet.create({
  face: { backgroundColor: color.primary10, alignItems: 'center', justifyContent: 'center' },
  badge: { minWidth: 20, minHeight: 20, borderRadius: 999, paddingHorizontal: 6, alignItems: 'center', justifyContent: 'center' },
  alert: { backgroundColor: color.alert },
  dark: { backgroundColor: color.text },
  mute: { backgroundColor: color.text10 },
  line: { borderWidth: 1, borderColor: color.primary },
  gap: { height: 1, backgroundColor: color.border, marginLeft: 72 },
  row: { minHeight: 68, flexDirection: 'row', alignItems: 'center', gap: space[3], paddingHorizontal: space[4], paddingVertical: space[2] },
  mid: { flex: 1, minWidth: 0 },
  names: { flexDirection: 'row', alignItems: 'center', gap: space[1] + 2 },
  segBar: { flexGrow: 0, borderBottomWidth: 1, borderBottomColor: color.border },
  segs: { paddingHorizontal: space[2] },
  seg: { minHeight: size.touch, flexDirection: 'row', alignItems: 'center', gap: space[1], paddingHorizontal: space[3], borderBottomWidth: 2, borderBottomColor: 'transparent' },
  segOn: { borderBottomColor: color.primary },
  list: { flexGrow: 1, width: '100%', maxWidth: size.maxWidth, alignSelf: 'center', paddingBottom: space[6] },
  action: { alignItems: 'flex-start', paddingHorizontal: space[2] },
});
