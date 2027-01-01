// Service_W_Dawon_TSK_TEM_REG_530000 — 전체 팀 관리 (WEB 관리자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_TSK_TEM_REG_530000 (전체 팀 관리).md §3 · 2027-01-01 작성 (D-67)
// 관리자는 팀을 만들거나 팀원을 바꾸지 않고 정리만 합니다.
import { query, withTransactionRetry } from '../../../../../common/db.js';
import { nextId } from '../../../../../common/idGenerator.js';
import { CODE } from '../../../../../common/response.js';
import { msg, msgError } from '../../../../../common/message.js';
import { codeNamer } from '../../../../../common/code.js';
import { assertStaff, limitOf } from '../../../../../common/adminInput.js';
import { emitNotices, emitToRoom, emitToUser } from '../../../../../socket/socketServer.js';
import * as Q from '../../../../../queries/web/admin/dawon/tsk/Query_W_Dawon_TSK_TEM_REG_530000.js';

/** 3.1 팀 목록 */
export async function getList({ auth, keyword, ...paging }) {
  await assertStaff(auth);
  const like = keyword ? `%${keyword}%` : null;
  const [rows, [cnt]] = await Promise.all([query(Q.Query_W_Dawon_TSK_TEM_REG_530000_000001, [like, like, like, ...limitOf(paging)]), query(Q.Query_W_Dawon_TSK_TEM_REG_530000_000002, [like, like, like])]);
  return { ...paging, totalCnt: Number(cnt.totalCnt), list: rows.map((t) => ({ ...t, mbrCnt: Number(t.mbrCnt), taskCnt: Number(t.taskCnt) })) };
}

/** 3.2 팀원 */
export async function getMembers({ auth, teamId }) {
  await assertStaff(auth);
  const [rows, roleNm] = await Promise.all([query(Q.Query_W_Dawon_TSK_TEM_REG_530000_000003, [teamId]), codeNamer('TEAM_ROLE')]);
  return { list: rows.map((m) => ({ ...m, teamRoleNm: roleNm(m.teamRoleCd) })) };
}

/** 3.3 팀 정리 — 그 팀의 일정은 대화방 전체 일정으로 남음 */
export async function remove({ auth, teamId, reasonCn }) {
  await assertStaff(auth);
  const r = await withTransactionRetry(async (tx) => {
    const [team] = await tx.query(Q.Query_W_Dawon_TSK_TEM_REG_530000_000004, [teamId]);
    if (!team) throw await msgError(CODE.NOT_FOUND, 'TSK_E_0008');
    await tx.query(Q.Query_W_Dawon_TSK_TEM_REG_530000_000005, [auth.userId, teamId]);
    await tx.query(Q.Query_W_Dawon_TSK_TEM_REG_530000_000006, [auth.userId, teamId]);
    const msgId = await nextId(tx, 'TB_CHAT_MSG');
    const msgCn = await msg('TSK_I_0016', team.teamNm);
    await tx.query(Q.Query_W_Dawon_TSK_TEM_REG_530000_000007, [msgId, team.roomId, auth.userId, msgCn, auth.userId, auth.userId]);
    await tx.query(Q.Query_W_Dawon_TSK_TEM_REG_530000_000008, [msgId, auth.userId, team.roomId]);
    const [room] = await tx.query(Q.Query_W_Dawon_TSK_TEM_REG_530000_000009, [team.roomId]);
    const notices = [];
    if (room?.ownerUserId) {
      const noticeId = await nextId(tx, 'TB_NOTICE_MSG');
      const noticeTitle = await msg('TSK_I_0017');
      await tx.query(Q.Query_W_Dawon_TSK_TEM_REG_530000_000010, [noticeId, room.ownerUserId, noticeTitle, (await msg('TSK_I_0018', room.roomNm, team.teamNm, reasonCn)).slice(0, 1000), auth.userId, auth.userId]);
      notices.push({ userId: room.ownerUserId, noticeId, noticeTitle });
    }
    return { roomId: team.roomId, msgId, msgCn, notices };
  });
  const { roomId, msgId, msgCn } = r;
  const regDt = new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 19).replace('T', ' ');
  emitToRoom(roomId, 'message:new', { msgId, roomId, sendUserId: auth.userId, sendDispNm: '', msgTypeCd: 'SYSTEM', msgCn, regDt });
  for (const u of await query(Q.Query_W_Dawon_TSK_TEM_REG_530000_000011, [roomId])) {
    emitToUser(u.userId, 'room:updated', { roomId, lastMsgCn: msgCn, lastMsgDt: regDt, unreadCnt: Number(u.unreadCnt) });
    emitToUser(u.userId, 'team:updated', { roomId, teamId, action: 'DELETE' });
  }
  emitNotices(r.notices);
  return { teamId };
}
