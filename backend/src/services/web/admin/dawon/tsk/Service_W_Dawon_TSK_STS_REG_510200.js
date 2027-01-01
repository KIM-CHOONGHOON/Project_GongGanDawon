// Service_W_Dawon_TSK_STS_REG_510200 — 업무 상태 이력·증빙 관리 (WEB 관리자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_TSK_STS_REG_510200 (업무 상태 이력·증빙 관리).md §3 · 2027-01-01 작성 (D-67)
// 관리자는 업무 상태를 대신 바꾸지 않습니다. 삭제한 파일은 만료 배치가 한 시간 안에 저장소에서 영구 삭제합니다.
import { query, withTransactionRetry } from '../../../../../common/db.js';
import { nextId } from '../../../../../common/idGenerator.js';
import { CODE } from '../../../../../common/response.js';
import { msg, msgError } from '../../../../../common/message.js';
import { codeNamer, codesOf } from '../../../../../common/code.js';
import { assertStaff, limitOf } from '../../../../../common/adminInput.js';
import { resolveUpload } from '../../../../../common/storage.js';
import { emitNotices, emitToRoom, emitToUser } from '../../../../../socket/socketServer.js';
import * as Q from '../../../../../queries/web/admin/dawon/tsk/Query_W_Dawon_TSK_STS_REG_510200.js';

const nowKst = () => new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 19).replace('T', ' ');

/** 3.1 업무 목록 */
export async function getList({ auth, taskStsCd, taskTypeCd, dueFromDt, dueToDt, roomId, assigneeKeyword, keyword, ...paging }) {
  await assertStaff(auth);
  const who = assigneeKeyword ? `%${assigneeKeyword}%` : null;
  const like = keyword ? `%${keyword}%` : null;
  const p = [taskStsCd, taskStsCd, taskTypeCd, taskTypeCd, dueFromDt, dueFromDt, dueToDt, dueToDt, roomId, roomId, who, who, like, like];
  const [rows, [cnt], taskTypes, typeNm] = await Promise.all([
    query(Q.Query_W_Dawon_TSK_STS_REG_510200_000001, [...p, ...limitOf(paging)]), query(Q.Query_W_Dawon_TSK_STS_REG_510200_000002, p), codesOf('TASK_TYPE'), codeNamer('TASK_TYPE'),
  ]);
  return { ...paging, totalCnt: Number(cnt.totalCnt), taskTypes, tasks: rows.map((t) => ({ ...t, taskTypeNm: typeNm(t.taskTypeCd), mbrCnt: Number(t.mbrCnt), fileCnt: Number(t.fileCnt) })) };
}

async function findTask(run, taskId) {
  const [task] = await run(Q.Query_W_Dawon_TSK_STS_REG_510200_000003, [taskId]);
  if (!task) throw await msgError(CODE.NOT_FOUND, 'TSK_E_0002');
  return task;
}

/** 3.2 상세 */
export async function getDetail({ auth, taskId }) {
  await assertStaff(auth);
  const task = await findTask(query, taskId);
  const [rows, members, typeNm, stsNm, reasonNm, roleNm, confirmNm] = await Promise.all([
    query(Q.Query_W_Dawon_TSK_STS_REG_510200_000004, [taskId]), query(Q.Query_W_Dawon_TSK_STS_REG_510200_000010, [taskId]),
    codeNamer('TASK_TYPE'), codeNamer('TASK_STS'), codeNamer('STS_REASON'), codeNamer('TASK_MBR_ROLE'), codeNamer('CONFIRM_STS'),
  ]);
  const logs = [];
  for (const r of rows) {
    if (logs.at(-1)?.stsLogId !== r.stsLogId) {
      logs.push({ stsLogId: r.stsLogId, beforeStsNm: stsNm(r.beforeStsCd), afterStsCd: r.afterStsCd, afterStsNm: stsNm(r.afterStsCd), reasonNm: r.reasonCd ? reasonNm(r.reasonCd) : null, reasonCn: r.reasonCn, changedDueDt: r.changedDueDt, regUserNm: r.regUserNm, regDt: r.regDt, files: [] });
    }
    if (r.fileId) logs.at(-1).files.push({ fileId: r.fileId, fileTypeCd: r.fileTypeCd, orgFileNm: r.orgFileNm, fileSize: Number(r.fileSize), fileStsCd: r.fileStsCd, expireDt: r.expireDt });
  }
  return {
    task: { ...task, taskTypeNm: typeNm(task.taskTypeCd) },
    members: members.map((m) => ({ ...m, taskMbrRoleNm: roleNm(m.taskMbrRoleCd), confirmStsNm: confirmNm(m.confirmStsCd) })),
    logs,
  };
}

