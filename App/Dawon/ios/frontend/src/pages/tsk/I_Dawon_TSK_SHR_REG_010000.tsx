// I_Dawon_TSK_SHR_REG_010000 — 일정·약속·업무 공유 등록·수정·취소 (iOS)
// 거래별 MD: docs/App/Dawon/ios/I_Dawon_TSK_SHR_REG_010000 (일정·약속·업무 공유 등록).md
// 2단계: 무엇을 언제 → 누구와. 시작을 옮기면 걸리는 시간을 그대로 두고 마감도 함께 옮깁니다.
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { usePreventRemove } from '@react-navigation/native';
import { AppText } from '../../components/AppText';
import { Button } from '../../components/Button';
import { Choice } from '../../components/Choice';
import { Confirm, type Ask } from '../../components/Confirm';
import { DateField } from '../../components/DateField';
import { Empty } from '../../components/Empty';
import { Field } from '../../components/Field';
import { IconCircle } from '../../components/icons';
import { Badge, PersonRow } from '../../components/List';
import { Card, CheckRow, ErrorBox, StepBar } from '../../components/Parts';
import { Screen } from '../../components/Screen';
import { Sheet } from '../../components/Sheet';
import { useToast } from '../../components/Toast';
import { errorText } from '../../api/http';
import { cancelTask, createTask, fetchForm, updateTask, type Role, type TaskForm, type TaskInput } from '../../api/I_Dawon_TSK_SHR_REG_010000.api';
import { has } from '../../lib/people';
import { moveDue, todayKst } from '../../lib/task';
import type { ScreenProps } from '../../navigation/types';
import { color, space } from '../../styles/tokens';
import { Press } from '../../components/Press';

type Form = { taskTypeCd: string; taskTitle: string; taskCn: string; placeNm: string; allDay: boolean; startDt: string; dueDt: string; teamId: string; roles: Record<string, Role> };
const cut = (dt: string | null, allDay: boolean) => (dt ?? '').slice(0, allDay ? 10 : 16);

