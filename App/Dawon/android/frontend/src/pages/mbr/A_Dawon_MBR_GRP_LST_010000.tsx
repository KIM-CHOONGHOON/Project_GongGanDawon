// A_Dawon_MBR_GRP_LST_010000 — 회원 그룹 목록 (안드로이드)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_MBR_GRP_LST_010000 (회원 그룹 목록).md
// 웹의 "왼쪽 그룹 + 오른쪽 회원"을 두 화면으로 나눕니다: 그룹 목록 → (grpId 로 다시 열림) 그룹 회원.
import { useState } from 'react';
import { View } from 'react-native';
import { AppText } from '../../components/AppText';
import { Button } from '../../components/Button';
import { Confirm, type Ask } from '../../components/Confirm';
import { Empty } from '../../components/Empty';
import { IconButton } from '../../components/IconButton';
import { IconDotsVertical, IconPlus } from '../../components/icons';
import { Badge, PersonRow, PullList, SheetActions } from '../../components/List';
import { LinkRow } from '../../components/Parts';
import { Screen } from '../../components/Screen';
import { Sheet } from '../../components/Sheet';
import { useToast } from '../../components/Toast';
import { changeRole, deleteGroup, fetchGroups, fetchMembers, leaveGroup, removeMember, type Group, type Member } from '../../api/A_Dawon_MBR_GRP_LST_010000.api';
import { useLoad } from '../../lib/useLoad';
import type { ScreenProps } from '../../navigation/types';
import { useSocketEvent } from '../../socket/socketClient';
import { color, space } from '../../styles/tokens';

type P = ScreenProps<'A_Dawon_MBR_GRP_LST_010000'>;
export default function A_Dawon_MBR_GRP_LST_010000(p: P) {
  return p.route.params?.grpId ? <Members {...p} grpId={p.route.params.grpId} /> : <Groups {...p} />;
}

function Groups({ navigation }: P) {
  const { data, error, reload, pull, pulling } = useLoad(fetchGroups, []);
  useSocketEvent('group:changed', () => { void reload(); });
  return (
    <Screen title="내 그룹" onBack={() => navigation.goBack()} scroll={false} flush right={<IconButton label="그룹 만들기" onPress={() => navigation.navigate('A_Dawon_MBR_GRP_REG_010100')}><IconPlus size={24} color={color.text} /></IconButton>}>
      <PullList
        data={data?.groups ?? null} error={error} keyOf={(g) => g.grpId} reload={reload} pull={pull} pulling={pulling}
        header={<LinkRow label="받은 그룹 초대" sub="수락하면 그룹 회원이 됩니다" onPress={() => navigation.navigate('A_Dawon_MBR_INV_LST_020100')} />}
        row={(g) => <PersonRow name={g.grpNm} sub={`${g.grpTypeNm} · ${g.mbrCnt}명${g.pendingCnt ? ` · 수락 대기 ${g.pendingCnt}명` : ''}`} right={g.myRoleCd === 'MEMBER' ? null : <Badge text={g.myRoleNm} tone="line" />} onPress={() => navigation.push('A_Dawon_MBR_GRP_LST_010000', { grpId: g.grpId })} />}
        empty={<Empty symbol="noTalk" title="아직 그룹이 없어요" text="회사나 모임 회원을 묶어 두면 대화방을 한 번에 열 수 있어요" action={{ label: '그룹 만들기', onPress: () => navigation.navigate('A_Dawon_MBR_GRP_REG_010100') }} />}
      />
    </Screen>
  );
}

