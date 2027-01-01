// A_Dawon_HOM_PLT_DTL_010100 — 플랫폼 상세 (안드로이드, 로그인하지 않아도 볼 수 있음)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_HOM_PLT_DTL_010100 (플랫폼 상세).md
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { AppText } from '../../components/AppText';
import { Button } from '../../components/Button';
import { Empty } from '../../components/Empty';
import { Card, LinkRow } from '../../components/Parts';
import { PlatformMark, useOpenUrl, VideoRow } from '../../components/Platform';
import { Screen } from '../../components/Screen';
import { fetchPlatform } from '../../api/A_Dawon_HOM_PLT_DTL_010100.api';
import { useLoad } from '../../lib/useLoad';
import type { ScreenProps } from '../../navigation/types';
import { color, space } from '../../styles/tokens';

export default function A_Dawon_HOM_PLT_DTL_010100({ navigation, route }: ScreenProps<'A_Dawon_HOM_PLT_DTL_010100'>) {
  const { platformId } = route.params;
  const { data, error, reload } = useLoad(() => fetchPlatform(platformId), [platformId]);
  const open = useOpenUrl();
  const back = () => navigation.goBack();
  if (!data) return <Screen title="플랫폼" onBack={back}>{error ? <Empty symbol="noScreen" title={error} action={{ label: '다시 불러오기', onPress: reload }} /> : <ActivityIndicator color={color.primary} style={{ marginTop: space[8] }} />}</Screen>;
  const { platform: p, videos, others } = data;
  const store = p.playStoreUrl, web = p.webUrl;
  return (
    <Screen
      title="플랫폼" onBack={back}
      footer={store || web ? <>{store && <Button label="Google Play에서 받기" onPress={() => open(store)} />}{web && <Button kind={store ? 'text' : 'primary'} label="웹으로 이용하기" onPress={() => open(web)} />}</> : undefined}
    >
      <View style={s.head}>
        <PlatformMark platform={p} big />
        <View style={{ flex: 1 }}><AppText kind="title">{p.platformNm}</AppText>{p.summaryCn && <AppText tone="text60">{p.summaryCn}</AppText>}</View>
      </View>
      {p.descCn && <AppText>{p.descCn}</AppText>}
      {!store && !web && <AppText kind="sub" tone="text60">앱을 준비하고 있습니다.</AppText>}
      {videos.length > 0 && <Card title="영상">{videos.map((v, i) => <VideoRow key={v.videoId} video={v} last={i === videos.length - 1} />)}</Card>}
      {others.length > 0 && <Card title="다른 플랫폼">{others.map((o, i) => <LinkRow key={o.platformId} label={o.platformNm} last={i === others.length - 1} onPress={() => navigation.replace('A_Dawon_HOM_PLT_DTL_010100', { platformId: o.platformId })} />)}</Card>}
    </Screen>
  );
}
const s = StyleSheet.create({ head: { flexDirection: 'row', alignItems: 'center', gap: space[4] } });