export default function I_Dawon_TSK_SHR_REG_010000({ navigation, route }: ScreenProps<'I_Dawon_TSK_SHR_REG_010000'>) {
  const p = route.params;
  const taskId = 'taskId' in p ? p.taskId : undefined;
  const roomId = 'roomId' in p ? p.roomId : undefined;
  const date = ('date' in p && p.date) || todayKst();
  const toast = useToast();
  const [info, setInfo] = useState<TaskForm | null>(null);
  const [form, setForm] = useState<Form | null>(null);
  const [step, setStep] = useState(1);
  const [dirty, setDirty] = useState(false);
  const [q, setQ] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [leaving, setLeaving] = useState(false);
  const [done, setDone] = useState(0); // 저장·그만두기 뒤에 돌아갈 화면 수
  const [ask, setAsk] = useState<Ask | null>(null);
  const load = () => {
    setError(null);
    fetchForm(taskId ? { taskId } : { roomId }).then((d) => {
      setInfo(d);
      const t = d.task;
      const all = t?.allDayYn === 'Y';
      setForm(t
        ? { taskTypeCd: t.taskTypeCd, taskTitle: t.taskTitle, taskCn: t.taskCn ?? '', placeNm: t.placeNm ?? '', allDay: all, startDt: cut(t.startDt, all), dueDt: cut(t.dueDt, all), teamId: t.teamId ?? '', roles: Object.fromEntries(t.members.map((m) => [m.userId, m.taskMbrRoleCd])) }
        : { taskTypeCd: 'SCHEDULE', taskTitle: '', taskCn: '', placeNm: '', allDay: false, startDt: `${date} 09:00`, dueDt: `${date} 10:00`, teamId: '', roles: Object.fromEntries(d.members.filter((m) => m.meYn === 'Y').map((m) => [m.userId, 'ASSIGNEE' as Role])) });
    }).catch((e) => setError(errorText(e)));
  };
  useEffect(load, []);
  useEffect(() => { if (done) navigation.pop(done); }, [done]); // 뒤로 막기를 푼 다음에 나감
  const back = () => { if (busy) return; if (step === 2) setStep(1); else if (dirty) setLeaving(true); else setDone(1); };
  usePreventRemove(!done && (step === 2 || dirty), back);

  const set = (patch: Partial<Form>) => { setForm((f) => (f ? { ...f, ...patch } : f)); setDirty(true); };
  const members = useMemo(() => (info?.members ?? []).filter((m) => !q || has(m.dispNm, q)), [info, q]);
  if (!form || !info) return <Screen title="일정" onBack={() => navigation.goBack()}>{error ? <Empty symbol="noWay" title={error} action={{ label: '다시 불러오기', onPress: load }} /> : <ActivityIndicator color={color.primary} />}</Screen>;

  const late = form.startDt !== '' && form.startDt > form.dueDt;
  const roles = Object.values(form.roles);
  const setAllDay = () => {
    const allDay = !form.allDay;
    set({ allDay, startDt: form.startDt && (allDay ? form.startDt.slice(0, 10) : `${form.startDt} 09:00`), dueDt: allDay ? form.dueDt.slice(0, 10) : `${form.dueDt} 18:00` });
  };
  const toggle = (id: string) => { const r = { ...form.roles }; if (r[id]) delete r[id]; else r[id] = roles.includes('ASSIGNEE') ? 'ATTENDEE' : 'ASSIGNEE'; set({ roles: r }); };
  const pickTeam = (teamId: string) => {
    const team = info.teams.find((t) => t.teamId === teamId);
    set({ teamId, roles: team ? { ...Object.fromEntries(team.userIds.map((u) => [u, 'ATTENDEE' as Role])), ...form.roles } : form.roles }); // 이미 정한 역할은 그대로
  };
  const save = async () => {
    setBusy(true); setError(null);
    const body: TaskInput = {
      taskTypeCd: form.taskTypeCd, taskTitle: form.taskTitle.trim(), taskCn: form.taskCn.trim() || null, placeNm: form.taskTypeCd === 'APPOINTMENT' ? form.placeNm.trim() || null : null,
      startDt: form.startDt || null, dueDt: form.dueDt, allDayYn: form.allDay ? 'Y' : 'N', teamId: form.teamId || null, members: Object.entries(form.roles).map(([userId, taskMbrRoleCd]) => ({ userId, taskMbrRoleCd })),
    };
    try {
      if (taskId) await updateTask(taskId, body); else await createTask(info.roomId, body);
      toast.show(taskId ? '일정을 고쳤습니다' : '대화방에 일정을 올렸습니다');
      setDone(1);
    } catch (e) { setError(errorText(e)); setBusy(false); }
  };
  const roleNm = (r: Role) => info.mbrRoles.find((x) => x.dtlCd === r)?.dtlNm ?? '';
  return (
    <Screen
      title={taskId ? '일정 고치기' : '일정 올리기'} onBack={back}
      footer={step === 1 ? <Button label="다음" disabled={!form.taskTitle.trim() || !form.dueDt || late} onPress={() => { setError(null); setStep(2); }} /> : <Button label={taskId ? '저장' : `${roles.length}명과 함께 올리기`} disabled={!roles.includes('ASSIGNEE')} busy={busy} onPress={save} />}
    >
      <StepBar steps={['무엇을 언제', '누구와']} now={step} />
      <AppText kind="sub" tone="text60" numberOfLines={1}>{info.roomNm}</AppText>
      <ErrorBox text={error} />
      {step === 1 && (
        <>
          <Choice label="유형" items={info.taskTypes.map((t) => ({ key: t.dtlCd, label: t.dtlNm }))} value={form.taskTypeCd} onChange={(taskTypeCd) => set({ taskTypeCd })} />
          <Field label="제목" value={form.taskTitle} onChangeText={(taskTitle) => set({ taskTitle })} maxLength={200} returnKeyType="done" />
          <CheckRow label="종일" checked={form.allDay} onToggle={setAllDay} />
          <DateField label="시작" value={form.startDt} dateOnly={form.allDay} onChange={(v) => set({ startDt: v, dueDt: form.startDt ? moveDue(form.startDt, v, form.dueDt) : v > form.dueDt ? v : form.dueDt })} />
          {form.startDt !== '' && form.taskTypeCd === 'WORK' && <Button small kind="text" label="시작 없이 마감만 정하기" onPress={() => set({ startDt: '' })} style={{ alignSelf: 'flex-start', paddingHorizontal: 0 }} />}
          <DateField label={form.taskTypeCd === 'APPOINTMENT' ? '끝' : '마감'} value={form.dueDt} dateOnly={form.allDay} min={form.startDt || undefined} onChange={(dueDt) => set({ dueDt })} error={late ? '시작과 같거나 뒤여야 합니다' : null} />
          {form.taskTypeCd === 'APPOINTMENT' && <Field label="장소 (선택)" value={form.placeNm} onChangeText={(placeNm) => set({ placeNm })} maxLength={200} />}
          <Field label="내용 (선택)" value={form.taskCn} onChangeText={(taskCn) => set({ taskCn })} maxLength={4000} multiline />
          {taskId && <AppText kind="sub" tone="text60">시작이나 마감을 바꾸면 참석 여부를 다시 물어봅니다.</AppText>}
          {taskId && <Button kind="dangerText" label="일정 취소" onPress={() => setAsk({ title: '일정을 취소할까요?', text: '달력과 할 일에서 사라지고 함께하는 사람에게 알림이 갑니다. 되돌릴 수 없습니다.', label: '일정 취소', danger: true, run: async () => { await cancelTask(taskId); toast.show('일정을 취소했습니다'); setDone(2); } })} />}
        </>
      )}
      {step === 2 && (
        <>
          {info.teams.length > 0 && <Card title="팀"><View style={{ paddingHorizontal: space[4] }}><CheckRow one label="대화방 전체" checked={!form.teamId} onToggle={() => pickTeam('')} />{info.teams.map((t) => <CheckRow one key={t.teamId} label={t.teamNm} checked={form.teamId === t.teamId} onToggle={() => pickTeam(t.teamId)} />)}</View></Card>}
          <AppText kind="sub" tone={roles.includes('ASSIGNEE') ? 'text60' : 'alert'}>{roles.includes('ASSIGNEE') ? '이름을 누르면 더하거나 빠집니다. 오른쪽을 누르면 참석자와 담당자를 바꿉니다.' : '담당자를 한 명 이상 정해 주세요. 오른쪽을 누르면 담당자가 됩니다.'}</AppText>
          {info.members.length > 8 && <Field label="이름 찾기" value={q} onChangeText={setQ} />}
          <Card>
            {members.map((m) => {
              const r = form.roles[m.userId];
              return (
                <PersonRow
                  key={m.userId} name={m.dispNm} off={!r} checked={Boolean(r)} onPress={() => toggle(m.userId)} marks={m.meYn === 'Y' ? <Badge text="나" tone="mute" /> : null}
                  right={r ? <Press onPress={() => set({ roles: { ...form.roles, [m.userId]: r === 'ASSIGNEE' ? 'ATTENDEE' : 'ASSIGNEE' } })} accessibilityRole="button" accessibilityLabel={`${m.dispNm}, 지금 ${roleNm(r)}. 바꾸기`} style={[s.role, r === 'ASSIGNEE' && s.roleOn]}><AppText kind="sub" tone={r === 'ASSIGNEE' ? 'card' : 'text'}>{roleNm(r)}</AppText></Press> : <IconCircle size={26} color={color.text40} />}
                />
              );
            })}
          </Card>
        </>
      )}
      <Sheet open={leaving} title="그만 쓸까요?" onClose={() => setLeaving(false)} footer={<><Button kind="danger" label="그만 쓰기" onPress={() => { setLeaving(false); setDone(1); }} /><Button kind="text" label="계속 쓰기" onPress={() => setLeaving(false)} /></>}>
        <AppText tone="text60">입력한 내용이 저장되지 않습니다.</AppText>
      </Sheet>
      <Confirm ask={ask} onClose={() => setAsk(null)} />
    </Screen>
  );
}
const s = StyleSheet.create({
  role: { minHeight: 40, minWidth: 72, paddingHorizontal: space[3], borderRadius: 999, borderWidth: 1, borderColor: color.border, alignItems: 'center', justifyContent: 'center', backgroundColor: color.card },
  roleOn: { backgroundColor: color.primary, borderColor: color.primary },
});
