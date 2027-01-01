import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Platform, StyleSheet, View, type ImageStyle, type StyleProp } from 'react-native';
import { AppText } from './AppText';
import { refreshSession } from '../api/http';
import { color } from '../styles/tokens';

type Source = { uri: string; headers: Record<string, string> };
/** 로그인해야 볼 수 있는 사진 — 토큰은 머리글로만 보냄. 기한이 지났으면 한 번 갱신해 다시 받음 */
export function AuthImage({ source, label, style, fit = 'cover' }: { source: () => Source; label: string; style: StyleProp<ImageStyle>; fit?: 'cover' | 'contain' }) {
  const [src, setSrc] = useState<Source | { uri: string } | null>(Platform.OS === 'web' ? null : source());
  const [state, setState] = useState<'wait' | 'ok' | 'again' | 'fail'>('wait');
  useEffect(() => { // 브라우저 미리보기는 머리글을 붙일 수 없어 직접 받음
    if (Platform.OS !== 'web') return undefined;
    let url = '';
    const s = source();
    fetch(s.uri, { headers: s.headers }).then((r) => r.blob()).then((b) => { url = URL.createObjectURL(b); setSrc({ uri: url }); }).catch(() => setState('fail'));
    return () => { if (url) URL.revokeObjectURL(url); };
  }, []);
  const failed = () => {
    if (state === 'again') { setState('fail'); return; }
    setState('again');
    refreshSession().then(() => setSrc(source())).catch(() => setState('fail'));
  };
  if (state === 'fail') return <View style={[style, s.center]}><AppText kind="micro" tone="text60" center>사진을 불러오지 못했습니다</AppText></View>;
  return (
    <View style={[style, s.center]}>
      {state !== 'ok' && <ActivityIndicator color={color.primary} style={StyleSheet.absoluteFill} />}
      {src && <Image source={src} resizeMode={fit} accessibilityLabel={label} onLoad={() => setState('ok')} onError={failed} style={{ width: '100%', height: '100%' }} />}
    </View>
  );
}
const s = StyleSheet.create({ center: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden', backgroundColor: color.text10 } });
