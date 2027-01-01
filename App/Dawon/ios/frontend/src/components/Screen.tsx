import { useState, type ReactNode } from 'react';
import { type LayoutChangeEvent, KeyboardAvoidingView, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { IconChevronLeft } from './icons';
import { AppText } from './AppText';
import { useKeyboardOpen } from '../lib/useKeyboardOpen';
import { useAuth } from '../state/auth';
import { color, size, space } from '../styles/tokens';
import { Press } from './Press';

type Props = { title?: string; onBack?: () => void; right?: ReactNode; children: ReactNode; footer?: ReactNode; top?: ReactNode; scroll?: boolean; flush?: boolean; inTab?: boolean };

/**
 * 화면 틀 — 제목 줄, 본문, 아래 고정 버튼(footer).
 * 뒤로 갈 수 있는 화면은 제목을 가운데에, 아래 탭의 첫 화면은 큰 제목을 왼쪽에 둡니다(iOS 방식). 왼쪽 가장자리를 밀어도 뒤로 갑니다.
 * 키보드가 올라오면 아래 버튼이 그 위에 붙고, 태블릿에서는 본문 폭을 560 으로 제한합니다.
 */
export function Screen({ title, onBack, right, children, footer, top, scroll = true, flush, inTab }: Props) {
  const inset = useSafeAreaInsets();
  const bottom = useKeyboardOpen() ? 0 : inset.bottom;
  const { width } = useWindowDimensions();
  const { online } = useAuth();
  // 제목은 화면 가운데에 둠 — 오른쪽 단추가 넓으면 그만큼 밀되, 제목이 길면 남는 자리까지만
  const [w, setW] = useState({ right: 0, room: 0, text: 0 });
  const measure = (key: 'right' | 'room' | 'text') => (e: LayoutChangeEvent) => { const v = e.nativeEvent.layout.width; setW((p) => (Math.abs(p[key] - v) < 1 ? p : { ...p, [key]: v })); };
  const shift = onBack && right ? Math.max(0, Math.min(w.right - size.touch - 4, w.room - w.text)) / 2 : 0;
  const pad = width < 360 ? space[3] : space[4];
  const body = <View style={[s.inner, { padding: pad }, !scroll && s.fill, flush && s.flush]}>{children}</View>;
  return (
    <KeyboardAvoidingView style={s.root} behavior="padding">
      <View style={{ paddingTop: inset.top, backgroundColor: color.bg }}>
        {(title || onBack || right) && (
          <View style={s.header}>
            {onBack ? (
              <Press onPress={onBack} style={s.back} accessibilityRole="button" accessibilityLabel="뒤로">
                <IconChevronLeft size={28} color={color.text} />
              </Press>
            ) : <View style={{ width: pad }} />}
            <View style={[s.title, Boolean(onBack) && s.center]} onLayout={measure('room')}>
              <AppText kind="title" numberOfLines={1} accessibilityRole="header" onLayout={measure('text')} style={[!onBack && s.large, { transform: [{ translateX: shift }] }]}>{title}</AppText>
            </View>
            {right ? <View style={s.right} onLayout={measure('right')}>{right}</View> : <View style={{ width: onBack ? size.touch + 4 : pad }} />}
          </View>
        )}
        {!online && <AppText kind="sub" center style={s.offline} accessibilityLiveRegion="polite">인터넷 연결을 확인해 주세요</AppText>}
        {top}
      </View>
      {scroll ? <ScrollView style={s.fill} contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled" keyboardDismissMode="interactive">{body}</ScrollView> : body}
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
  center: { alignItems: 'center' },
  large: { fontSize: 28, lineHeight: 36 }, // 아래 탭의 첫 화면
  right: { minWidth: size.touch + 4, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end' },
  offline: { backgroundColor: color.primary10, paddingVertical: space[1] },
  inner: { flexGrow: 1, width: '100%', maxWidth: size.maxWidth, alignSelf: 'center', gap: space[4] },
  flush: { padding: 0, gap: 0, maxWidth: undefined },
  footer: { paddingTop: space[3], backgroundColor: color.bg, borderTopWidth: 1, borderTopColor: color.border },
  footerInner: { width: '100%', maxWidth: size.maxWidth - 32, alignSelf: 'center', gap: space[2] },
});
