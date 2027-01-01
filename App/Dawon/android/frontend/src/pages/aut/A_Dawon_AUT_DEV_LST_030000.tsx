// A_Dawon_AUT_DEV_LST_030000 — 로그인 기기 관리 (안드로이드)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_AUT_DEV_LST_030000 (로그인 기기 관리).md
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { IconDeviceDesktop, IconDeviceMobile, IconDeviceTablet } from '../../components/icons';
import { AppText } from '../../components/AppText';
import { Button } from '../../components/Button';
import { Card, ErrorBox } from '../../components/Parts';
import { Screen } from '../../components/Screen';
import { Sheet } from '../../components/Sheet';
import { useToast } from '../../components/Toast';
import { errorText } from '../../api/http';
import { fetchDevices, logoutDevices, type Devices, type DeviceSession } from '../../api/A_Dawon_AUT_DEV_LST_030000.api';
import { shortDt } from '../../lib/rules';
import type { ScreenProps } from '../../navigation/types';
import { color, space } from '../../styles/tokens';

const ICON = { PHONE: IconDeviceMobile, TABLET: IconDeviceTablet, PC: IconDeviceDesktop } as const;

export default function A_Dawon_AUT_DEV_LST_030000({ navigation }: ScreenProps<'A_Dawon_AUT_DEV_LST_030000'>) {
  const toast = useToast();
  const [data, setData] = useState<Devices | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [target, setTarget] = useState<DeviceSession[]>([]);
  const [busy, setBusy] = useState(false);
  const load = useCallback(() => { setError(null); fetchDevices().then(setData).catch((e) => setError(errorText(e))); }, []);
  useEffect(load, [load]);

  const logout = async () => {
    setBusy(true);
    try {
      const r = await logoutDevices(target.map((t) => t.sessionId));
      toast.show(`기기 ${r.revokedCnt}대에서 로그아웃했습니다`);
    } catch (e) { setError(errorText(e)); } finally { setBusy(false); setTarget([]); load(); }
  };
  const active = data?.sessions.filter((s) => s.sessionStsCd === 'ACTIVE') ?? [];
  const ended = data?.sessions.filter((s) => s.sessionStsCd !== 'ACTIVE') ?? [];
  const others = active.filter((s) => s.currentYn === 'N');

  const row = (d: DeviceSession, last: boolean) => {
    const Icon = ICON[d.deviceTypeCd as keyof typeof ICON] ?? IconDeviceMobile;
    const on = d.sessionStsCd === 'ACTIVE';
    return (
      <View key={d.sessionId} style={[s.row, !last && s.under]}>
        <Icon size={24} color={on ? color.text : color.text40} />
        <View style={{ flex: 1 }}>
          <AppText kind="strong" tone={on ? 'text' : 'text60'} numberOfLines={1}>{d.deviceNm || d.deviceTypeNm}</AppText>
          <AppText kind="sub" tone="text60">{on ? `최근 사용 ${shortDt(d.lastUseDt)}` : `${shortDt(d.endDt)} ${d.sessionStsNm}`}</AppText>
          <AppText kind="sub" tone="text60">{[d.osNm, d.ipMasked].filter(Boolean).join(' · ')}</AppText>
        </View>
        {d.currentYn === 'Y' ? <View style={s.badge}><AppText kind="micro" tone="primary">이 기기</AppText></View> : on ? <Button small kind="dangerText" label="로그아웃" hint={`${d.deviceNm ?? '다른 기기'} 로그아웃`} onPress={() => setTarget([d])} /> : null}
      </View>
    );
  };

  return (
    <Screen title="로그인 기기 관리" onBack={() => navigation.goBack()}>
      <ErrorBox text={error} />
      {!data && !error && <ActivityIndicator color={color.primary} style={{ marginTop: space[8] }} />}
      {!data && error && <Button kind="secondary" label="다시 불러오기" onPress={load} />}
      {data && (
        <>
          <AppText kind="sub" tone="text60">{data.limits.map((l) => `${l.deviceTypeNm} ${l.useCnt}/${l.limitCnt}`).join(' · ')}</AppText>
          <Card title="로그인 중">{active.map((d, i) => row(d, i === active.length - 1))}</Card>
          {others.length > 1 && <Button kind="secondary" label="다른 기기 모두 로그아웃" onPress={() => setTarget(others)} />}
          <AppText kind="sub" tone="text60">모르는 기기가 있으면 로그아웃하고 비밀번호를 바꿔 주세요.</AppText>
          <Button kind="secondary" label="비밀번호 변경" onPress={() => navigation.navigate('A_Dawon_AUT_LGN_UPD_020100', { mode: 'change' })} />
          {ended.length > 0 && <Card title="최근 30일 안에 끝난 로그인">{ended.slice(0, 10).map((d, i, a) => row(d, i === a.length - 1))}</Card>}
          {data.pwdHists.length > 0 && (
            <Card title="비밀번호 변경 이력">
              {data.pwdHists.map((h, i) => (
                <View key={h.chgDt + i} style={[s.row, i < data.pwdHists.length - 1 && s.under]}>
                  <View style={{ flex: 1 }}><AppText>{h.pwdChgTypeNm}</AppText><AppText kind="sub" tone="text60">{[shortDt(h.chgDt), h.deviceNm, h.ipMasked].filter(Boolean).join(' · ')}</AppText></View>
                </View>
              ))}
            </Card>
          )}
        </>
      )}
      <Sheet
        open={target.length > 0} title={target.length > 1 ? `다른 기기 ${target.length}대에서 로그아웃할까요?` : '고른 기기를 로그아웃할까요?'} onClose={() => setTarget([])}
        footer={<><Button kind="danger" label="로그아웃" busy={busy} onPress={logout} /><Button kind="text" label="취소" onPress={() => setTarget([])} /></>}
      >
        {target.length === 1 && <AppText tone="text60">{target[0]?.deviceNm} · 최근 사용 {shortDt(target[0]?.lastUseDt)}</AppText>}
      </Sheet>
    </Screen>
  );
}
const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space[3], minHeight: 72, paddingLeft: space[4], paddingRight: space[3], paddingVertical: space[2] },
  under: { borderBottomWidth: 1, borderBottomColor: color.border },
  badge: { borderWidth: 1, borderColor: color.primary, borderRadius: 999, paddingHorizontal: space[2], paddingVertical: 2 },
});
