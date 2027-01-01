import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react';
import { AccessibilityInfo, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from './AppText';
import { color, size, space } from '../styles/tokens';

const Ctx = createContext<{ show: (text: string) => void }>({ show: () => {} });
export const useToast = () => useContext(Ctx);

/** 잠깐 보이는 안내 — 3초 */
export function ToastProvider({ children }: { children: ReactNode }) {
  const inset = useSafeAreaInsets();
  const [text, setText] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const show = useCallback((t: string) => {
    clearTimeout(timer.current);
    setText(t);
    AccessibilityInfo.announceForAccessibility(t);
    timer.current = setTimeout(() => setText(''), 3000);
  }, []);
  const value = useMemo(() => ({ show }), [show]);
  return (
    <Ctx.Provider value={value}>
      {children}
      {text ? <View pointerEvents="none" style={[s.wrap, { bottom: inset.bottom + 96 }]}><View style={s.box}><AppText kind="sub" tone="card" center>{text}</AppText></View></View> : null}
    </Ctx.Provider>
  );
}
const s = StyleSheet.create({
  wrap: { position: 'absolute', left: space[4], right: space[4], alignItems: 'center' },
  box: { backgroundColor: color.text, borderRadius: size.radiusButton, paddingHorizontal: space[4], paddingVertical: space[3], maxWidth: 480 },
});
