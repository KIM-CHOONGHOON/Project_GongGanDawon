// Service_W_Dawon_TSK_STS_REG_010200 — 완료·지연·미완료 사유 및 증빙 등록 (WEB 일반 사용자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_TSK_STS_REG_010200 (완료·지연·미완료 사유 및 증빙 등록).md §3 · 2027-01-01 작성 (D-63)
// 자기 Query 파일만 호출합니다. 파일은 common/storage.js 로만 저장하고, 저장이 되돌려지면 방금 쓴 파일을 지웁니다.
import { query, withTransactionRetry } from '../../../../../common/db.js';
import { CODE } from '../../../../../common/response.js';
import { badInput, msg, msgError } from '../../../../../common/message.js';
import { codeNamer, codesOf } from '../../../../../common/code.js';
import { nextId } from '../../../../../common/idGenerator.js';
import { makeThumb, prepareUpload, removeUpload, resolveUpload, saveUpload } from '../../../../../common/storage.js';
import { calcTaskSts } from '../../../../../common/tsk/taskRule.js';
import { emitNotices, emitToRoom, emitToUser } from '../../../../../socket/socketServer.js';
import * as Q from '../../../../../queries/web/user/dawon/tsk/Query_W_Dawon_TSK_STS_REG_010200.js';

const PGM_ID = 'W_Dawon_TSK_STS_REG_010200';
const FOLDER = ['Task', 'Evidence'];
const nowKst = () => new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 19).replace('T', ' ');

/** 업무 조회 — 없으면 4040, 대화방에 없으면 4030 */
async function loadTask(run, auth, taskId) {
  const [task] = await run(Q.Query_W_Dawon_TSK_STS_REG_010200_000001, [auth.userId, taskId]);
  if (!task) throw await msgError(CODE.NOT_FOUND, 'TSK_E_0002');
  if (task.leaveYn !== 'N') throw await msgError(CODE.FORBIDDEN, 'TSK_E_0001');
  return task;
}

/** 쓸 수 없는 이유의 메시지 코드 (쓸 수 있으면 null) — 종료된 방, 친구가 아닌 1:1 방 */
async function lockCd(run, auth, task) {
  if (task.closedYn === 'Y') return 'TSK_E_0003';
  if (task.roomTypeCd !== 'DIRECT') return null;
  const [f] = await run(Q.Query_W_Dawon_TSK_STS_REG_010200_000012, [auth.userId, auth.userId, task.roomId, auth.userId]);
  return Number(f.okCnt) === 2 ? null : 'TSK_E_0004';
}

/** 상태를 바꿀 수 있는지 — 파일을 받기 전에 먼저 확인 */
export async function assertMember({ auth, taskId }) {
  const task = await loadTask(query, auth, taskId);
  const lock = await lockCd(query, auth, task);
  if (lock) throw await msgError(CODE.FORBIDDEN, lock);
  const members = await query(Q.Query_W_Dawon_TSK_STS_REG_010200_000010, [taskId]);
  if (!members.some((m) => m.userId === auth.userId)) throw await msgError(CODE.FORBIDDEN, 'TSK_E_0010');
}

/** 3.1 업무 정보·참석자·이력 */
export async function getTask({ auth, taskId }) {
  const task = await loadTask(query, auth, taskId);
  const [members, rows, lock, reasons, typeNm, stsNm, reasonNm, confirmNm, roleNm] = await Promise.all([
    query(Q.Query_W_Dawon_TSK_STS_REG_010200_000010, [taskId]),
    query(Q.Query_W_Dawon_TSK_STS_REG_010200_000007, [taskId]),
    lockCd(query, auth, task),
    codesOf('STS_REASON'),
    codeNamer('TASK_TYPE'),
    codeNamer('TASK_STS'),
    codeNamer('STS_REASON'),
    codeNamer('CONFIRM_STS'),
    codeNamer('TASK_MBR_ROLE'),
  ]);
  const logs = [];
  for (const r of rows) {
    let log = logs.at(-1);
    if (log?.stsLogId !== r.stsLogId) {
      log = {
        stsLogId: r.stsLogId, beforeStsCd: r.beforeStsCd, beforeStsNm: stsNm(r.beforeStsCd), afterStsCd: r.afterStsCd, afterStsNm: stsNm(r.afterStsCd),
        reasonNm: r.reasonCd ? reasonNm(r.reasonCd) : null, reasonCn: r.reasonCn, changedDueDt: r.changedDueDt, regDispNm: r.regDispNm, regDt: r.regDt, files: [],
      };
      logs.push(log);
    }
    if (r.fileId) log.files.push({ fileId: r.fileId, fileTypeCd: r.fileTypeCd, orgFileNm: r.orgFileNm, fileSize: Number(r.fileSize), fileStsCd: r.fileStsCd, leftDays: Number(r.leftDays) });
  }
  const mine = members.find((m) => m.userId === auth.userId);
  const regLeft = !members.some((m) => m.userId === task.regUserId && m.leftYn === 'N');
  return {
    task: {
      taskId, roomId: task.roomId, taskTypeCd: task.taskTypeCd, taskTypeNm: typeNm(task.taskTypeCd), taskTitle: task.taskTitle, taskCn: task.taskCn, placeNm: task.placeNm,
      startDt: task.startDt, dueDt: task.dueDt, changedDueDt: task.changedDueDt, allDayYn: task.allDayYn, teamNm: task.teamNm, taskStsCd: task.taskStsCd, taskStsNm: stsNm(task.taskStsCd),
    },
    members: members.map((m) => ({
      userId: m.userId, dispNm: m.dispNm, taskMbrRoleNm: roleNm(m.taskMbrRoleCd), taskMbrRoleCd: m.taskMbrRoleCd, confirmStsCd: m.confirmStsCd, confirmStsNm: confirmNm(m.confirmStsCd),
      taskStsCd: m.taskStsCd, taskStsNm: stsNm(m.taskStsCd), leftYn: m.leftYn, meYn: m.userId === auth.userId ? 'Y' : 'N',
    })),
    myRow: mine && !lock ? { confirmStsCd: mine.confirmStsCd, taskStsCd: mine.taskStsCd } : null,
    lockText: lock ? await msg(lock) : null,
    canEditYn: !lock && (task.regUserId === auth.userId || (regLeft && task.roomRoleCd === 'OWNER')) ? 'Y' : 'N',
    reasons,
    logs,
  };
}

