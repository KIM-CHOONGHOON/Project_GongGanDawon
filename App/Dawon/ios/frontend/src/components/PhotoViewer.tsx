import { Modal, ScrollView, StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from './AppText';
import { AuthImage } from './AuthImage';
import { IconButton } from './IconButton';
import { IconX } from './icons';
import { useModalTurn } from '../lib/useModalTurn';
import { color, space } from '../styles/tokens';

/** 로그인해야 볼 수 있는 사진을 화면 가득 보기 */
export function PhotoViewer({ name, source, onClose }: { name: string; source: () => { uri: string; headers: Record<string, string> }; onClose: () => void }) {
  const inset = useSafeAreaInsets();
  const { shown, onDismiss } = useModalTurn(true);
  return (
    <Modal visible={shown} onDismiss={onDismiss} animationType="fade" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: color.text, paddingTop: inset.top, paddingBottom: inset.bottom }}>
        <StatusBar style="light" />
        <View style={s.top}><AppText tone="card" numberOfLines={1} style={{ flex: 1 }}>{name}</AppText><IconButton label="닫기" onPress={onClose}><IconX size={24} color={color.card} /></IconButton></View>
        <ScrollView maximumZoomScale={4} contentContainerStyle={{ flexGrow: 1 }}><AuthImage source={source} label={name} fit="contain" style={{ flex: 1, backgroundColor: color.text }} /></ScrollView>
      </View>
    </Modal>
  );
}
const s = StyleSheet.create({ top: { flexDirection: 'row', alignItems: 'center', paddingLeft: space[4] } });
