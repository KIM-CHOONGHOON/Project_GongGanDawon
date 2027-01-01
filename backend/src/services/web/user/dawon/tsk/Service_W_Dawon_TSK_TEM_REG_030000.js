// Service_W_Dawon_TSK_TEM_REG_030000 — 대화방 팀 등록 (WEB 일반 사용자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_TSK_TEM_REG_030000 (대화방 팀 등록).md §3 · 2027-01-01 작성 (D-63)
// 자기 Query 파일만 호출합니다. 팀은 방장만 바꾸고, 조회는 참여자 누구나 합니다.
import { query, withTransactionRetry } from '../../../../../common/db.js';
import { CODE } from '../../../../../common/response.js';
import { badInput, msg, msgError } from '../../../../../common/message.js';
import { nextId } from '../../../../../common/idGenerator.js';
import { emitToRoom, emitToUser } from '../../../../../socket/socketServer.js';
import * as Q from '../../../../../queries/web/user/dawon/tsk/Query_W_Dawon_TSK_TEM_REG_030000.js';

const nowKst = () => new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 19).replace('T', ' ');
const isOneToOne = (r) => r.roomTypeCd === 'DIRECT' || (r.roomTypeCd === 'STAFF' && !r.roomNm);

async function loadRoom(run, auth, roomId) {
  const [room] = await run(Q.Query_W_Dawon_TSK_TEM_REG_030000_000001, [auth.userId, roomId]);
  if (room?.leaveYn !== 'N') throw await msgError(CODE.FORBIDDEN, 'TSK_E_0001');
  return room;
}

/** 방장 확인 + 대화방 잠금 (같은 이름 팀이 동시에 생기지 않게) */
async function lockAsOwner(tx, auth, roomId) {
  await tx.query(Q.Query_W_Dawon_TSK_TEM_REG_030000_000014, [roomId]);
  const room = await loadRoom(tx.query, auth, roomId);
  if (room.closedYn === 'Y') throw await msgError(CODE.FORBIDDEN, 'TSK_E_0003');
  if (room.roomRoleCd !== 'OWNER') throw await msgError(CODE.FORBIDDEN, 'TSK_E_0015');
  if (isOneToOne(room)) throw await msgError(CODE.FORBIDDEN, 'TSK_E_0018');
  return tx.query(Q.Query_W_Dawon_TSK_TEM_REG_030000_000003, [roomId]);
}

async function assertInput(tx, roomId, teams, { teamId = null, teamNm, members }) {
  if (teams.some((t) => t.teamId !== teamId && t.teamNm === teamNm)) throw await msgError(CODE.CONFLICT, 'TSK_E_0016');
  if (members.filter((m) => m.teamRoleCd === 'LEADER').length !== 1) throw await badInput('TSK_E_0017');
  const roomMembers = await tx.query(Q.Query_W_Dawon_TSK_TEM_REG_030000_000002, [roomId]);
  if (members.some((m) => !roomMembers.some((r) => r.userId === m.userId))) throw await badInput('TSK_E_0007');
}

async function setMembers(tx, auth, teamId, members) {
  for (const m of members) await tx.query(Q.Query_W_Dawon_TSK_TEM_REG_030000_000008, [teamId, m.userId, m.teamRoleCd, auth.userId, auth.userId]);
}

async function addMsg(tx, auth, roomId, msgCn) {
  const msgId = await nextId(tx, 'TB_CHAT_MSG');
  await tx.query(Q.Query_W_Dawon_TSK_TEM_REG_030000_000011, [msgId, roomId, auth.userId, msgCn, auth.userId, auth.userId]);
  await tx.query(Q.Query_W_Dawon_TSK_TEM_REG_030000_000012, [msgId, auth.userId, roomId]);
  return { msgId, roomId, sendUserId: auth.userId, sendDispNm: '', msgTypeCd: 'SYSTEM', msgCn };
}

