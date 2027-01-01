import { Pressable, type PressableProps } from 'react-native';

/** 누르는 곳 — iOS 는 물결 대신 누르는 동안 흐려집니다 */
export function Press({ style, disabled, ...rest }: PressableProps) {
  return <Pressable {...rest} disabled={disabled} style={(st) => [typeof style === 'function' ? style(st) : style, st.pressed && !disabled && { opacity: 0.6 }]} />;
}
