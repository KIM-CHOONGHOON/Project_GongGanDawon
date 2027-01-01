// A_Dawon_HOM_TRM_LST_040000 — 약관 조회 (안드로이드, 로그인하지 않아도 볼 수 있음)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_HOM_TRM_LST_040000 (약관 조회).md
// 목록에서 하나를 누르면 본문으로 바뀌고, 뒤로 가면 목록으로 돌아옵니다.
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { usePreventRemove } from '@react-navigation/native';
import { AppText } from '../../components/AppText';
import { Button } from '../../components/Button';
import { Card, ErrorBox, LinkRow } from '../../components/Parts';
import { Screen } from '../../components/Screen';
import { Sheet } from '../../components/Sheet';
import { TermsDoc } from '../../components/TermsDoc';
import { errorText } from '../../api/http';
import { fetchList, fetchView, type TermsType, type TermsVer } from '../../api/A_Dawon_HOM_TRM_LST_040000.api';
import type { ScreenProps } from '../../navigation/types';
import { color, space } from '../../styles/tokens';

const STS: Record<string, string> = { CURRENT: '시행 중', UPCOMING: '시행 예정', PAST: '지난 버전', DRAFT: '초안' };
const day = (v: string | null) => (v ? v.slice(0, 10).replaceAll('-', '.') : '');
const verText = (v: TermsVer) => [`버전 ${v.termsVer}`, STS[v.statusCd], v.effectDt && `${day(v.effectDt)} 시행`].filter(Boolean).join(' · ');

export default function A_Dawon_HOM_TRM_LST_040000({ navigation }: ScreenProps<'A_Dawon_HOM_TRM_LST_040000'>) {
  const [types, setTypes] = useState<TermsType[] | null>(null);
  const [open, setOpen] = useState<{ type: TermsType; ver: TermsVer } | null>(null);
  const [html, setHtml] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pick, setPick] = useState(false);

  const load = useCallback(() => { setError(null); fetchList().then((r) => setTypes(r.types)).catch((e) => setError(errorText(e))); }, []);
  useEffect(load, [load]);
  const show = (type: TermsType, ver: TermsVer) => {
    setOpen({ type, ver }); setHtml(null); setError(null); setPick(false);
    fetchView(type.termsTypeCd, ver.termsVer).then((r) => setHtml(r.html)).catch((e) => setError(errorText(e)));
  };
  const close = () => { setOpen(null); setError(null); };
  usePreventRemove(Boolean(open), close);

  if (open) {
    return (
      <Screen key="doc" title={open.type.termsTypeNm} onBack={close}>
        <View style={{ gap: space[1] }}>
          <AppText kind="sub" tone="text60">{verText(open.ver)}</AppText>
          {open.type.versions.length > 1 && <Button small kind="text" label="다른 버전 보기" style={{ alignSelf: 'flex-start', paddingHorizontal: 0 }} onPress={() => setPick(true)} />}
        </View>
        <ErrorBox text={error} />
        {html ? <TermsDoc html={html} draft={open.ver.statusCd === 'DRAFT'} /> : !error && <ActivityIndicator color={color.primary} style={{ marginTop: space[8] }} />}
        <Sheet open={pick} title="버전 고르기" onClose={() => setPick(false)} footer={<Button kind="text" label="닫기" onPress={() => setPick(false)} />}>
          {open.type.versions.map((v, i, a) => <LinkRow key={v.termsVer} label={verText(v)} last={i === a.length - 1} onPress={() => show(open.type, v)} />)}
        </Sheet>
      </Screen>
    );
  }
  return (
    <Screen key="list" title="약관 조회" onBack={() => navigation.goBack()}>
      <ErrorBox text={error} />
      {!types && !error && <ActivityIndicator color={color.primary} style={{ marginTop: space[8] }} />}
      {!types && error && <Button kind="secondary" label="다시 불러오기" onPress={load} />}
      {types && (
        <Card>
          {types.map((t, i) => {
            const now = t.versions.find((v) => v.statusCd === 'CURRENT') ?? t.versions[0];
            return <LinkRow key={t.termsTypeCd} label={t.termsTypeNm} sub={now ? verText(now) : '게시를 준비하고 있습니다'} last={i === types.length - 1} onPress={() => { if (now) show(t, now); }} />;
          })}
        </Card>
      )}
    </Screen>
  );
}