async function emitChanged(task, action, patch, lastMsg = null) {
  const [users, [summary]] = await Promise.all([
    query(Q.Query_W_Dawon_TSK_STS_REG_010200_000013, [task.roomId]),
    query(Q.Query_W_Dawon_TSK_STS_REG_010200_000014, [task.roomId]),
  ]);
  const payload = {
    roomId: task.roomId,
    action,
    task: { taskId: task.taskId, taskTypeCd: task.taskTypeCd, taskTitle: task.taskTitle, startDt: task.startDt, dueDt: task.dueDt, allDayYn: task.allDayYn, taskStsCd: task.taskStsCd, cancelYn: 'N', ...patch },
    summary: Object.fromEntries(Object.entries(summary).map(([k, v]) => [k, Number(v)])),
  };
  for (const u of users) {
    if (lastMsg) emitToUser(u.userId, 'room:updated', { roomId: task.roomId, lastMsgCn: lastMsg.msgCn, lastMsgDt: lastMsg.regDt, unreadCnt: Number(u.unreadCnt) });
    emitToUser(u.userId, 'task:changed', payload);
  }
}

/** 잠금 순서: 업무 → 내 행. 내 행이 없으면 4030 */
async function lockMine(tx, auth, taskId) {
  const [locked] = await tx.query(Q.Query_W_Dawon_TSK_STS_REG_010200_000016, [taskId]);
  if (!locked) throw await msgError(CODE.NOT_FOUND, 'TSK_E_0002');
  const task = await loadTask(tx.query, auth, taskId);
  const lock = await lockCd(tx.query, auth, task);
  if (lock) throw await msgError(CODE.FORBIDDEN, lock);
  const [mine] = await tx.query(Q.Query_W_Dawon_TSK_STS_REG_010200_000008, [taskId, auth.userId]);
  if (!mine) throw await msgError(CODE.FORBIDDEN, 'TSK_E_0010');
  return { task, mine };
}

/** 올린 파일 확인·저장 → [{ ...file, saveKey }]. 하나라도 안 되면 모두 지우고 오류 */
async function storeFiles(files) {
  const ready = [];
  for (const f of files) {
    const p = await prepareUpload(f);
    if (!p.ok) throw p.reason === 'HEIC' ? await badInput('COM_E_0011') : await badInput('COM_E_0010', p.orgFileNm);
    ready.push(p);
  }
  const saved = [];
  const yyyymm = nowKst().slice(0, 7).replace('-', '');
  try {
    for (const p of ready) {
      const saveKey = await saveUpload(FOLDER, yyyymm, p);
      if (!saveKey) throw await msgError(CODE.SERVER_ERROR, 'COM_E_0012');
      saved.push({ orgFileNm: p.orgFileNm, ext: p.ext, mimeType: p.mimeType, fileTypeCd: p.fileTypeCd, size: p.buffer.length, saveKey });
    }
  } catch (err) {
    await discard(saved);
    throw err;
  }
  return saved;
}
const discard = (saved) => Promise.all(saved.map((s) => removeUpload(s.saveKey).catch(() => {})));

