// A_Dawon_MBR_FRD_LST_030000 — 친구 목록 (안드로이드, 아래 탭 "친구")
// 거래별 MD: docs/App/Dawon/android/A_Dawon_MBR_FRD_LST_030000 (친구 목록).md
// 작은 화면이라 탭은 3개(친구·받은 요청·보낸 요청)만 두고, 차단한 회원은 더보기에서 엽니다. 그룹은 친구 목록 맨 위 줄로 들어갑니다.
import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '../../components/AppText';
import { Button } from '../../components/Button';
import { Confirm, type Ask } from '../../components/Confirm';
import { Empty } from '../../components/Empty';
import { Field } from '../../components/Field';
import { IconButton } from '../../components/IconButton';
import { IconDotsVertical, IconStarFilled, IconUserPlus } from '../../components/icons';
import { Badge, PersonRow, PullList, Segments, SheetActions } from '../../components/List';
import { CheckRow, ErrorBox, LinkRow } from '../../components/Parts';
import { NoticeBell } from '../../components/NoticeBell';
import { Screen } from '../../components/Screen';
import { Sheet } from '../../components/Sheet';
import { useToast } from '../../components/Toast';
import { errorText } from '../../api/http';
import { changeFriend, fetchFriends, reportFriend, saveSetting, type ActionCd, type Friend, type TabCd } from '../../api/A_Dawon_MBR_FRD_LST_030000.api';
import { dayOf, has } from '../../lib/people';
import { useLoad } from '../../lib/useLoad';
import type { ScreenProps } from '../../navigation/types';
import { useSocketEvent } from '../../socket/socketClient';
import { color, space } from '../../styles/tokens';

const EMPTY: Record<TabCd, string> = { FRIEND: '아직 친구가 없어요', RECEIVED: '받은 요청이 없어요', SENT: '보낸 요청이 없어요', BLOCKED: '차단한 회원이 없어요' };
const DONE: Record<ActionCd, string> = { ACCEPT: '친구가 되었습니다', REJECT: '요청을 거절했습니다', CANCEL: '요청을 취소했습니다', DELETE: '친구를 삭제했습니다', BLOCK: '차단했습니다', UNBLOCK: '차단을 풀었습니다. 다시 친구가 되려면 친구 요청을 보내 주세요' };

