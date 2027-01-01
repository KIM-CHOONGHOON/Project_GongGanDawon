// Service_W_Dawon_CHT_ROM_REG_510100 — 그룹 공지 대화방 일괄 개설 (WEB 관리자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_CHT_ROM_REG_510100 (그룹 공지 대화방 일괄 개설).md §3 · 2027-01-01 작성 (D-67)
// 그룹마다 따로 저장합니다. 한 그룹이 실패해도 나머지는 계속 만들고 결과를 그룹별로 알려 줍니다.
import { query, withTransactionRetry } from '../../../../../common/db.js';
import { nextId } from '../../../../../common/idGenerator.js';
import { msg } from '../../../../../common/message.js';
import { codeNamer, codesOf } from '../../../../../common/code.js';
import { assertStaff, limitOf } from '../../../../../common/adminInput.js';
import { emitToUser } from '../../../../../socket/socketServer.js';
import * as Q from '../../../../../queries/web/admin/dawon/cht/Query_W_Dawon_CHT_ROM_REG_510100.js';

/** 3.1 그룹 목록 */
export async function getGroups({ auth, grpTypeCd, keyword, ...paging }) {
  await assertStaff(auth);
  const like = keyword ? `%${keyword}%` : null;
  const [rows, types, typeNm] = await Promise.all([query(Q.Query_W_Dawon_CHT_ROM_REG_510100_000001, [grpTypeCd, grpTypeCd, like, like, ...limitOf(paging)]), codesOf('GRP_TYPE'), codeNamer('GRP_TYPE')]);
  return {
    ...paging, types, totalCnt: Number(rows[0]?.totalCnt ?? 0),
    groups: rows.map(({ totalCnt, ...g }) => ({ ...g, grpTypeNm: typeNm(g.grpTypeCd), mbrCnt: Number(g.mbrCnt), existingRoomCnt: Number(g.existingRoomCnt) })),
  };
}

async function openOne({ auth, grpId, roomNmPrefix, text, includeAdminYn }) {
  const r = await withTransactionRetry(async (tx) => {
    const rows = await tx.query(Q.Query_W_Dawon_CHT_ROM_REG_510100_000002, [grpId]);
    const grpNm = rows[0]?.grpNm ?? null;
    const owner = rows.find((m) => m.grpRoleCd === 'OWNER');
    if (!owner) return { result: 'SKIPPED', grpNm, reason: '가입을 수락한 그룹장이 없습니다' };
    if (rows.length < 2) return { result: 'SKIPPED', grpNm, reason: '대화할 회원이 2명보다 적습니다' };
    const roomId = await nextId(tx, 'TB_CHAT_ROOM');
    const roomNm = [...(roomNmPrefix ? `${roomNmPrefix} ${grpNm}` : `${grpNm} 공지방`)].slice(0, 100).join('');
    await tx.query(Q.Query_W_Dawon_CHT_ROM_REG_510100_000004, [roomId, roomNm, grpId, auth.userId, auth.userId]);
    const userIds = rows.map((m) => m.userId);
    for (const id of userIds) await tx.query(Q.Query_W_Dawon_CHT_ROM_REG_510100_000005, [roomId, id, id === owner.userId ? 'OWNER' : 'MEMBER', auth.userId, auth.userId]);
    if (includeAdminYn === 'Y' && !userIds.includes(auth.userId)) {
      await tx.query(Q.Query_W_Dawon_CHT_ROM_REG_510100_000005, [roomId, auth.userId, 'MEMBER', auth.userId, auth.userId]);
      userIds.push(auth.userId);
    }
    const msgId = await nextId(tx, 'TB_CHAT_MSG');
    await tx.query(Q.Query_W_Dawon_CHT_ROM_REG_510100_000006, [msgId, roomId, auth.userId, text, auth.userId, auth.userId]);
    await tx.query(Q.Query_W_Dawon_CHT_ROM_REG_510100_000007, [msgId, auth.userId, roomId]);
    return { result: 'CREATED', grpNm, roomId, roomNm, mbrCnt: userIds.length, userIds };
  });
  const { userIds, ...out } = r;
  for (const id of userIds ?? []) emitToUser(id, 'room:created', { roomId: r.roomId, roomTypeCd: 'GROUP' });
  return { grpId, ...out };
}

/** 3.2 일괄 개설 */
export async function open({ auth, grpIds, roomNmPrefix, firstMsgCn, includeAdminYn }) {
  await assertStaff(auth);
  const text = firstMsgCn ?? await msg('CHT_I_0008');
  const results = [];
  for (const grpId of grpIds) {
    try {
      results.push(await openOne({ auth, grpId, roomNmPrefix, text, includeAdminYn }));
    } catch (e) {
      console.error('[CHT_OPEN] 대화방을 만들지 못했습니다:', e.code || e.message);
      results.push({ grpId, grpNm: null, result: 'FAILED', reason: '저장하지 못했습니다. 다시 시도해 주세요' });
    }
  }
  return { results };
}
