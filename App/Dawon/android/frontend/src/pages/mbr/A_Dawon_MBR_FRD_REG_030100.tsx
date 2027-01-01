// A_Dawon_MBR_FRD_REG_030100 — 친구 찾기·요청 (안드로이드)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_MBR_FRD_REG_030100 (친구 찾기·요청).md
// 찾는 방법을 고르지 않고 입력한 값으로 알아냅니다(번호 / 이메일 / 친구 코드 8자리). 주소록 권한은 묻지 않습니다.
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '../../components/AppText';
import { Button } from '../../components/Button';
import { Field } from '../../components/Field';
import { Face } from '../../components/List';
import { Card, CheckRow, ErrorBox } from '../../components/Parts';
import { Screen } from '../../components/Screen';
import { friendLink, shareText } from '../../components/Share';
import { errorText } from '../../api/http';
import { fetchMe, requestFriend, saveMe, searchUser, type Found, type SearchTypeCd } from '../../api/A_Dawon_MBR_FRD_REG_030100.api';
import { isEmail, onlyDigits } from '../../lib/rules';
import type { ScreenProps } from '../../navigation/types';
import { useAuth } from '../../state/auth';
import { space } from '../../styles/tokens';

/** 입력한 값 → 찾는 방법 */
function kindOf(v: string): [SearchTypeCd, string] | null {
  const s = v.trim();
  if (isEmail(s)) return ['EMAIL', s];
  if (/^[\d\s-]+$/.test(s) && /^01\d{8,9}$/.test(onlyDigits(s))) return ['PHONE', onlyDigits(s)];
  if (/^[A-Za-z0-9]{8}$/.test(s)) return ['CODE', s.toUpperCase()];
  return null;
}
const NOTE: Record<string, string> = { FRIEND: '이미 친구입니다', BLOCKED: '내가 차단한 회원입니다. 친구 화면의 더보기 → 차단한 회원에서 풀 수 있습니다', REQUESTED: '이미 친구 요청을 보냈습니다', RECEIVED: '이 회원이 나에게 친구 요청을 보냈습니다. 요청하면 바로 친구가 됩니다' };

export default function A_Dawon_MBR_FRD_REG_030100({ navigation, route }: ScreenProps<'A_Dawon_MBR_FRD_REG_030100'>) {
  const given = route.params?.target;
  const code = route.params?.code;
  const { user } = useAuth();
  const [value, setValue] = useState(code ?? '');
  const [found, setFound] = useState<Found | null>(given ? { dispNm: given.dispNm, relationCd: 'NONE', findToken: '' } : null);
  const [greet, setGreet] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [busy, setBusy] = useState<'find' | 'ask' | null>(null);
  const [me, setMe] = useState<{ friendCd: string; phoneSearchYn: 'Y' | 'N' } | null>(null);
  useEffect(() => { fetchMe().then(setMe).catch(() => {}); }, []);

  const find = async (v = value) => {
    const k = kindOf(v);
    if (!k) { setError('휴대전화 번호, 이메일, 친구 코드 8자리 가운데 하나를 전체 그대로 입력해 주세요'); return; }
    setBusy('find'); setError(null); setFound(null); setDone(null);
    try { setFound((await searchUser(...k)).user); } catch (e) { setError(errorText(e)); } finally { setBusy(null); }
  };
  useEffect(() => { if (code) void find(code); }, [code]); // 친구 링크로 들어온 경우

  const ask = async () => {
    if (!found) return;
    setBusy('ask'); setError(null);
    try {
      const who = given ? (given.roomId ? { roomId: given.roomId, targetUserId: given.userId } : { grpId: given.grpId ?? '', targetUserId: given.userId }) : { findToken: found.findToken };
      const r = await requestFriend(who, greet.trim() || null);
      setDone(r.friendStsCd === 'ACCEPTED' ? `${found.dispNm} 님과 친구가 되었습니다` : `${found.dispNm} 님에게 요청을 보냈습니다. 상대가 수락하면 친구가 됩니다`);
      setFound(null); setValue(''); setGreet('');
    } catch (e) { setError(errorText(e)); } finally { setBusy(null); }
  };
  const canAsk = found && (found.relationCd === 'NONE' || found.relationCd === 'RECEIVED');
  const toggle = async () => {
    if (!me) return;
    const next = me.phoneSearchYn === 'Y' ? 'N' : 'Y';
    setMe({ ...me, phoneSearchYn: next });
    saveMe(next).catch((e) => { setMe(me); setError(errorText(e)); });
  };

  return (
    <Screen title={given ? '친구 요청' : '친구 찾기'} onBack={() => navigation.goBack()} footer={canAsk ? <Button label="친구 요청" busy={busy === 'ask'} onPress={ask} /> : done && given ? <Button label="확인" onPress={() => navigation.goBack()} /> : undefined}>
      {!given && (
        <>
          <Field label="번호, 이메일 또는 친구 코드" hint="전체를 정확히 입력해야 찾을 수 있습니다" value={value} onChangeText={(v) => { setValue(v); setError(null); }} returnKeyType="search" onSubmitEditing={() => find()} maxLength={200} />
          <Button kind={canAsk ? 'secondary' : 'primary'} label="찾기" busy={busy === 'find'} disabled={!value.trim()} onPress={() => find()} />
        </>
      )}
      <ErrorBox text={error} />
      {done && <Card><View style={s.box}><AppText kind="strong">{done}</AppText></View></Card>}
      {found && (
        <>
          <Card>
            <View style={[s.box, s.row]}>
              <Face name={found.dispNm} />
              <View style={{ flex: 1 }}><AppText kind="strong">{found.dispNm}</AppText>{NOTE[found.relationCd] && <AppText kind="sub" tone="text60">{NOTE[found.relationCd]}</AppText>}</View>
            </View>
          </Card>
          {found.relationCd === 'NONE' && <Field label="인사말 (선택)" placeholder={`안녕하세요, ${user?.userNm ?? ''}입니다`} value={greet} onChangeText={setGreet} maxLength={50} />}
        </>
      )}
      {!given && me && (
        <Card title="내 친구 코드">
          <View style={[s.box, { gap: space[3] }]}>
            <AppText kind="title" selectable accessibilityLabel={`내 친구 코드 ${[...me.friendCd].join(' ')}`}>{me.friendCd}</AppText>
            <AppText kind="sub" tone="text60">만난 사람에게 코드를 알려 주거나 링크를 보내면 번호를 주고받지 않고 친구가 될 수 있습니다.</AppText>
            <Button small kind="secondary" label="링크 보내기" onPress={() => shareText(`공간톡에서 친구가 되어 주세요. 친구 코드 ${me.friendCd}\n${friendLink(me.friendCd)}`)} />
            <CheckRow label="내 번호로 찾는 것 허용" checked={me.phoneSearchYn === 'Y'} onToggle={toggle} />
          </View>
        </Card>
      )}
    </Screen>
  );
}
const s = StyleSheet.create({ box: { padding: space[4] }, row: { flexDirection: 'row', alignItems: 'center', gap: space[3] } });