/** 커밋 뒤 발신 — 참여자 모두에게 team:updated, 안내 메시지가 있으면 대화방에도 */
async function emitTeam(roomId, teamId, action, message) {
  const regDt = nowKst();
  if (message) emitToRoom(roomId, 'message:new', { ...message, regDt });
  for (const u of await query(Q.Query_W_Dawon_TSK_TEM_REG_030000_000013, [roomId])) {
    if (message) emitToUser(u.userId, 'room:updated', { roomId, lastMsgCn: message.msgCn, lastMsgDt: regDt, unreadCnt: Number(u.unreadCnt) });
    emitToUser(u.userId, 'team:updated', { roomId, teamId, action });
  }
}

/** 3.1 팀 목록 */
export async function getTeams({ auth, roomId }) {
  const room = await loadRoom(query, auth, roomId);
  const canEdit = room.roomRoleCd === 'OWNER' && room.closedYn === 'N' && !isOneToOne(room);
  const [teams, members, roomMembers] = await Promise.all([
    query(Q.Query_W_Dawon_TSK_TEM_REG_030000_000003, [roomId]),
    query(Q.Query_W_Dawon_TSK_TEM_REG_030000_000004, [roomId]),
    canEdit ? query(Q.Query_W_Dawon_TSK_TEM_REG_030000_000002, [roomId]) : [],
  ]);
  return {
    canEditYn: canEdit ? 'Y' : 'N',
    teams: teams.map((t) => ({ teamId: t.teamId, teamNm: t.teamNm, teamDesc: t.teamDesc, members: members.filter((m) => m.teamId === t.teamId).map(({ userId, dispNm, teamRoleCd }) => ({ userId, dispNm, teamRoleCd })) })),
    roomMembers,
  };
}

/** 3.2 팀 등록 */
export async function createTeam({ auth, roomId, teamNm, teamDesc, members }) {
  const r = await withTransactionRetry(async (tx) => {
    const teams = await lockAsOwner(tx, auth, roomId);
    await assertInput(tx, roomId, teams, { teamNm, members });
    const teamId = await nextId(tx, 'TB_CHAT_ROOM_TEAM');
    await tx.query(Q.Query_W_Dawon_TSK_TEM_REG_030000_000005, [teamId, roomId, teamNm, teamDesc, (teams.at(-1)?.sortOrd ?? 0) + 1, auth.userId, auth.userId]);
    await setMembers(tx, auth, teamId, members);
    return { teamId, message: await addMsg(tx, auth, roomId, await msg('TSK_I_0010', teamNm)) };
  });
  await emitTeam(roomId, r.teamId, 'CREATE', r.message);
  return { teamId: r.teamId };
}

async function findTeam(teams, teamId) {
  const team = teams.find((t) => t.teamId === teamId);
  if (!team) throw await msgError(CODE.NOT_FOUND, 'TSK_E_0008');
  return team;
}

/** 3.3 팀 수정 — 이름·설명·팀원 전체를 새 값으로 */
export async function updateTeam({ auth, roomId, teamId, teamNm, teamDesc, members }) {
  await withTransactionRetry(async (tx) => {
    const teams = await lockAsOwner(tx, auth, roomId);
    await findTeam(teams, teamId);
    await assertInput(tx, roomId, teams, { teamId, teamNm, members });
    await tx.query(Q.Query_W_Dawon_TSK_TEM_REG_030000_000006, [teamNm, teamDesc, auth.userId, teamId]);
    await tx.query(Q.Query_W_Dawon_TSK_TEM_REG_030000_000009, [auth.userId, teamId]);
    await setMembers(tx, auth, teamId, members);
  });
  await emitTeam(roomId, teamId, 'UPDATE', null);
  return { teamId };
}

/** 3.4 팀 삭제 — 그 팀의 일정은 대화방 전체 일정으로 남음 */
export async function deleteTeam({ auth, roomId, teamId }) {
  const message = await withTransactionRetry(async (tx) => {
    const team = await findTeam(await lockAsOwner(tx, auth, roomId), teamId);
    await tx.query(Q.Query_W_Dawon_TSK_TEM_REG_030000_000007, [auth.userId, teamId]);
    await tx.query(Q.Query_W_Dawon_TSK_TEM_REG_030000_000010, [auth.userId, teamId]);
    return addMsg(tx, auth, roomId, await msg('TSK_I_0011', team.teamNm));
  });
  await emitTeam(roomId, teamId, 'DELETE', message);
  return { teamId };
}
