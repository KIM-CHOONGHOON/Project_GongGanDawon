// Service_W_Dawon_MBR_NTC_LST_050000 — 알림함 (WEB 일반 사용자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_MBR_NTC_LST_050000 (알림함).md §3
// 본인 알림만 다룹니다. REF_ID 에는 회원번호·세션 번호가 들어 있을 수 있어 일정 알림의 일정 번호만 내려 줍니다(taskId, 2027-01-01 D-63).
import { query, withTransaction } from '../../../../../common/db.js';
import { CODE } from '../../../../../common/response.js';
import { msgError } from '../../../../../common/message.js';
import { codeNamer, codesOf } from '../../../../../common/code.js';
import { emitToUser } from '../../../../../socket/socketServer.js';
import * as Q from '../../../../../queries/web/user/dawon/mbr/Query_W_Dawon_MBR_NTC_LST_050000.js';

async function unreadOf(userId) {
  const [row] = await query(Q.Query_W_Dawon_MBR_NTC_LST_050000_000003, [userId]);
  return Number(row.unreadCnt);
}

/** 읽은 뒤 같은 회원의 다른 탭·기기 배지도 맞춤 */
async function afterRead(userId) {
  const unreadCnt = await unreadOf(userId);
  emitToUser(userId, 'notice:read', { unreadCnt });
  return { unreadCnt };
}

/** 3.1 알림 목록 */
export async function getList({ auth, unreadOnlyYn, noticeTypeCd, page, size }) {
  const params = [auth.userId, unreadOnlyYn, noticeTypeCd, noticeTypeCd];
  const [rows, [cnt], unreadCnt, types, typeNm] = await Promise.all([
    query(Q.Query_W_Dawon_MBR_NTC_LST_050000_000001, [...params, String(size), String((page - 1) * size)]),
    query(Q.Query_W_Dawon_MBR_NTC_LST_050000_000002, params),
    unreadOf(auth.userId),
    codesOf('NOTICE_TYPE'),
    codeNamer('NOTICE_TYPE'),
  ]);
  return {
    page, size, totalCnt: Number(cnt.totalCnt), unreadCnt,
    types: types.filter((t) => t.dtlCd !== 'DLV'), // 배송은 분리된 기능이라 조건에서 뺌(D-53), 예전 알림은 그대로 보임
    list: rows.map(({ refId, ...r }) => ({ ...r, taskId: r.linkPgmId === 'W_Dawon_TSK_STS_REG_010200' ? refId : null, noticeTypeNm: typeNm(r.noticeTypeCd) })),
  };
}

/** 3.2 안 읽은 수 */
export async function getCount({ auth }) {
  return { unreadCnt: await unreadOf(auth.userId) };
}

/** 3.3 한 건 읽음 (이미 읽은 알림도 성공) */
export async function read({ auth, noticeId }) {
  await withTransaction(async (tx) => {
    const [mine] = await tx.query(Q.Query_W_Dawon_MBR_NTC_LST_050000_000006, [noticeId, auth.userId]);
    if (!mine) throw await msgError(CODE.NOT_FOUND, 'MBR_E_0001');
    await tx.query(Q.Query_W_Dawon_MBR_NTC_LST_050000_000004, [auth.userId, noticeId, auth.userId]);
  });
  return afterRead(auth.userId);
}

/** 3.4 모두 읽음 */
export async function readAll({ auth }) {
  await withTransaction((tx) => tx.query(Q.Query_W_Dawon_MBR_NTC_LST_050000_000005, [auth.userId, auth.userId]));
  return afterRead(auth.userId);
}
