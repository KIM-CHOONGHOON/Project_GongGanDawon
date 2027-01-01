import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { IconArrowLeft } from './icons';
import { AppText } from './AppText';
import { useKeyboardOpen } from '../lib/useKeyboardOpen';
import { useAuth } from '../state/auth';
import { color, size, space } from '../styles/tokens';

type Props = { title?: string; onBack?: () => void; right?: ReactNode; children: ReactNode; footer?: ReactNode; top?: ReactNode; scroll?: boolean; flush?: boolean; inTab?: boolean };

/**
 * 화면 틀 — 제목 줄, 본문, 아래 고정 버튼(footer).
 * 키보드가 올라오면 아래 버튼이 그 위에 붙고, 태블릿에서는 본문 폭을 560 으로 제한합니다.
 */
export function Screen({ title, onBack, right, children, footer, top, scroll = true, flush, inTab }: Props) {
  const inset = useSafeAreaInsets();
  const bottom = useKeyboardOpen() ? 0 : inset.bottom;
  const { width } = useWindowDimensions();
  const { online } = useAuth();
  const pad = width < 360 ? space[3] : space[4];
  const body = <View style={[s.inner, { padding: pad }, !scroll && s.fill, flush && s.flush]}>{children}</View>;
  return (
    <KeyboardAvoidingView style={s.root} behavior="padding">
      <View style={{ paddingTop: inset.top, backgroundColor: color.bg }}>
        {(title || onBack || right) && (
          <View style={s.header}>
            {onBack ? (
              <Pressable onPress={onBack} style={s.back} accessibilityRole="button" accessibilityLabel="뒤로" android_ripple={{ color: color.text10, borderless: true }}>
                <IconArrowLeft size={24} color={color.text} />
              </Pressable>
            ) : <View style={{ width: pad }} />}
            <AppText kind="title" numberOfLines={1} accessibilityRole="header" style={s.title}>{title}</AppText>
            {right}
          </View>
        )}
        {!online && <AppText kind="sub" center style={s.offline} accessibilityLiveRegion="polite">인터넷 연결을 확인해 주세요</AppText>}
        {top}
      </View>
      {scroll ? <ScrollView style={s.fill} contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">{body}</ScrollView> : body}
      {footer && <View style={[s.footer, { paddingHorizontal: pad, paddingBottom: space[3] + (inTab ? 0 : bottom) }]}><View style={s.footerInner}>{footer}</View></View>}
      {!footer && !inTab && <View style={{ height: bottom }} />}
    </KeyboardAvoidingView>
  );
}
const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: color.bg },
  fill: { flex: 1 },
  header: { minHeight: size.header, flexDirection: 'row', alignItems: 'center' },
  back: { width: size.touch + 4, height: size.touch, alignItems: 'center', justifyContent: 'center' },
  title: { flex: 1 },
  offline: { backgroundColor: color.primary10, paddingVertical: space[1] },
  inner: { flexGrow: 1, width: '100%', maxWidth: size.maxWidth, alignSelf: 'center', gap: space[4] },
  flush: { padding: 0, gap: 0, maxWidth: undefined },
  footer: { paddingTop: space[3], backgroundColor: color.bg, borderTopWidth: 1, borderTopColor: color.border },
  footerInner: { width: '100%', maxWidth: size.maxWidth - 32, alignSelf: 'center', gap: space[2] },
});