const isManager = (r?: string) => r === 'OWNER' || r === 'ADMIN';
function Members({ navigation, grpId }: P & { grpId: string }) {
  const toast = useToast();
  const { data, error, reload, pull, pulling } = useLoad(async () => {
    const [g, m] = await Promise.all([fetchGroups(), fetchMembers(grpId)]);
    return { group: g.groups.find((x) => x.grpId === grpId) as Group | undefined, ...m };
  }, [grpId]);
  useSocketEvent('group:changed', () => { void reload(); });
  const [menu, setMenu] = useState(false);
  const [target, setTarget] = useState<Member | null>(null);
  const [ask, setAsk] = useState<Ask | null>(null);
  const group = data?.group;
  const me = data?.myRoleCd;
  const nm = group?.grpNm ?? '그룹';
  const act = (title: string, text: string | undefined, label: string, danger: boolean, job: () => Promise<unknown>, done: string, leave = false) => {
    setMenu(false); setTarget(null);
    setAsk({ title, text, label, danger, run: async () => { await job(); toast.show(done); if (leave) navigation.goBack(); else void reload(); } });
  };
  const actionsOf = (m: Member) => {
    const out: { label: string; onPress: () => void; danger?: boolean }[] = [];
    const wait = m.joinStsCd !== 'ACCEPTED';
    if (m.relationCd === 'FRIEND' && !wait) out.push({ label: '대화하기', onPress: () => { setTarget(null); navigation.navigate('A_Dawon_CHT_ROM_REG_010100', { userId: m.userId }); } });
    if (m.relationCd === 'NONE' || m.relationCd === 'RECEIVED') { if (!wait) out.push({ label: '친구 요청', onPress: () => { setTarget(null); navigation.navigate('A_Dawon_MBR_FRD_REG_030100', { target: { grpId, userId: m.userId, dispNm: m.dispNm } }); } }); }
    if (m.relationCd === 'ME' || !isManager(me) || m.grpRoleCd === 'OWNER') return out;
    if (wait) { out.push({ label: '가입 요청 취소', danger: true, onPress: () => act(`${m.dispNm} 님에게 보낸 가입 요청을 취소할까요?`, undefined, '요청 취소', true, () => removeMember(grpId, m.userId), '가입 요청을 취소했습니다') }); return out; }
    if (me === 'OWNER') {
      out.push(m.grpRoleCd === 'ADMIN'
        ? { label: '관리자 해제', onPress: () => act(`${m.dispNm} 님의 관리자 역할을 해제할까요?`, undefined, '해제', false, () => changeRole(grpId, m.userId, 'MEMBER'), '관리자 역할을 해제했습니다') }
        : { label: '관리자로 지정', onPress: () => act(`${m.dispNm} 님을 관리자로 지정할까요?`, '회원을 초대하고 내보낼 수 있게 됩니다.', '지정', false, () => changeRole(grpId, m.userId, 'ADMIN'), '관리자로 지정했습니다') });
      out.push({ label: '그룹장 넘기기', onPress: () => act(`${m.dispNm} 님에게 그룹장을 넘길까요?`, '나는 관리자가 됩니다.', '넘기기', true, () => changeRole(grpId, m.userId, 'OWNER'), '그룹장을 넘겼습니다') });
    }
    if (me === 'OWNER' || m.grpRoleCd === 'MEMBER') out.push({ label: '그룹에서 제외', danger: true, onPress: () => act(`${m.dispNm} 님을 그룹에서 제외할까요?`, '이미 열린 대화방에는 남아 있습니다.', '제외', true, () => removeMember(grpId, m.userId), '그룹에서 제외했습니다') });
    return out;
  };
  return (
    <Screen
      title={nm} onBack={() => navigation.goBack()} scroll={false} flush right={me ? <IconButton label="그룹 더보기" onPress={() => setMenu(true)}><IconDotsVertical size={24} color={color.text} /></IconButton> : null}
      footer={isManager(me) ? <Button label="그룹 대화 열기" onPress={() => navigation.navigate('A_Dawon_CHT_ROM_REG_010100', { grpId })} /> : undefined}
    >
      <PullList
        data={data?.members ?? null} error={error} keyOf={(m) => m.userId} reload={reload} pull={pull} pulling={pulling}
        header={group?.grpDesc ? <AppText kind="sub" tone="text60" style={{ padding: space[4] }}>{group.grpDesc}</AppText> : null}
        row={(m) => {
          const acts = actionsOf(m);
          return <PersonRow name={m.dispNm} off={m.joinStsCd !== 'ACCEPTED'} sub={m.joinStsCd !== 'ACCEPTED' ? '수락 대기' : m.mbrAliasNm ?? (m.relationCd === 'FRIEND' ? '친구' : null)} marks={<>{m.relationCd === 'ME' && <Badge text="나" tone="mute" />}{isManager(m.grpRoleCd) && <Badge text={m.grpRoleNm} tone="line" />}</>} onPress={acts.length ? () => setTarget(m) : undefined} right={acts.length ? <IconDotsVertical size={20} color={color.text40} /> : null} />;
        }}
        empty={<Empty symbol="noTalk" title="회원이 없어요" />}
      />
      <Sheet open={Boolean(target)} title={target?.dispNm ?? ''} onClose={() => setTarget(null)}>{target && <SheetActions items={actionsOf(target)} />}</Sheet>
      <Sheet open={menu} title={nm} onClose={() => setMenu(false)}>
        <View>
          {isManager(me) && <LinkRow label="회원 추가" onPress={() => { setMenu(false); navigation.navigate('A_Dawon_MBR_GRP_REG_010100', { grpId, mode: 'add' }); }} />}
          {isManager(me) && <LinkRow label="초대 링크 보내기" sub="아직 가입하지 않은 사람" onPress={() => { setMenu(false); navigation.navigate('A_Dawon_MBR_INV_REG_020000', { grpId }); }} />}
          {isManager(me) && <LinkRow label="그룹 정보 수정" onPress={() => { setMenu(false); navigation.navigate('A_Dawon_MBR_GRP_REG_010100', { grpId, mode: 'edit' }); }} />}
          {me === 'OWNER'
            ? <LinkRow danger last label="그룹 삭제" onPress={() => act(`'${nm}' 그룹을 삭제할까요?`, '되돌릴 수 없습니다. 이미 열린 대화방과 대화 내용은 남습니다.', '삭제', true, () => deleteGroup(grpId), '그룹을 삭제했습니다', true)} />
            : <LinkRow danger last label="그룹 나가기" onPress={() => act(`'${nm}' 그룹에서 나갈까요?`, '이미 열린 대화방은 대화방에서 따로 나가야 합니다.', '나가기', true, () => leaveGroup(grpId), '그룹에서 나갔습니다', true)} />}
        </View>
      </Sheet>
      <Confirm ask={ask} onClose={() => setAsk(null)} />
    </Screen>
  );
}