/** 3.5 증빙 파일 열기 */
export async function getFile({ auth, fileId }) {
  await assertStaff(auth);
  const [f] = await query(Q.Query_W_Dawon_TSK_STS_REG_510200_000011, [fileId]);
  if (!f || f.fileStsCd === 'DELETED') throw await msgError(CODE.NOT_FOUND, 'COM_E_0014');
  if (f.fileStsCd !== 'ACTIVE') throw await msgError(CODE.NOT_FOUND, 'COM_E_0013');
  const absPath = await resolveUpload(f.saveKey);
  if (!absPath) throw await msgError(CODE.NOT_FOUND, 'COM_E_0014');
  return { absPath, mimeType: f.mimeType, fileNm: f.fileTypeCd === 'IMAGE' ? `${f.orgFileNm.replace(/\.[^.]*$/, '')}.jpg` : f.orgFileNm };
}

/** 3.3 증빙 파일 삭제 — 이미 지웠거나 만료된 파일은 건너뜀 */
export async function deleteFiles({ auth, taskId, fileIds, reasonCn, noticeInRoomYn }) {
  await assertStaff(auth);
  const r = await withTransactionRetry(async (tx) => {
    const task = await findTask(tx.query, taskId);
    const files = await tx.query(Q.Query_W_Dawon_TSK_STS_REG_510200_000005, [taskId, fileIds.join(',')]);
    if (!files.length) throw await msgError(CODE.CONFLICT, 'TSK_E_0022');
    await tx.query(Q.Query_W_Dawon_TSK_STS_REG_510200_000006, [auth.userId, files.map((f) => f.fileId).join(',')]);
    let message = null;
    if (noticeInRoomYn === 'Y' && task.closedYn === 'N') {
      const msgId = await nextId(tx, 'TB_CHAT_MSG');
      const msgCn = await msg('TSK_I_0013', task.taskTitle, files.length);
      await tx.query(Q.Query_W_Dawon_TSK_STS_REG_510200_000007, [msgId, task.roomId, auth.userId, msgCn, auth.userId, auth.userId]);
      await tx.query(Q.Query_W_Dawon_TSK_STS_REG_510200_000008, [msgId, auth.userId, task.roomId]);
      message = { msgId, roomId: task.roomId, sendUserId: auth.userId, sendDispNm: '', msgTypeCd: 'SYSTEM', msgCn };
    }
    const noticeTitle = await msg('TSK_I_0014');
    const notices = [];
    for (const userId of new Set(files.map((f) => f.regUserId))) {
      const noticeId = await nextId(tx, 'TB_NOTICE_MSG');
      const cn = await msg('TSK_I_0015', task.taskTitle, files.filter((f) => f.regUserId === userId).length, reasonCn);
      await tx.query(Q.Query_W_Dawon_TSK_STS_REG_510200_000009, [noticeId, userId, noticeTitle, cn.slice(0, 1000), taskId, auth.userId, auth.userId]);
      notices.push({ userId, noticeId, noticeTitle });
    }
    return { task, message, notices, cnt: files.length };
  });
  const { task, message } = r;
  const regDt = nowKst();
  if (message) emitToRoom(task.roomId, 'message:new', { ...message, regDt });
  const [users, [summary]] = await Promise.all([query(Q.Query_W_Dawon_TSK_STS_REG_510200_000012, [task.roomId]), query(Q.Query_W_Dawon_TSK_STS_REG_510200_000013, [task.roomId])]);
  const payload = {
    roomId: task.roomId, action: 'FILE', task: { taskId, taskTypeCd: task.taskTypeCd, taskTitle: task.taskTitle, startDt: task.startDt, dueDt: task.dueDt, allDayYn: task.allDayYn, taskStsCd: task.taskStsCd, cancelYn: 'N' },
    summary: Object.fromEntries(Object.entries(summary).map(([k, v]) => [k, Number(v)])),
  };
  for (const u of users) {
    if (message) emitToUser(u.userId, 'room:updated', { roomId: task.roomId, lastMsgCn: message.msgCn, lastMsgDt: regDt, unreadCnt: Number(u.unreadCnt) });
    emitToUser(u.userId, 'task:changed', payload);
  }
  emitNotices(r.notices);
  return { deletedCnt: r.cnt };
}
