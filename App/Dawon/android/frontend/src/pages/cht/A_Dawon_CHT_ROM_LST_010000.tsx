// A_Dawon_CHT_ROM_LST_010000 — 대화방 목록 (안드로이드, 아래 탭 "대화")
// 거래별 MD: docs/App/Dawon/android/A_Dawon_CHT_ROM_LST_010000 (대화방 목록).md
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '../../components/AppText';
import { Empty } from '../../components/Empty';
import { Field } from '../../components/Field';
import { IconButton } from '../../components/IconButton';
import { IconMessagePlus, IconSearch, IconX } from '../../components/icons';
import { Badge, PersonRow, PullList, Segments } from '../../components/List';
import { NoticeBell } from '../../components/NoticeBell';
import { Screen } from '../../components/Screen';
import { fetchRooms, type RoomTab } from '../../api/A_Dawon_CHT_ROM_LST_010000.api';
import { listTime } from '../../lib/people';
import { useLoad } from '../../lib/useLoad';
import type { ScreenProps } from '../../navigation/types';
import { useSocketEvent } from '../../socket/socketClient';
import { useAuth } from '../../state/auth';
import { color, space } from '../../styles/tokens';

export default function A_Dawon_CHT_ROM_LST_010000({ navigation }: ScreenProps<'A_Dawon_CHT_ROM_LST_010000'>) {
  const { user } = useAuth();
  const [tab, setTab] = useState<RoomTab>('ALL');
  const [searching, setSearching] = useState(false);
  const [q, setQ] = useState('');
  const [keyword, setKeyword] = useState('');
  useEffect(() => { const t = setTimeout(() => setKeyword(q.trim()), 300); return () => clearTimeout(t); }, [q]);
  const { data, setData, error, reload, pull, pulling } = useLoad(() => fetchRooms(tab, keyword), [tab, keyword]);

  // 새 메시지는 그 줄만 바꿔 맨 위로 — 목록에 없는 방이면 다시 읽음
  useSocketEvent<{ roomId: string; lastMsgCn?: string; lastMsgDt?: string; unreadCnt: number; roomNm?: string }>('room:updated', (p) => {
    if (!data?.rooms.some((r) => r.roomId === p.roomId)) { void reload(); return; }
    setData((d) => {
      if (!d) return d;
      const rooms = d.rooms.map((r) => (r.roomId === p.roomId ? { ...r, unreadCnt: p.unreadCnt, lastMsgCn: p.lastMsgCn ?? r.lastMsgCn, lastMsgDt: p.lastMsgDt ?? r.lastMsgDt, roomNm: p.roomNm ?? r.roomNm } : r));
      if (p.lastMsgDt) rooms.sort((a, b) => b.lastMsgDt.localeCompare(a.lastMsgDt));
      return { ...d, rooms };
    });
  });
  useSocketEvent(['room:created', 'room:member-left', 'room:closed', 'friend:changed'], () => { void reload(); });

  return (
    <Screen
      title="대화" scroll={false} flush inTab
      right={<><IconButton label={searching ? '찾기 닫기' : '대화방 찾기'} onPress={() => { setSearching((v) => !v); setQ(''); }}>{searching ? <IconX size={24} color={color.text} /> : <IconSearch size={24} color={color.text} />}</IconButton><IconButton label="새 대화" onPress={() => navigation.navigate('A_Dawon_CHT_ROM_REG_010100')}><IconMessagePlus size={24} color={color.text} /></IconButton><NoticeBell /></>}
      top={(
        <>
          {searching && <View style={s.search}><Field label="대화방이나 상대 이름" value={q} onChangeText={setQ} autoFocus returnKeyType="search" maxLength={50} /></View>}
          {user?.userTypeCd === 'STAFF' && <Segments value={tab} onChange={setTab} items={[{ key: 'ALL', label: '전체', count: data?.tabUnread.ALL }, { key: 'STAFF', label: '상담', count: data?.tabUnread.STAFF }, { key: 'PERSONAL', label: '친구·그룹', count: data?.tabUnread.PERSONAL }]} />}
        </>
      )}
    >
      <PullList
        data={data?.rooms ?? null} error={error} keyOf={(r) => r.roomId} reload={reload} pull={pull} pulling={pulling}
        empty={keyword ? <Empty symbol="noTalk" title="찾는 대화방이 없습니다" /> : <Empty symbol="noTalk" title="아직 대화가 없어요" text="친구와 대화를 시작해 보세요" action={{ label: '새 대화', onPress: () => navigation.navigate('A_Dawon_CHT_ROM_REG_010100') }} />}
        row={(r) => (
          <PersonRow
            name={r.roomNm} sub={r.lastMsgCn || ' '} label={`${r.roomNm}, ${r.lastMsgCn}${r.unreadCnt ? `, 안 읽은 메시지 ${r.unreadCnt}개` : ''}`}
            marks={<>{r.oneToOneYn === 'N' && <AppText kind="sub" tone="text60">{r.mbrCnt}</AppText>}{r.roomTypeCd === 'STAFF' && <Badge text="상담" tone="line" />}</>}
            right={<View style={s.right}><AppText kind="micro" tone="text60" maxFontSizeMultiplier={1.3}>{listTime(r.lastMsgDt)}</AppText>{r.unreadCnt > 0 ? <Badge count={r.unreadCnt} /> : <View style={{ height: 20 }} />}</View>}
            onPress={() => navigation.navigate('A_Dawon_CHT_ROM_DTL_020000', { roomId: r.roomId, roomNm: r.roomNm })}
          />
        )}
      />
    </Screen>
  );
}
const s = StyleSheet.create({ search: { paddingHorizontal: space[4], paddingBottom: space[3] }, right: { alignItems: 'flex-end', gap: space[1], minWidth: 56 } });
