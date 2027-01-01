import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Modal, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from './AppText';
import { useModalTurn } from '../lib/useModalTurn';
import { useKeyboardOpen } from '../lib/useKeyboardOpen';
import { color, size, space } from '../styles/tokens';
import { Press } from './Press';

type Props = { open: boolean; title: string; onClose: () => void; children?: ReactNode; footer?: ReactNode; tall?: boolean };

/** 아래에서 올라오는 창 — 뒤로 버튼이나 바깥을 누르면 닫힙니다. 창 위에 창을 겹치지 않습니다(18_APP.md §5.1) */
export function Sheet({ open, title, onClose, children, footer, tall }: Props) {
  const inset = useSafeAreaInsets();
  const bottom = useKeyboardOpen() ? 0 : inset.bottom;
  const { shown, onDismiss } = useModalTurn(open);
  return (
    <Modal visible={shown} onDismiss={onDismiss} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView style={s.dim} behavior="padding">
        <Press style={{ flex: 1 }} onPress={onClose} accessibilityRole="button" accessibilityLabel="닫기" />
        <View style={[s.sheet, tall ? { height: '88%' } : { maxHeight: '88%' }, { paddingBottom: space[4] + bottom }]} accessibilityViewIsModal>
          <View style={s.grip} />
          <AppText kind="head" accessibilityRole="header">{title}</AppText>
          <ScrollView style={tall ? { flex: 1 } : { flexGrow: 0, flexShrink: 1 }} keyboardShouldPersistTaps="handled" keyboardDismissMode="interactive">{children}</ScrollView>
          {footer && <View style={{ gap: space[2] }}>{footer}</View>}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
const s = StyleSheet.create({
  dim: { flex: 1, backgroundColor: color.dim },
  sheet: { width: '100%', maxWidth: size.maxWidth, alignSelf: 'center', backgroundColor: color.card, borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: space[4], paddingTop: space[2], gap: space[4] },
  grip: { width: 36, height: 4, borderRadius: 2, backgroundColor: color.border, alignSelf: 'center' },
});
