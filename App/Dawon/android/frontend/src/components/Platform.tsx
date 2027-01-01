// 플랫폼 부품 — 로고(없으면 아이콘), 플랫폼 줄, 영상 줄. 공간다원 홈·플랫폼 상세·내 홈이 함께 씁니다.
// 영상은 휴대전화의 유튜브로 엽니다(작은 화면 안에 플레이어를 넣지 않음).
import { useState, type ComponentType } from 'react';
import { Image, Linking, Pressable, StyleSheet, View } from 'react-native';
import { AppText } from './AppText';
import {
  IconApps, IconBook, IconBriefcase, IconBuilding, IconBus, IconCalendarEvent, IconCamera, IconCar, IconChevronRight, IconFlower, IconHeart, IconHome, IconMapPin, IconMessageCircle, IconMusic, IconPalette, IconPaw,
  IconPlane, IconPlayerPlayFilled, IconSchool, IconShoppingCart, IconSpray, IconStethoscope, IconTool, IconToolsKitchen2, IconTruck, IconUsers,
} from './icons';
import { useToast } from './Toast';
import { API_URL } from '../lib/config';
import { playTime } from '../lib/rules';
import { color, size, space } from '../styles/tokens';

export type PlatformItem = { platformId: string; platformNm: string; iconNm: string | null; summaryCn: string | null; logoYn: 'Y' | 'N'; imgVer: number };
export type VideoItem = { videoId: string; youtubeVideoId: string; videoTitle: string; durationSec: number | null; platformNm?: string };
const ICON: Record<string, ComponentType<{ size?: number; color?: string }>> = {
  'ti-flower': IconFlower, 'ti-spray': IconSpray, 'ti-bus': IconBus, 'ti-palette': IconPalette, 'ti-message-circle': IconMessageCircle, 'ti-calendar-event': IconCalendarEvent, 'ti-home': IconHome, 'ti-building': IconBuilding,
  'ti-shopping-cart': IconShoppingCart, 'ti-truck': IconTruck, 'ti-car': IconCar, 'ti-plane': IconPlane, 'ti-map-pin': IconMapPin, 'ti-tools-kitchen-2': IconToolsKitchen2, 'ti-tool': IconTool, 'ti-users': IconUsers, 'ti-heart': IconHeart,
  'ti-stethoscope': IconStethoscope, 'ti-school': IconSchool, 'ti-book': IconBook, 'ti-briefcase': IconBriefcase, 'ti-camera': IconCamera, 'ti-music': IconMusic, 'ti-paw': IconPaw,
};

/** 밖의 주소 열기 — https 만 */
export function useOpenUrl() {
  const toast = useToast();
  return (url: string) => {
    const fail = () => toast.show('주소를 열지 못했습니다');
    if (/^https:\/\//.test(url)) Linking.openURL(url).catch(fail); else fail();
  };
}

export function PlatformMark({ platform: p, big }: { platform: PlatformItem; big?: boolean }) {
  const [failed, setFailed] = useState(false);
  const d = big ? 72 : 44;
  const Icon = ICON[p.iconNm ?? ''] ?? IconApps;
  return (
    <View style={[s.mark, { width: d, height: d }]}>
      {p.logoYn === 'Y' && !failed
        ? <Image source={{ uri: `${API_URL}/api/common/dawon/platform/${encodeURIComponent(p.platformId)}/logo?v=${p.imgVer}` }} style={{ width: d - 8, height: d - 8, resizeMode: 'contain' }} accessibilityLabel={`${p.platformNm} 로고`} onError={() => setFailed(true)} />
        : <Icon size={big ? 40 : 26} color={color.primary} />}
    </View>
  );
}

export function PlatformRow({ platform: p, onPress, last }: { platform: PlatformItem; onPress: () => void; last?: boolean }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={`${p.platformNm}, ${p.summaryCn ?? ''}`} android_ripple={{ color: color.text10 }} style={[s.row, !last && s.under]}>
      <PlatformMark platform={p} />
      <View style={{ flex: 1 }}><AppText kind="strong">{p.platformNm}</AppText>{p.summaryCn && <AppText kind="sub" tone="text60">{p.summaryCn}</AppText>}</View>
      <IconChevronRight size={20} color={color.text40} />
    </Pressable>
  );
}

export function VideoRow({ video: v, last }: { video: VideoItem; last?: boolean }) {
  const open = useOpenUrl();
  const id = encodeURIComponent(v.youtubeVideoId);
  const sub = [v.platformNm, playTime(v.durationSec)].filter(Boolean).join(' · ');
  return (
    <Pressable onPress={() => open(`https://www.youtube.com/watch?v=${id}`)} accessibilityRole="button" accessibilityLabel={`${v.videoTitle}, 유튜브에서 보기`} android_ripple={{ color: color.text10 }} style={[s.row, !last && s.under]}>
      <View style={s.thumb}>
        <Image source={{ uri: `https://i.ytimg.com/vi/${id}/mqdefault.jpg` }} style={StyleSheet.absoluteFill} accessible={false} />
        <View style={s.play}><IconPlayerPlayFilled size={16} color={color.primary} /></View>
      </View>
      <View style={{ flex: 1 }}><AppText numberOfLines={2}>{v.videoTitle}</AppText>{sub ? <AppText kind="sub" tone="text60">{sub}</AppText> : null}</View>
    </Pressable>
  );
}
const s = StyleSheet.create({
  mark: { borderRadius: size.radiusButton, backgroundColor: color.card, borderWidth: 1, borderColor: color.border, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  row: { minHeight: 72, flexDirection: 'row', alignItems: 'center', gap: space[3], paddingHorizontal: space[4], paddingVertical: space[3] },
  under: { borderBottomWidth: 1, borderBottomColor: color.border },
  thumb: { width: 112, height: 63, borderRadius: 8, backgroundColor: color.text10, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  play: { width: 32, height: 32, borderRadius: 16, backgroundColor: color.card, alignItems: 'center', justifyContent: 'center' },
});
