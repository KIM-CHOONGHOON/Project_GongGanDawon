import { StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { IconButton } from './IconButton';
import { IconBell } from './icons';
import { Badge } from './List';
import { useUnread } from '../state/notices';
import { color } from '../styles/tokens';

/** 종 모양 알림 — 아래 탭 화면의 오른쪽 위 */
export function NoticeBell() {
  const nav = useNavigation();
  const n = useUnread();
  return (
    <IconButton label={n ? `알림함, 안 읽은 알림 ${n}건` : '알림함'} onPress={() => nav.navigate('A_Dawon_MBR_NTC_LST_050000')}>
      <IconBell size={24} color={color.text} />
      {n > 0 && <View style={s.badge} pointerEvents="none"><Badge count={n} /></View>}
    </IconButton>
  );
}
const s = StyleSheet.create({ badge: { position: 'absolute', top: 4, right: 2 } });
