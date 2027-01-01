// A_Dawon_MBR_INV_LST_020100 — 받은 초대·소속 수락 (안드로이드)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_MBR_INV_LST_020100 (받은 초대·소속 수락).md
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button } from '../../components/Button';
import { Empty } from '../../components/Empty';
import { Badge, PersonRow, PullList, Segments } from '../../components/List';
import { Screen } from '../../components/Screen';
import { useToast } from '../../components/Toast';
import { errorText } from '../../api/http';
import { decideReceived, fetchReceived, type Received } from '../../api/A_Dawon_MBR_INV_LST_020100.api';
import { dayOf } from '../../lib/people';
import { useLoad } from '../../lib/useLoad';
import type { ScreenProps } from '../../navigation/types';
import { useSocketEvent } from '../../socket/socketClient';
import { space } from '../../styles/tokens';

const ROLE: Record<string, string> = { OWNER: '그룹장', ADMIN: '관리자', MEMBER: '회원' };
export default function A_Dawon_MBR_INV_LST_020100({ navigation }: ScreenProps<'A_Dawon_MBR_INV_LST_020100'>) {
  const toast = useToast();
  const [tab, setTab] = useState<'PENDING' | 'DONE'>('PENDING');
  const { data, error, reload, pull, pulling } = useLoad(() => fetchReceived(tab), [tab]);
  const [busy, setBusy] = useState<string | null>(null);
  useSocketEvent(['group:changed', 'notice:new'], () => { void reload(); });
  const decide = async (r: Received, cd: 'ACCEPT' | 'REJECT') => {
    setBusy(r.refId + cd);
    try { await decideReceived(r.refId, cd); toast.show(cd === 'ACCEPT' ? `'${r.refNm}' 그룹 회원이 되었습니다` : '초대를 거절했습니다'); } catch (e) { toast.show(errorText(e)); } finally { setBusy(null); void reload(); }
  };
  return (
    <Screen title="받은 그룹 초대" onBack={() => navigation.goBack()} scroll={false} flush top={<Segments value={tab} onChange={setTab} items={[{ key: 'PENDING', label: '수락 대기' }, { key: 'DONE', label: '최근 30일' }]} />}>
      <PullList
        data={data?.list ?? null} error={error} keyOf={(r) => r.refId + r.reqDt} reload={reload} pull={pull} pulling={pulling}
        empty={<Empty symbol="noTalk" title={tab === 'PENDING' ? '받은 초대가 없어요' : '최근 30일 동안 처리한 초대가 없어요'} />}
        row={(r) => (
          <View style={{ paddingBottom: tab === 'PENDING' ? space[3] : 0 }}>
            <PersonRow name={r.refNm} sub={`${r.reqUserNm ?? '공간다원'} 님이 초대 · ${ROLE[r.roleCd] ?? '회원'} · ${dayOf(r.reqDt)}`} right={tab === 'DONE' ? <Badge text={r.joinStsCd === 'ACCEPTED' ? '수락함' : '거절함'} tone={r.joinStsCd === 'ACCEPTED' ? 'line' : 'mute'} /> : null} />
            {tab === 'PENDING' && (
              <View style={s.two}>
                <Button small kind="secondary" label="거절" style={s.half} busy={busy === `${r.refId}REJECT`} disabled={Boolean(busy)} onPress={() => decide(r, 'REJECT')} />
                <Button small label="수락" style={s.half} busy={busy === `${r.refId}ACCEPT`} disabled={Boolean(busy)} onPress={() => decide(r, 'ACCEPT')} />
              </View>
            )}
          </View>
        )}
      />
    </Screen>
  );
}
const s = StyleSheet.create({ two: { flexDirection: 'row', gap: space[2], paddingHorizontal: space[4] }, half: { flex: 1 } });