export default function A_Dawon_MBR_FRD_LST_030000({ navigation }: ScreenProps<'A_Dawon_MBR_FRD_LST_030000'>) {
  const toast = useToast();
  const [tabCd, setView] = useState<TabCd>('FRIEND');
  const { data, error, reload, pull, pulling } = useLoad(() => fetchFriends(tabCd), [tabCd]);
  const [q, setQ] = useState('');
  const [showHidden, setShowHidden] = useState(false);
  const [more, setMore] = useState(false);
  const [target, setTarget] = useState<Friend | null>(null);
  const [edit, setEdit] = useState<Friend | null>(null);
  const [nick, setNick] = useState('');
  const [report, setReport] = useState<Friend | null>(null);
  const [reason, setReason] = useState('');
  const [reportCn, setReportCn] = useState('');
  const [ask, setAsk] = useState<Ask | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [sheetError, setSheetError] = useState<string | null>(null);
  useSocketEvent(['friend:requested', 'friend:accepted', 'friend:removed', 'friend:changed', 'group:changed'], () => { void reload(); });

  const list = useMemo(() => (data?.list ?? []).filter((f) => (tabCd !== 'FRIEND' || (q ? has(f.dispNm, q) || has(f.nickNm, q) : f.hideYn === 'N' || showHidden))), [data, q, showHidden, tabCd]);
  const hiddenCnt = tabCd === 'FRIEND' ? (data?.list.filter((f) => f.hideYn === 'Y').length ?? 0) : 0;

  const act = async (f: Friend, cd: ActionCd) => {
    setBusy(f.friendUserId + cd);
    try { await changeFriend(f.friendUserId, cd); toast.show(DONE[cd]); } catch (e) { toast.show(errorText(e)); } finally { setBusy(null); void reload(); }
  };
  const askAct = (f: Friend, cd: 'DELETE' | 'BLOCK', text: string, label: string) => setAsk({ title: `${f.dispNm} 님을 ${cd === 'DELETE' ? '친구에서 삭제' : '차단'}할까요?`, text, label, danger: true, run: async () => { await changeFriend(f.friendUserId, cd); toast.show(DONE[cd]); void reload(); } });
  const setting = async (f: Friend, next: Partial<Pick<Friend, 'favoriteYn' | 'hideYn' | 'friendNickNm'>>, text: string) => {
    await saveSetting({ friendUserId: f.friendUserId, friendNickNm: f.friendNickNm, favoriteYn: f.favoriteYn, hideYn: f.hideYn, ...next });
    toast.show(text); void reload();
  };
  const quick = (f: Friend, next: Parameters<typeof setting>[1], text: string) => { setTarget(null); setting(f, next, text).catch((e) => toast.show(errorText(e))); };
  const form = async (job: () => Promise<unknown>, close: () => void) => {
    setBusy('form'); setSheetError(null);
    try { await job(); close(); } catch (e) { setSheetError(errorText(e)); } finally { setBusy(null); }
  };
  const openReport = (f: Friend) => { setTarget(null); setReason(''); setReportCn(''); setSheetError(null); setReport(f); };

  const row = (f: Friend) => {
    if (tabCd === 'RECEIVED') {
      return (
        <View style={s.card}>
          <PersonRow name={f.dispNm} sub={`${f.friendSrcNm} · ${dayOf(f.reqDt)}`} right={<IconButton label={`${f.dispNm} 더보기`} onPress={() => setTarget(f)}><IconDotsVertical size={22} color={color.text60} /></IconButton>} />
          {f.reqMsg && <AppText kind="sub" style={s.msg}>{f.reqMsg}</AppText>}
          <View style={s.two}>
            <Button small kind="secondary" label="거절" style={s.half} busy={busy === `${f.friendUserId}REJECT`} disabled={Boolean(busy)} onPress={() => act(f, 'REJECT')} />
            <Button small label="수락" style={s.half} busy={busy === `${f.friendUserId}ACCEPT`} disabled={Boolean(busy)} onPress={() => act(f, 'ACCEPT')} />
          </View>
        </View>
      );
    }
    const right = tabCd === 'SENT' ? <Button small kind="text" label="취소" disabled={Boolean(busy)} onPress={() => act(f, 'CANCEL')} /> : tabCd === 'BLOCKED' ? <Button small kind="text" label="차단 해제" disabled={Boolean(busy)} onPress={() => act(f, 'UNBLOCK')} /> : null;
    return (
      <PersonRow
        name={f.dispNm} off={f.hideYn === 'Y'} sub={tabCd === 'FRIEND' ? (f.friendNickNm && f.nickNm ? f.nickNm : null) : dayOf(f.reqDt)} right={right}
        marks={tabCd === 'FRIEND' ? <>{f.favoriteYn === 'Y' && <IconStarFilled size={14} color={color.primary} />}{f.hideYn === 'Y' && <Badge text="숨김" tone="mute" />}</> : null}
        onPress={tabCd === 'FRIEND' ? () => setTarget(f) : undefined} onLongPress={tabCd === 'SENT' ? () => setTarget(f) : undefined}
      />
    );
  };
  const side = tabCd === 'BLOCKED';

  return (
    <Screen
      title={side ? '차단한 회원' : '친구'} onBack={side ? () => setView('FRIEND') : undefined} scroll={false} flush inTab
      right={side ? null : <><IconButton label="친구 찾기" onPress={() => navigation.navigate('A_Dawon_MBR_FRD_REG_030100')}><IconUserPlus size={24} color={color.text} /></IconButton><IconButton label="더보기" onPress={() => setMore(true)}><IconDotsVertical size={24} color={color.text} /></IconButton><NoticeBell /></>}
      top={side ? null : <Segments value={tabCd} onChange={setView} items={[{ key: 'FRIEND', label: '친구' }, { key: 'RECEIVED', label: '받은 요청', count: data?.receivedCnt }, { key: 'SENT', label: '보낸 요청' }]} />}
    >
      <PullList
          data={data ? list : null} error={error} keyOf={(f) => f.friendUserId} row={row} reload={reload} pull={pull} pulling={pulling}
          header={tabCd !== 'FRIEND' ? null : (
            <>
              {(data?.list.length ?? 0) > 7 && <View style={s.search}><Field label="친구 이름 찾기" value={q} onChangeText={setQ} returnKeyType="search" /></View>}
              <LinkRow label="내 그룹" sub={data?.groupCnt ? `받은 그룹 초대 ${data.groupCnt}건` : '회사·모임별로 회원을 묶어 관리'} onPress={() => navigation.navigate('A_Dawon_MBR_GRP_LST_010000')} />
            </>
          )}
          empty={q ? <Empty symbol="noTalk" title="찾는 친구가 없습니다" /> : hiddenCnt ? <Empty symbol="noTalk" title="모두 숨긴 친구입니다" action={{ label: '숨긴 친구 보기', onPress: () => setShowHidden(true) }} /> : <Empty symbol="noTalk" title={EMPTY[tabCd]} text={tabCd === 'FRIEND' ? '친구가 되면 대화할 수 있어요' : undefined} action={tabCd === 'FRIEND' ? { label: '친구 찾기', onPress: () => navigation.navigate('A_Dawon_MBR_FRD_REG_030100') } : undefined} />}
        />

      <Sheet open={more} title="더보기" onClose={() => setMore(false)}>
        <LinkRow label="친구 찾기" sub="번호·이메일·친구 코드로 찾기" onPress={() => { setMore(false); navigation.navigate('A_Dawon_MBR_FRD_REG_030100'); }} />
        <LinkRow label="초대하기" sub="아직 가입하지 않은 사람에게 링크 보내기" onPress={() => { setMore(false); navigation.navigate('A_Dawon_MBR_INV_REG_020000'); }} />
        <LinkRow label="차단한 회원" onPress={() => { setMore(false); setView('BLOCKED'); }} last={!hiddenCnt} />
        {hiddenCnt > 0 && <LinkRow last label={showHidden ? '숨긴 친구 감추기' : `숨긴 친구 보기 (${hiddenCnt})`} onPress={() => { setMore(false); setView('FRIEND'); setShowHidden((v) => !v); }} />}
      </Sheet>

      <Sheet open={Boolean(target)} title={target?.dispNm ?? ''} onClose={() => setTarget(null)}>
        {target && tabCd === 'FRIEND' && (
          <>
            {target.hideYn === 'N' && <Button label="대화하기" onPress={() => { const f = target; setTarget(null); navigation.navigate('A_Dawon_CHT_ROM_REG_010100', { userId: f.friendUserId }); }} />}
            <SheetActions items={[
              { label: '별명 정하기', onPress: () => { setNick(target.friendNickNm ?? ''); setSheetError(null); setEdit(target); setTarget(null); } },
              target.favoriteYn === 'Y' ? { label: '즐겨찾기에서 빼기', onPress: () => quick(target, { favoriteYn: 'N' }, '즐겨찾기에서 뺐습니다') } : { label: '즐겨찾기에 넣기', onPress: () => quick(target, { favoriteYn: 'Y' }, '즐겨찾기에 넣었습니다') },
              target.hideYn === 'Y' ? { label: '다시 보이게 하기', onPress: () => quick(target, { hideYn: 'N' }, '다시 보이게 했습니다') } : { label: '목록에서 숨기기', onPress: () => quick(target, { hideYn: 'Y' }, '친구를 숨겼습니다') },
              { label: '친구 삭제', danger: true, onPress: () => { const f = target; setTarget(null); askAct(f, 'DELETE', '서로의 친구 목록에서 사라지고 1:1 대화에 글을 쓸 수 없습니다. 지난 대화는 남습니다.', '친구 삭제'); } },
              { label: '차단', danger: true, onPress: () => { const f = target; setTarget(null); askAct(f, 'BLOCK', '이 회원은 나에게 메시지나 친구 요청을 보낼 수 없습니다. 차단한 사실은 상대에게 알리지 않습니다.', '차단'); } },
              { label: '신고', danger: true, onPress: () => openReport(target) },
            ]} />
          </>
        )}
        {target && tabCd !== 'FRIEND' && (
          <SheetActions items={[
            { label: '차단', danger: true, onPress: () => { const f = target; setTarget(null); askAct(f, 'BLOCK', '이 회원은 나에게 메시지나 친구 요청을 보낼 수 없습니다. 차단한 사실은 상대에게 알리지 않습니다.', '차단'); } },
            { label: '신고', danger: true, onPress: () => openReport(target) },
          ]} />
        )}
      </Sheet>

      <Sheet open={Boolean(edit)} title="별명 정하기" onClose={() => setEdit(null)} footer={<><Button label="저장" busy={busy === 'form'} onPress={() => edit && form(() => setting(edit, { friendNickNm: nick.trim() || null }, '별명을 저장했습니다'), () => setEdit(null))} /><Button kind="text" label="취소" onPress={() => setEdit(null)} /></>}>
        <Field label="내가 부르는 별명" hint="비우면 상대의 대화명으로 보입니다. 상대에게는 보이지 않습니다" value={nick} onChangeText={setNick} maxLength={20} autoFocus />
        <ErrorBox text={sheetError} />
      </Sheet>

      <Sheet open={Boolean(report)} title={`${report?.dispNm ?? ''} 님 신고`} onClose={() => setReport(null)} footer={<><Button kind="danger" label="신고" disabled={!reason} busy={busy === 'form'} onPress={() => report && form(async () => { await reportFriend({ friendUserId: report.friendUserId, reportReasonCd: reason, reportCn: reportCn.trim() || null }); toast.show('신고를 접수했습니다'); }, () => setReport(null))} /><Button kind="text" label="취소" onPress={() => setReport(null)} /></>}>
        <AppText kind="sub" tone="text60">신고한 사실은 상대에게 알리지 않습니다.</AppText>
        {(data?.reasons ?? []).map((r) => <CheckRow one key={r.dtlCd} label={r.dtlNm} checked={reason === r.dtlCd} onToggle={() => setReason(r.dtlCd)} />)}
        <Field label="내용 (선택)" value={reportCn} onChangeText={setReportCn} maxLength={200} multiline />
        <ErrorBox text={sheetError} />
      </Sheet>
      <Confirm ask={ask} onClose={() => setAsk(null)} />
    </Screen>
  );
}
const s = StyleSheet.create({
  search: { paddingHorizontal: space[4], paddingVertical: space[3] },
  card: { paddingBottom: space[3] },
  msg: { marginHorizontal: space[4], marginBottom: space[3], padding: space[3], backgroundColor: color.card, borderRadius: 12, overflow: 'hidden' },
  two: { flexDirection: 'row', gap: space[2], paddingHorizontal: space[4] },
  half: { flex: 1 },
});
