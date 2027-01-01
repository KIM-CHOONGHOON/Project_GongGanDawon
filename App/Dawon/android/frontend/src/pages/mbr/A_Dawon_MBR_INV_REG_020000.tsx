// A_Dawon_MBR_INV_REG_020000 — 회원 초대 (안드로이드)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_MBR_INV_REG_020000 (회원 초대).md
// 링크를 만들면 휴대전화의 공유 창이 바로 열립니다. 서버는 문자를 보내지 않고 받는 사람 번호도 모릅니다.
import { useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { AppText } from '../../components/AppText';
import { Button } from '../../components/Button';
import { Confirm, type Ask } from '../../components/Confirm';
import { Badge } from '../../components/List';
import { Card, CheckRow, ErrorBox } from '../../components/Parts';
import { Screen } from '../../components/Screen';
import { inviteLink, shareText } from '../../components/Share';
import { useToast } from '../../components/Toast';
import { errorText } from '../../api/http';
import { cancelInvite, createInvite, fetchInvites, type Invite } from '../../api/A_Dawon_MBR_INV_REG_020000.api';
import { dayOf } from '../../lib/people';
import { useLoad } from '../../lib/useLoad';
import type { ScreenProps } from '../../navigation/types';
import { color, space } from '../../styles/tokens';

export default function A_Dawon_MBR_INV_REG_020000({ navigation, route }: ScreenProps<'A_Dawon_MBR_INV_REG_020000'>) {
  const toast = useToast();
  const { data, error, reload } = useLoad(fetchInvites, []);
  const [grpId, setGrpId] = useState<string | null>(route.params?.grpId ?? null);
  const [fail, setFail] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [ask, setAsk] = useState<Ask | null>(null);
  const make = async () => {
    setBusy(true); setFail(null);
    try {
      const r = await createInvite(grpId ? 'GROUP' : 'FRIEND', grpId ?? undefined);
      void reload();
      await shareText(`${r.shareText}\n${inviteLink(r.inviteCd)}`);
    } catch (e) { setFail(errorText(e)); } finally { setBusy(false); }
  };
  const row = (i: Invite, last: boolean) => (
    <View key={i.inviteId} style={[s.row, !last && s.under]}>
      <View style={{ flex: 1 }}>
        <AppText numberOfLines={1}>{i.inviteTypeCd === 'GROUP' ? `${i.refNm ?? '그룹'} 초대` : '친구 초대'}</AppText>
        <AppText kind="sub" tone="text60">{i.inviteStsCd === 'ISSUED' ? `${dayOf(i.expireDt)}까지 가입할 수 있음` : i.joinDispNm ? `${i.joinDispNm} 님 · ${dayOf(i.joinDt)} 가입` : `${dayOf(i.regDt)}에 만듦`}</AppText>
        {i.inviteStsCd === 'ISSUED' && i.inviteCd && (
          <View style={s.acts}>
            <Button small kind="text" label="다시 보내기" style={s.act} onPress={() => shareText(`[공간다원] 공간톡 초대입니다. ${dayOf(i.expireDt)}까지 아래 주소에서 가입해 주세요.\n${inviteLink(i.inviteCd ?? '')}`)} />
            <Button small kind="dangerText" label="취소" style={s.act} onPress={() => setAsk({ title: '초대를 취소할까요?', text: '이 초대 링크를 더 이상 쓸 수 없게 됩니다.', label: '초대 취소', danger: true, run: async () => { await cancelInvite(i.inviteId); toast.show('초대를 취소했습니다'); void reload(); } })} />
          </View>
        )}
      </View>
      <Badge text={i.inviteStsNm} tone={i.inviteStsCd === 'ISSUED' ? 'line' : 'mute'} />
    </View>
  );
  return (
    <Screen title="초대하기" onBack={() => navigation.goBack()} footer={<Button label="초대 링크 만들어 보내기" busy={busy} disabled={!data || data.leftCnt < 1} onPress={make} />}>
      <AppText tone="text60">아직 가입하지 않은 사람에게 보냅니다. 링크 하나로 한 명이 7일 안에 가입할 수 있습니다.</AppText>
      <ErrorBox text={fail ?? (data ? null : error)} />
      {!data && !error && <ActivityIndicator color={color.primary} />}
      {data && data.groups.length > 0 && (
        <View>
          <CheckRow one label="친구로 초대" checked={!grpId} onToggle={() => setGrpId(null)} />
          {data.groups.map((g) => <CheckRow one key={g.grpId} label={`'${g.grpNm}' 그룹으로 초대`} checked={grpId === g.grpId} onToggle={() => setGrpId(g.grpId)} />)}
        </View>
      )}
      {data && data.leftCnt < 1 && <AppText kind="sub" tone="alert">오늘 만들 수 있는 초대를 모두 썼습니다. 내일 다시 만들 수 있습니다.</AppText>}
      {data && data.list.length > 0 && <Card title="내가 만든 초대">{data.list.slice(0, 30).map((i, n, a) => row(i, n === a.length - 1))}</Card>}
      <Confirm ask={ask} onClose={() => setAsk(null)} />
    </Screen>
  );
}
const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: space[2], padding: space[4] },
  under: { borderBottomWidth: 1, borderBottomColor: color.border },
  acts: { flexDirection: 'row', gap: space[4], marginTop: space[1] },
  act: { paddingHorizontal: 0 },
});
