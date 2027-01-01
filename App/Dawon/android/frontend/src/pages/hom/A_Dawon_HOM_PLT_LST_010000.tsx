// A_Dawon_HOM_PLT_LST_010000 — 공간다원 홈 (안드로이드, 로그인하지 않아도 볼 수 있음)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_HOM_PLT_LST_010000 (공간다원 홈).md
import { useState } from 'react';
import { ActivityIndicator, Linking, StyleSheet, View } from 'react-native';
import { AppText } from '../../components/AppText';
import { Button } from '../../components/Button';
import { HomeNotices } from '../../components/HomeNotices';
import { Segments } from '../../components/List';
import { Card, ErrorBox, LinkRow } from '../../components/Parts';
import { PlatformRow, VideoRow } from '../../components/Platform';
import { Screen } from '../../components/Screen';
import { fetchHome } from '../../api/A_Dawon_HOM_PLT_LST_010000.api';
import { useLoad } from '../../lib/useLoad';
import type { ScreenProps } from '../../navigation/types';
import { color, space } from '../../styles/tokens';

const COMPANY = [['대표', '김충훈'], ['사업자등록번호', '199-34-01487'], ['주소', '서울특별시 서대문구 신촌로1길 90-5, 1동 1층 1호 (창천동, 수목쌈지)']] as const;
const TEL = '031-979-3457';

export default function A_Dawon_HOM_PLT_LST_010000({ navigation }: ScreenProps<'A_Dawon_HOM_PLT_LST_010000'>) {
  const { data, error, reload } = useLoad(fetchHome, []);
  const [pick, setPick] = useState('');
  const [all, setAll] = useState(false);
  const videos = (data?.videos ?? []).filter((v) => !pick || v.platformId === pick);
  const shown = all ? videos : videos.slice(0, 5);
  const chips = (data?.platforms ?? []).filter((p) => p.videoCnt > 0);
  return (
    <Screen title="공간다원" onBack={() => navigation.goBack()}>
      <View style={{ gap: space[1] }}>
        <AppText kind="title">생활의 빈칸을 잇는 공간다원의 플랫폼</AppText>
        <AppText tone="text60">공간다원은 웹·앱 플랫폼을 개발하고 배포하는 회사입니다.</AppText>
      </View>
      <ErrorBox text={error} />
      {!data && (error ? <Button kind="secondary" label="다시 불러오기" onPress={reload} /> : <ActivityIndicator color={color.primary} style={{ marginTop: space[6] }} />)}
      {data && (
        <>
          <Card title="플랫폼">
            {data.platforms.map((p, i, a) => <PlatformRow key={p.platformId} platform={p} last={i === a.length - 1} onPress={() => navigation.navigate('A_Dawon_HOM_PLT_DTL_010100', { platformId: p.platformId })} />)}
          </Card>
          {data.videos.length > 0 && (
            <Card title="영상으로 보는 공간다원">
              {chips.length > 1 && <Segments value={pick} onChange={(k) => { setPick(k); setAll(false); }} items={[{ key: '', label: '전체' }, ...chips.map((p) => ({ key: p.platformId, label: p.platformNm }))]} />}
              {shown.map((v, i) => <VideoRow key={v.videoId} video={v} last={i === shown.length - 1} />)}
              {videos.length > shown.length && <Button kind="text" label={`영상 더 보기 (${videos.length - shown.length})`} onPress={() => setAll(true)} />}
            </Card>
          )}
          {data.notices.length > 0 && <HomeNotices title="공지" notices={data.notices} />}
        </>
      )}
      <Card title="회사 정보">
        <View style={s.info}>{COMPANY.map(([k, v]) => <View key={k}><AppText kind="sub" tone="text60">{k}</AppText><AppText>{v}</AppText></View>)}</View>
        <LinkRow label={`전화 ${TEL}`} onPress={() => { Linking.openURL(`tel:${TEL.replaceAll('-', '')}`).catch(() => {}); }} />
        <LinkRow label="약관과 개인정보처리방침" onPress={() => navigation.navigate('A_Dawon_HOM_TRM_LST_040000')} last />
      </Card>
    </Screen>
  );
}
const s = StyleSheet.create({ info: { padding: space[4], gap: space[3], borderBottomWidth: 1, borderBottomColor: color.border } });