/** 3.2 상태·사유·증빙 등록 (내 상태를 바꾸고 전체 상태를 다시 계산). PENDING = 다시 진행 */
export async function saveStatus({ auth, taskId, afterStsCd, reasonCd, reasonCn, changedDueDt, files }) {
  const saved = await storeFiles(files);
  let r;
  try {
    r = await withTransactionRetry(async (tx) => {
      const { task, mine } = await lockMine(tx, auth, taskId);
      if (afterStsCd === 'PENDING' && mine.taskStsCd === 'PENDING') throw await badInput('TSK_E_0014');
      if (afterStsCd === 'DELAYED' && changedDueDt <= task.dueDt) throw await badInput('TSK_E_0013');
      const stsLogId = await nextId(tx, 'TB_TASK_STATUS_LOG');
      await tx.query(Q.Query_W_Dawon_TSK_STS_REG_010200_000002, [stsLogId, taskId, mine.taskStsCd, afterStsCd, reasonCd, reasonCn, changedDueDt, auth.userId, auth.userId]);
      for (const f of saved) {
        await tx.query(Q.Query_W_Dawon_TSK_STS_REG_010200_000004, [
          await nextId(tx, 'TB_COMM_FILE'), taskId, task.roomId, stsLogId, f.fileTypeCd, f.orgFileNm, f.ext, f.saveKey, f.mimeType, f.size, auth.userId, auth.userId,
        ]);
      }
      // 상태를 알린 사람은 참석하는 것으로 봅니다
      await tx.query(Q.Query_W_Dawon_TSK_STS_REG_010200_000009, ['ACCEPT', 'ACCEPT', 'ACCEPT', afterStsCd, afterStsCd, reasonCd, reasonCn, auth.userId, taskId, auth.userId]);
      const members = await tx.query(Q.Query_W_Dawon_TSK_STS_REG_010200_000010, [taskId]);
      const taskStsCd = calcTaskSts(members) ?? task.taskStsCd;
      await tx.query(Q.Query_W_Dawon_TSK_STS_REG_010200_000003, [taskStsCd, taskStsCd, changedDueDt, taskStsCd, auth.userId, taskId]);

      const sendDispNm = members.find((m) => m.userId === auth.userId).dispNm;
      const stsNm = await codeNamer('TASK_STS');
      const msgCn = await msg('TSK_I_0009', sendDispNm, task.taskTitle, stsNm(afterStsCd));
      const msgId = await nextId(tx, 'TB_CHAT_MSG');
      await tx.query(Q.Query_W_Dawon_TSK_STS_REG_010200_000005, [msgId, task.roomId, auth.userId, msgCn, auth.userId, auth.userId]);
      await tx.query(Q.Query_W_Dawon_TSK_STS_REG_010200_000006, [msgId, auth.userId, task.roomId]);
      return { task, taskStsCd, stsLogId, message: { msgId, roomId: task.roomId, sendUserId: auth.userId, sendDispNm, msgTypeCd: 'SYSTEM', msgCn } };
    });
  } catch (err) {
    await discard(saved);
    throw err;
  }
  const message = { ...r.message, regDt: nowKst() };
  emitToRoom(r.task.roomId, 'message:new', message);
  await emitChanged(r.task, 'STATUS', { taskStsCd: r.taskStsCd }, message);
  return { stsLogId: r.stsLogId, taskStsCd: r.taskStsCd };
}

/** 3.3 내 참석 확인 — 어렵다고 하면 등록자에게 알림 */
export async function confirm({ auth, taskId, confirmStsCd }) {
  const r = await withTransactionRetry(async (tx) => {
    const { task, mine } = await lockMine(tx, auth, taskId);
    if (mine.confirmStsCd === confirmStsCd) return { task, notices: [] };
    await tx.query(Q.Query_W_Dawon_TSK_STS_REG_010200_000017, [confirmStsCd, auth.userId, taskId, auth.userId]);
    const notices = [];
    const members = await tx.query(Q.Query_W_Dawon_TSK_STS_REG_010200_000010, [taskId]);
    if (confirmStsCd === 'DECLINE' && task.regUserId !== auth.userId) {
      const noticeId = await nextId(tx, 'TB_NOTICE_MSG');
      const noticeTitle = await msg('TSK_I_0005');
      const noticeCn = await msg('TSK_I_0006', members.find((m) => m.userId === auth.userId).dispNm, task.taskTitle);
      await tx.query(Q.Query_W_Dawon_TSK_STS_REG_010200_000015, [noticeId, task.regUserId, noticeTitle, noticeCn, PGM_ID, taskId, auth.userId, auth.userId]);
      notices.push({ userId: task.regUserId, noticeId, noticeTitle });
    }
    return { task, notices };
  });
  await emitChanged(r.task, 'CONFIRM', {});
  emitNotices(r.notices);
  return { confirmStsCd };
}

/** 3.4 증빙 파일 — { absPath } 또는 { buffer }(미리보기) */
export async function getFile({ auth, fileId, thumb }) {
  const [f] = await query(Q.Query_W_Dawon_TSK_STS_REG_010200_000011, [auth.userId, fileId]);
  if (!f || f.fileStsCd === 'DELETED') throw await msgError(CODE.NOT_FOUND, 'COM_E_0014');
  if (f.fileStsCd !== 'ACTIVE') throw await msgError(CODE.NOT_FOUND, 'COM_E_0013');
  const absPath = await resolveUpload(f.saveKey);
  if (!absPath) throw await msgError(CODE.NOT_FOUND, 'COM_E_0014');
  const image = f.fileTypeCd === 'IMAGE';
  const fileNm = image ? `${f.orgFileNm.replace(/\.[^.]*$/, '')}.jpg` : f.orgFileNm;
  return { mimeType: f.mimeType, fileNm, absPath, buffer: thumb && image ? await makeThumb(absPath) : null };
}
