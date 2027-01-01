import { Image, StyleSheet, View } from 'react-native';
import { AppText } from './AppText';
import { Button } from './Button';
import { space } from '../styles/tokens';

// 상황 심볼 (DESIGN_SYSTEM.md §5.2) — 이미지를 다시 칠하지 않습니다
const IMG = { default: require('../../assets/brand/gonggantalk-symbol.png'), noTalk: require('../../assets/brand/gonggantalk-no-talk.png'), noScreen: require('../../assets/brand/gonggantalk-no-screen.png'), noWay: require('../../assets/brand/gonggantalk-no-way.png') } as const;
type Props = { symbol?: keyof typeof IMG; title: string; text?: string; action?: { label: string; onPress: () => void } };

/** 빈 화면·완료·막힘 안내 */
export function Empty({ symbol = 'default', title, text, action }: Props) {
  return (
    <View style={s.wrap}>
      <Image source={IMG[symbol]} style={s.img} accessible={false} />
      <AppText kind="head" tone={symbol === 'noWay' ? 'alert' : 'text'} center>{title}</AppText>
      {text && <AppText tone="text60" center>{text}</AppText>}
      {action && <Button label={action.label} onPress={action.onPress} style={s.btn} />}
    </View>
  );
}
const s = StyleSheet.create({
  wrap: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space[3], paddingVertical: space[8] },
  img: { width: 96, height: 96, resizeMode: 'contain' },
  btn: { marginTop: space[2], minWidth: 200 },
});
