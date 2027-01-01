// A_Dawon_TSK_STS_REG_010200 — 완료·지연·미완료 사유 및 증빙 등록 (안드로이드, 일정 상세)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_TSK_STS_REG_010200 (완료·지연·미완료 사유 및 증빙 등록).md
// 웹의 2단 창을 둘로 나눕니다: 상세(내 참석·사람들·이력) → 내 상태 알리기(상태·사유·사진). 알리기에서 뒤로 가면 상세로 돌아옵니다.
import { useState } from 'react';
import { ActivityIndicator, Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { usePreventRemove } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '../../components/AppText';
import { AuthImage } from '../../components/AuthImage';
import { Button } from '../../components/Button';
import { DateField } from '../../components/DateField';
import { Empty } from '../../components/Empty';
import { Field } from '../../components/Field';
import { IconButton } from '../../components/IconButton';
import { IconCamera, IconFile, IconPencil, IconPhoto, IconX } from '../../components/icons';
import { Badge, PersonRow } from '../../components/List';
import { Card, CheckRow, ErrorBox } from '../../components/Parts';
import { Screen } from '../../components/Screen';
import { Sheet } from '../../components/Sheet';
import { StsChip, stsName, type StsCd } from '../../components/TaskParts';
import { useToast } from '../../components/Toast';
import { errorText } from '../../api/http';
import { fetchTask, fileSource, saveConfirm, saveStatus, type TaskDetail, type TaskFile } from '../../api/A_Dawon_TSK_STS_REG_010200.api';
import { attachError, MAX_FILES, openDocument, pickDocs, pickPhotos, sizeText, takePhoto, toForm, type Attach } from '../../lib/attach';
import { clock, dayOf, period } from '../../lib/people';
import { useLoad } from '../../lib/useLoad';
import { useTaskEvents } from '../../lib/useTaskEvents';
import type { ScreenProps } from '../../navigation/types';
import { color, size, space } from '../../styles/tokens';

type P = ScreenProps<'A_Dawon_TSK_STS_REG_010200'>;
const when = (v: string) => `${dayOf(v)} ${clock(v)}`;
const CONFIRM_TONE: Record<string, 'success' | 'alert' | 'text60'> = { ACCEPT: 'success', DECLINE: 'alert' };

export default function A_Dawon_TSK_STS_REG_010200(p: P) {
  return <Detail key={p.route.params.taskId} {...p} />;
}
function Detail({ navigation, route }: P) {
  const { taskId } = route.params;
  const toast = useToast();
  const { data, error, reload } = useLoad(() => fetchTask(taskId), [taskId]);
  useTaskEvents(() => { void reload(); }, data?.task.roomId);
  const [report, setReport] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [viewer, setViewer] = useState<TaskFile | null>(null);
  if (report && data?.myRow) return <Report taskId={taskId} data={data} onBack={() => setReport(false)} onDone={() => { setReport(false); void reload(); }} />;

  const t = data?.task;
  const my = data?.myRow;
  const confirm = async (cd: 'ACCEPT' | 'DECLINE') => {
    setBusy(cd);
    try { await saveConfirm(taskId, cd); await reload(); toast.show(cd === 'ACCEPT' ? '참석한다고 알렸습니다' : '참석이 어렵다고 알렸습니다'); } catch (e) { toast.show(errorText(e)); } finally { setBusy(null); }
  };
  const openFile = async (f: TaskFile) => {
    if (f.fileTypeCd === 'IMAGE') { setViewer(f); return; }
    setBusy(f.fileId);
    try { await openDocument(fileSource(f.fileId), f.orgFileNm); } catch { toast.show('파일을 열지 못했습니다. 잠시 후 다시 시도해 주세요'); } finally { setBusy(null); }
  };
  return (
    <Screen
      title={t?.taskTypeNm ?? '일정'} onBack={() => navigation.goBack()} footer={my ? <Button label="내 상태 알리기" onPress={() => setReport(true)} /> : undefined}
      right={data?.canEditYn === 'Y' ? <IconButton label="수정하거나 취소하기" onPress={() => navigation.navigate('A_Dawon_TSK_SHR_REG_010000', { taskId })}><IconPencil size={22} color={color.text} /></IconButton> : null}
    >
      {!data && (error ? <Empty symbol="noWay" title={error} action={{ label: '다시 불러오기', onPress: reload }} /> : <ActivityIndicator color={color.primary} />)}
      {t && data && (
        <>
          <View style={{ gap: space[1] }}>
            <View style={{ alignItems: 'flex-start' }}><StsChip sts={t.taskStsCd} /></View>
            <AppText kind="title">{t.taskTitle}</AppText>
            <AppText>{period(t.startDt, t.dueDt, t.allDayYn)}</AppText>
            {t.changedDueDt && <AppText tone="primary">{when(t.changedDueDt)}로 미룸</AppText>}
            {(t.placeNm || t.teamNm) && <AppText kind="sub" tone="text60">{[t.placeNm && `장소 ${t.placeNm}`, t.teamNm && `${t.teamNm} 팀`].filter(Boolean).join(' · ')}</AppText>}
          </View>
          {t.taskCn && <Card><AppText style={{ padding: space[4] }} selectable>{t.taskCn}</AppText></Card>}
          {data.lockText && <AppText kind="sub" tone="text60">{data.lockText}</AppText>}
          {my && (
            <Card title={my.confirmStsCd === 'WAIT' ? '참석할 수 있나요?' : '내 참석'}>
              <View style={s.two}>
                <Button small kind={my.confirmStsCd === 'DECLINE' ? 'danger' : 'secondary'} label="어려워요" style={s.half} busy={busy === 'DECLINE'} onPress={() => { if (my.confirmStsCd !== 'DECLINE') void confirm('DECLINE'); }} />
                <Button small kind={my.confirmStsCd === 'DECLINE' ? 'secondary' : 'primary'} label={my.confirmStsCd === 'ACCEPT' ? '참석해요 ✓' : '참석할게요'} style={s.half} busy={busy === 'ACCEPT'} onPress={() => { if (my.confirmStsCd !== 'ACCEPT') void confirm('ACCEPT'); }} />
              </View>
            </Card>
          )}
          <Card title={`함께하는 사람 ${data.members.length}`}>
            {data.members.map((m) => (
              <PersonRow
                key={m.userId} name={m.dispNm} off={m.leftYn === 'Y'} sub={m.leftYn === 'Y' ? '대화방을 나간 사람' : m.taskMbrRoleNm}
                marks={m.meYn === 'Y' ? <Badge text="나" tone="mute" /> : null}
                right={<View style={{ alignItems: 'flex-end', gap: 2 }}><StsChip sts={m.taskStsCd} />{m.leftYn === 'N' && <AppText kind="micro" tone={CONFIRM_TONE[m.confirmStsCd] ?? 'text60'}>{m.confirmStsNm}</AppText>}</View>}
              />
            ))}
          </Card>
          {data.logs.length > 0 && (
            <Card title="지난 일">
              {data.logs.map((l, i) => (
                <View key={l.stsLogId} style={[s.log, i > 0 && s.over]}>
                  <View style={s.logTop}><AppText kind="strong" style={{ flexShrink: 1 }}>{l.regDispNm}</AppText><StsChip sts={l.afterStsCd} /></View>
                  {(l.reasonNm || l.reasonCn) && <AppText>{[l.reasonNm, l.reasonCn].filter(Boolean).join(' · ')}</AppText>}
                  {l.changedDueDt && <AppText kind="sub" tone="primary">{when(l.changedDueDt)}로 미룸</AppText>}
                  {l.files.length > 0 && <View style={s.files}>{l.files.map((f) => <FileItem key={f.fileId} f={f} busy={busy === f.fileId} onPress={() => openFile(f)} />)}</View>}
                  <AppText kind="micro" tone="text60">{when(l.regDt)}</AppText>
                </View>
              ))}
            </Card>
          )}
        </>
      )}
      {viewer && <Viewer file={viewer} onClose={() => setViewer(null)} />}
    </Screen>
  );
}

function FileItem({ f, busy, onPress }: { f: TaskFile; busy: boolean; onPress: () => void }) {
  if (f.fileStsCd !== 'ACTIVE') return <View style={s.doc}><IconFile size={22} color={color.text40} /><View style={{ flex: 1 }}><AppText kind="sub" tone="text60" numberOfLines={1}>{f.orgFileNm}</AppText><AppText kind="micro" tone="text60">{f.fileStsCd === 'DELETED' ? '삭제된 파일입니다' : '보관 기간(15일)이 지났습니다'}</AppText></View></View>;
  const left = f.leftDays <= 2 ? `${Math.max(1, f.leftDays)}일 후 만료` : null;
  if (f.fileTypeCd === 'IMAGE') {
    return <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={`${f.orgFileNm} 크게 보기${left ? `, ${left}` : ''}`}><AuthImage source={() => fileSource(f.fileId, true)} label={f.orgFileNm} style={s.thumb} />{left && <AppText kind="micro" tone="primary" center>{left}</AppText>}</Pressable>;
  }
  return (
    <Pressable onPress={onPress} disabled={busy} accessibilityRole="button" accessibilityLabel={`${f.orgFileNm} 열기`} android_ripple={{ color: color.text10 }} style={s.doc}>
      {busy ? <ActivityIndicator color={color.primary} /> : <IconFile size={22} color={color.text} />}
      <View style={{ flex: 1 }}><AppText kind="sub" numberOfLines={1}>{f.orgFileNm}</AppText><AppText kind="micro" tone="text60">{[sizeText(f.fileSize), left].filter(Boolean).join(' · ')}</AppText></View>
    </Pressable>
  );
}
function Viewer({ file, onClose }: { file: TaskFile; onClose: () => void }) {
  const inset = useSafeAreaInsets();
  return (
    <Modal visible animationType="fade" onRequestClose={onClose} statusBarTranslucent navigationBarTranslucent>
      <View style={{ flex: 1, backgroundColor: color.text, paddingTop: inset.top, paddingBottom: inset.bottom }}>
        <StatusBar style="light" />
        <View style={s.viewTop}><AppText tone="card" numberOfLines={1} style={{ flex: 1 }}>{file.orgFileNm}</AppText><IconButton label="닫기" onPress={onClose}><IconX size={24} color={color.card} /></IconButton></View>
        <ScrollView maximumZoomScale={4} contentContainerStyle={{ flexGrow: 1 }}><AuthImage source={() => fileSource(file.fileId)} label={file.orgFileNm} fit="contain" style={{ flex: 1, backgroundColor: color.text }} /></ScrollView>
      </View>
    </Modal>
  );
}

/** 내 상태 알리기 — 고른 상태에 필요한 칸만 보임 */
function Report({ taskId, data, onBack, onDone }: { taskId: string; data: TaskDetail; onBack: () => void; onDone: () => void }) {
  const toast = useToast();
  const { task: t, myRow: my, reasons } = data;
  const [sts, setSts] = useState<StsCd | null>(null);
  const [reasonCd, setReasonCd] = useState('');
  const [reasonCn, setReasonCn] = useState('');
  const [due, setDue] = useState('');
  const [files, setFiles] = useState<Attach[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [adding, setAdding] = useState(false);
  const [asking, setAsking] = useState(false);
  const dirty = files.length > 0 || Boolean(reasonCn.trim());
  const back = () => { if (busy) return; if (dirty) setAsking(true); else onBack(); };
  usePreventRemove(true, back);
  const needReason = sts === 'DELAYED' || sts === 'INCOMPLETE';
  const late = sts === 'DELAYED' && due !== '' && `${due}:00` <= t.dueDt;
  const ready = sts && (!needReason || reasonCd) && (sts !== 'DELAYED' || (due && !late)) && (sts !== 'INCOMPLETE' || reasonCn.trim());
  const choices: [StsCd, string, string][] = [['DONE', '완료', '할 일을 마쳤어요'], ['DELAYED', '지연', '조금 더 걸려요'], ['INCOMPLETE', '미완료', '하지 못했어요']];
  if (my?.taskStsCd !== 'PENDING') choices.push(['PENDING', '다시 진행', `${stsName(my?.taskStsCd ?? 'DONE')} 표시를 되돌려요`]);

  const add = async (job: () => Promise<Attach[] | null>) => {
    setAdding(false); setError(null);
    try {
      const more = await job();
      if (more === null) { setError('카메라를 쓸 수 없습니다. 휴대전화 설정에서 공간톡의 카메라 권한을 허용해 주세요'); return; }
      const why = attachError(files, more);
      if (why) setError(why); else setFiles((l) => [...l, ...more]);
    } catch { setError('사진이나 파일을 가져오지 못했습니다'); }
  };
  const save = async () => {
    if (!sts) return;
    setBusy(true); setError(null);
    try {
      await saveStatus(taskId, await toForm({ afterStsCd: sts, reasonCd: needReason ? reasonCd : '', reasonCn: reasonCn.trim(), changedDueDt: sts === 'DELAYED' ? due : '' }, files));
      toast.show('상태를 알렸습니다');
      onDone();
    } catch (e) { setError(errorText(e)); setBusy(false); }
  };
  return (
    <Screen title="내 상태 알리기" onBack={back} footer={<Button label={busy && files.length ? '올리는 중' : '알리기'} disabled={!ready} busy={busy} onPress={save} />}>
      <AppText tone="text60" numberOfLines={2}>{t.taskTitle}</AppText>
      <View>{choices.map(([cd, nm, sub]) => <CheckRow one key={cd} label={`${nm} — ${sub}`} checked={sts === cd} onToggle={() => setSts(cd)} />)}</View>
      {needReason && <Card title="이유"><View style={{ paddingHorizontal: space[4] }}>{reasons.map((r) => <CheckRow one key={r.dtlCd} label={r.dtlNm} checked={reasonCd === r.dtlCd} onToggle={() => setReasonCd(r.dtlCd)} />)}</View></Card>}
      {sts === 'DELAYED' && <DateField label="언제까지 마칠 수 있나요?" value={due} onChange={setDue} min={t.dueDt} error={late ? `지금 마감(${when(t.dueDt)})보다 뒤여야 합니다` : null} />}
      {sts && <Field label={sts === 'INCOMPLETE' ? '자세한 이유' : '남길 말 (선택)'} value={reasonCn} onChangeText={setReasonCn} maxLength={1000} multiline />}
      {sts && (
        <View style={{ gap: space[2] }}>
          <Button kind="secondary" label={files.length ? `사진·파일 더하기 (${files.length}/${MAX_FILES})` : '사진·파일 더하기'} disabled={files.length >= MAX_FILES} onPress={() => setAdding(true)} />
          {files.map((f, i) => (
            <View key={f.uri + i} style={s.doc}>
              {f.image ? <IconPhoto size={22} color={color.text} /> : <IconFile size={22} color={color.text} />}
              <View style={{ flex: 1 }}><AppText kind="sub" numberOfLines={1}>{f.name}</AppText>{f.size > 0 && <AppText kind="micro" tone="text60">{sizeText(f.size)}</AppText>}</View>
              <IconButton label={`${f.name} 빼기`} onPress={() => setFiles((l) => l.filter((_, n) => n !== i))}><IconX size={20} color={color.text60} /></IconButton>
            </View>
          ))}
          <AppText kind="sub" tone="text60">대화방 사람들이 볼 수 있고 15일 뒤 자동으로 지워집니다.</AppText>
        </View>
      )}
      <ErrorBox text={error} />
      <Sheet open={adding} title="사진·파일 더하기" onClose={() => setAdding(false)}>
        {([['사진 찍기', IconCamera, takePhoto], ['사진 고르기', IconPhoto, () => pickPhotos(MAX_FILES - files.length)], ['파일 고르기', IconFile, pickDocs]] as const).map(([nm, Icon, job]) => (
          <Pressable key={nm} onPress={() => add(job)} accessibilityRole="button" android_ripple={{ color: color.text10 }} style={s.pick}><Icon size={24} color={color.text} /><AppText>{nm}</AppText></Pressable>
        ))}
      </Sheet>
      <Sheet open={asking} title="그만 쓸까요?" onClose={() => setAsking(false)} footer={<><Button kind="danger" label="그만 쓰기" onPress={onBack} /><Button kind="text" label="계속 쓰기" onPress={() => setAsking(false)} /></>}>
        <AppText tone="text60">입력한 내용과 고른 사진이 저장되지 않습니다.</AppText>
      </Sheet>
    </Screen>
  );
}
const s = StyleSheet.create({
  two: { flexDirection: 'row', gap: space[2], padding: space[3] },
  half: { flex: 1 },
  log: { padding: space[4], gap: space[1] },
  over: { borderTopWidth: 1, borderTopColor: color.border },
  logTop: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
  files: { flexDirection: 'row', flexWrap: 'wrap', gap: space[2], marginVertical: space[1] },
  thumb: { width: 88, height: 88, borderRadius: size.radiusButton },
  doc: { width: '100%', minHeight: size.control, flexDirection: 'row', alignItems: 'center', gap: space[3], paddingLeft: space[3], paddingRight: space[1], borderWidth: 1, borderColor: color.border, borderRadius: size.radiusButton, backgroundColor: color.card },
  pick: { minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: space[3] },
  viewTop: { flexDirection: 'row', alignItems: 'center', paddingLeft: space[4] },
});
