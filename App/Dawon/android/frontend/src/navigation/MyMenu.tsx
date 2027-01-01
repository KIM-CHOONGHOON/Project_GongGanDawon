// "내 정보" 탭의 메뉴 — 공통 인프라. 화면이 생길 때마다 줄을 더합니다.
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { AppText } from '../components/AppText';
import { Button } from '../components/Button';
import { NoticeBell } from '../components/NoticeBell';
import { Card, LinkRow } from '../components/Parts';
import { IconChevronRight } from '../components/icons';
import { Screen } from '../components/Screen';
import { Sheet } from '../components/Sheet';
import { useAuth } from '../state/auth';
import { color, size, space } from '../styles/tokens';

export function MyMenu() {
  const nav = useNavigation();
  const { user, signOut, mobileVerifyRequired, can } = useAuth();
  const [ask, setAsk] = useState(false);
  const [busy, setBusy] = useState(false);
  return (
    <Screen title="내 정보" inTab right={<NoticeBell />}>
      <Pressable style={s.me} onPress={() => nav.navigate('A_Dawon_MBR_PRF_UPD_040000')} accessibilityRole="button" accessibilityLabel={`${user?.userNm} 님, 내 정보 보기`} android_ripple={{ color: color.text10 }}>
        <View style={s.face}><AppText kind="head" tone="primary" maxFontSizeMultiplier={1.2}>{user?.userNm.slice(0, 1)}</AppText></View>
        <View style={{ flex: 1 }}><AppText kind="head" numberOfLines={1}>{user?.userNm} 님</AppText><AppText kind="sub" tone="text60">대화명과 사업자 정보</AppText></View>
        {user?.userTypeCd === 'STAFF' && <View style={s.staff}><AppText kind="micro" tone="card">직원</AppText></View>}
        <IconChevronRight size={20} color={color.text40} />
      </Pressable>
      {mobileVerifyRequired && (
        <View style={s.warn}>
          <AppText kind="sub">휴대전화 번호를 다시 인증해 주세요. 인증한 번호가 없으면 이메일과 비밀번호를 찾을 수 없습니다.</AppText>
          <Button small label="번호 인증하기" onPress={() => nav.navigate('A_Dawon_AUT_LGN_UPD_020100', { mode: 'mobile' })} />
        </View>
      )}
      <Card title="공간다원">
        <LinkRow label="내 홈" sub="오늘 일정, 안 읽은 대화, 공지" onPress={() => nav.navigate('A_Dawon_HOM_MYP_DSH_020000')} />
        {can('A_Dawon_HOM_STF_DSH_030000') && <LinkRow label="직원 전용 홈" onPress={() => nav.navigate('A_Dawon_HOM_STF_DSH_030000')} />}
        <LinkRow label="공간다원 플랫폼" onPress={() => nav.navigate('A_Dawon_HOM_PLT_LST_010000')} last />
      </Card>
      <Card title="계정">
        <LinkRow label="비밀번호 변경" onPress={() => nav.navigate('A_Dawon_AUT_LGN_UPD_020100', { mode: 'change' })} />
        <LinkRow label="휴대전화 변경" onPress={() => nav.navigate('A_Dawon_AUT_LGN_UPD_020100', { mode: 'mobile' })} />
        <LinkRow label="로그인 기기 관리" sub="모르는 기기가 있는지 확인해 주세요" onPress={() => nav.navigate('A_Dawon_AUT_DEV_LST_030000')} last />
      </Card>
      <Card title="안내">
        <LinkRow label="약관 조회" onPress={() => nav.navigate('A_Dawon_HOM_TRM_LST_040000')} last />
      </Card>
      <Button kind="text" label="로그아웃" onPress={() => setAsk(true)} />
      <Sheet
        open={ask} title="로그아웃할까요?" onClose={() => setAsk(false)}
        footer={<><Button kind="danger" label="로그아웃" busy={busy} onPress={() => { setBusy(true); void signOut(); }} /><Button kind="text" label="취소" onPress={() => setAsk(false)} /></>}
      >
        <AppText tone="text60">이 기기에서 알림을 받지 않게 됩니다.</AppText>
      </Sheet>
    </Screen>
  );
}
const s = StyleSheet.create({
  me: { flexDirection: 'row', alignItems: 'center', gap: space[3], minHeight: 68 },
  face: { width: 52, height: 52, borderRadius: 26, backgroundColor: color.primary10, alignItems: 'center', justifyContent: 'center' },
  staff: { backgroundColor: color.text, borderRadius: 999, paddingHorizontal: space[2], paddingVertical: 2 },
  warn: { backgroundColor: color.card, borderWidth: 1, borderColor: color.warn, borderRadius: size.radiusCard, padding: space[4], gap: space[3] },
});
