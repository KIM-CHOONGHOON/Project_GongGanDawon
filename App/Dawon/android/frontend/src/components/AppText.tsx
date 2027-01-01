import { Text, type TextProps, type TextStyle } from 'react-native';
import { color, size, type } from '../styles/tokens';

type Props = TextProps & { kind?: keyof typeof type; tone?: 'text' | 'text60' | 'text40' | 'primary' | 'alert' | 'success' | 'card'; center?: boolean };

/** 글자 — 모든 글은 이 부품으로. 휴대전화의 큰 글자 설정을 1.6배까지 따릅니다 */
export function AppText({ kind = 'body', tone = 'text', center, style, ...rest }: Props) {
  const base: TextStyle = { ...type[kind], color: color[tone], textAlign: center ? 'center' : undefined, includeFontPadding: false };
  return <Text maxFontSizeMultiplier={size.fontScaleMax} {...rest} style={[base, style]} />;
}
