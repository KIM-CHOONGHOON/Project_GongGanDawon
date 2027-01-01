// A_Dawon_MBR_NTC_LST_050000 — 알림함 (안드로이드, 최근 90일)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_MBR_NTC_LST_050000 (알림함).md
import { useRef, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { AppText } from '../../components/AppText';
import { Button } from '../../components/Button';
import { Empty } from '../../components/Empty';
import { IconButton } from '../../components/IconButton';
import { IconAdjustmentsHorizontal, IconChevronRight } from '../../components/icons';
import { Badge, PullList, Segments } from '../../components/List';
import { CheckRow } from '../../components/Parts';
import { Screen } from '../../components/Screen';
import { Sheet } from '../../components/Sheet';
import { useToast } from '../../components/Toast';
import { errorText } from '../../api/http';
import { fetchNotices, readAllNotices, readNotice, type Notice } from '../../api/A_Dawon_MBR_NTC_LST_050000.api';
import { noticeTarget } from '../../lib/links';
import { shortDt } from '../../lib/rules';
import { useLoad } from '../../lib/useLoad';
import type { ScreenProps } from '../../navigation/types';
import { useSocketEvent } from '../../socket/socketClient';
import { useAuth } from '../../state/auth';
import { setUnread, useQuietNotices, useUnread } from '../../state/notices';
import { color, space } from '../../styles/tokens';

export default function A_Dawon_MBR_NTC_LST_050000({ navigation }: ScreenProps<'A_Dawon_MBR_NTC_LST_050000'>) {
  const nav = useNavigation() as unknown as { navigate: (name: string, params?: object) => void; popTo: (name: string, params?: object) => void };
  const toast = useToast();
  const { can, mobileVerifyRequired } = useAuth();
  const unread = useUnread();
  useQuietNotices();
  const [only, setOnly] = useState<'ALL' | 'UNREAD'>('ALL');
  const [type, setType] = useState('');
  const [sheet, setSheet] = useState(false);
  const [busy, setBusy] = useState(false);
  const [more, setMore] = useState(false);
  const end = useRef(false);
  const len = useRef(0);
  // 다시 읽을 때는 이미 펼친 만큼 한 번에 받아 보던 자리를 지킴
  const { data, setData, error, reload, pull, pulling } = useLoad(async () => {
    const r = await fetchNotices(only === 'UNREAD', type, 1, len.current > 50 ? 100 : len.current > 20 ? 50 : 20);
    setUnread(r.unreadCnt); end.current = false; len.current = r.list.length;
    return r;
  }, [only, type]);
  useSocketEvent('notice:new', () => { void reload(); });

  const next = async () => {
    if (!data || more || end.current || data.list.length >= data.totalCnt) return;
    setMore(true);
    try {
      const at = only === 'UNREAD' ? data.list.filter((n) => n.readYn === 'N').length : data.list.length; // 안 읽음만 볼 때는 읽은 만큼 쪽이 당겨짐
      const r = await fetchNotices(only === 'UNREAD', type, Math.floor(at / 20) + 1, 20);
      const had = new Set(data.list.map((n) => n.noticeId));
      const add = r.list.filter((n) => !had.has(n.noticeId));
      end.current = !add.length;
      setData((d) => { if (!d) return d; const list = [...d.list, ...add.filter((n) => !d.list.some((x) => x.noticeId === n.noticeId))]; len.current = list.length; return { ...d, totalCnt: r.totalCnt, list }; });
    } catch (e) { end.current = true; toast.show(errorText(e)); } finally { setMore(false); }
  };
  const target = (n: Notice) => noticeTarget(n.linkPgmId, n.taskId, can, mobileVerifyRequired);
  const open = (n: Notice) => {
    if (n.readYn === 'N') {
      setData((d) => d && { ...d, list: d.list.map((x) => (x.noticeId === n.noticeId ? { ...x, readYn: 'Y' } : x)) });
      readNotice(n.noticeId).then((r) => setUnread(r.unreadCnt)).catch(() => { void reload(); });
    }
    const to = target(n);
    if (to === 'PC') toast.show('PC의 관리자 화면에서 볼 수 있습니다');
    else if (to) nav[to.name === 'Main' ? 'popTo' : 'navigate'](to.name, to.params); // 아래 탭은 새로 쌓지 않고 돌아감
  };
  const readAll = async () => {
    setBusy(true);
    try { setUnread((await readAllNotices()).unreadCnt); await reload(); } catch (e) { toast.show(errorText(e)); } finally { setBusy(false); }
  };

  return (
    <Screen
      title="알림함" onBack={() => navigation.goBack()} scroll={false} flush
      right={<><Button small kind="text" label="모두 읽음" busy={busy} disabled={!unread} onPress={readAll} /><IconButton label={type ? '종류 고르기, 지금 하나만 보는 중' : '종류 고르기'} onPress={() => setSheet(true)}><IconAdjustmentsHorizontal size={24} color={type ? color.primary : color.text} /></IconButton></>}
      top={<Segments value={only} onChange={(k) => { len.current = 0; setOnly(k); }} items={[{ key: 'ALL', label: '전체' }, { key: 'UNREAD', label: '안 읽음', count: unread }]} />}
    >
      <PullList
        data={data?.list ?? null} error={error} keyOf={(n) => n.noticeId} reload={reload} pull={pull} pulling={pulling} onEnd={next}
        footer={more ? <ActivityIndicator color={color.primary} style={{ margin: space[4] }} /> : data && data.list.length > 0 && data.list.length >= data.totalCnt ? <AppText kind="sub" tone="text60" center style={{ padding: space[4] }}>최근 90일 동안 받은 알림입니다</AppText> : null}
        empty={<Empty symbol="noTalk" title={only === 'UNREAD' ? '안 읽은 알림이 없어요' : '받은 알림이 없어요'} />}
        row={(n) => {
          const to = target(n);
          return (
            <Pressable onPress={() => open(n)} accessibilityRole="button" accessibilityLabel={`${n.readYn === 'N' ? '안 읽음, ' : ''}${n.noticeTypeNm}, ${n.noticeTitle}, ${n.noticeCn ?? ''}, ${shortDt(n.regDt)}`} android_ripple={{ color: color.text10 }} style={[s.row, n.readYn === 'N' && s.new]}>
              <View style={[s.dot, n.readYn === 'N' && { backgroundColor: color.alert }]} />
              <View style={{ flex: 1, gap: 2 }}>
                <View style={s.top}><Badge text={n.noticeTypeNm} tone="mute" /><AppText kind="micro" tone="text60">{shortDt(n.regDt)}</AppText></View>
                <AppText kind={n.readYn === 'N' ? 'strong' : 'body'}>{n.noticeTitle}</AppText>
                {n.noticeCn && <AppText kind="sub" tone="text60">{n.noticeCn}</AppText>}
              </View>
              {to && to !== 'PC' ? <IconChevronRight size={20} color={color.text40} /> : null}
            </Pressable>
          );
        }}
      />
      <Sheet open={sheet} title="종류 고르기" onClose={() => setSheet(false)} footer={<Button kind="text" label="닫기" onPress={() => setSheet(false)} />}>
        {[{ dtlCd: '', dtlNm: '모든 종류' }, ...(data?.types ?? [])].map((t) => <CheckRow key={t.dtlCd} one label={t.dtlNm} checked={type === t.dtlCd} onToggle={() => { len.current = 0; setType(t.dtlCd); setSheet(false); }} />)}
      </Sheet>
    </Screen>
  );
}
const s = StyleSheet.create({
  row: { minHeight: 76, flexDirection: 'row', alignItems: 'center', gap: space[2], paddingLeft: space[2], paddingRight: space[3], paddingVertical: space[3] },
  new: { backgroundColor: color.card },
  dot: { width: 8, height: 8, borderRadius: 4 },
  top: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
});
