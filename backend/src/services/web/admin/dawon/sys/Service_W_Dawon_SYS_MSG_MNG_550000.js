// Service_W_Dawon_SYS_MSG_MNG_550000 — 공통 메시지 관리 (WEB 관리자 전용, SYS)
// 거래별 MD: docs/Web/Dawon/W_Dawon_SYS_MSG_MNG_550000 (공통 메시지 관리).md §3
// 문구만 고칩니다. 메시지 코드는 서버 코드가 부르므로 바꾸거나 더할 수 없고, 값이 들어가는 자리({0}, {1})는 그대로 있어야 합니다.
import { query, withTransactionRetry } from '../../../../../common/db.js';
import { nextId } from '../../../../../common/idGenerator.js';
import { CODE } from '../../../../../common/response.js';
import { badInput, clearMessageCache, msgError } from '../../../../../common/message.js';
import { codeNamer, codesOf } from '../../../../../common/code.js';
import { emitNotices } from '../../../../../socket/socketServer.js';
import * as Q from '../../../../../queries/web/admin/dawon/sys/Query_W_Dawon_SYS_MSG_MNG_550000.js';

async function assertStaff(auth) {
  if (auth?.userTypeCd !== 'STAFF') throw await msgError(CODE.FORBIDDEN, 'COM_E_0006');
}

/** 값 자리 목록 — '{1} {0}' → ['{0}', '{1}'] */
export const slotsOf = (text) => (String(text).match(/\{\d\}/g) ?? []).sort();

/** 고친 문구가 원래 값 자리를 똑같이 가졌는지 (자리가 아닌 중괄호도 막음) */
export function sameSlots(before, after) {
  return slotsOf(before).join() === slotsOf(after).join() && !/[{}]/.test(String(after).replace(/\{\d\}/g, ''));
}

/** 3.1 메시지 목록 */
export async function getList({ auth, lrgCd, msgLvlCd, keyword, page, size }) {
  await assertStaff(auth);
  const like = keyword ? `%${keyword}%` : null;
  const params = [lrgCd, lrgCd, msgLvlCd, msgLvlCd, like, like, like];
  const [rows, [cnt], lrgs, levels, levelNm] = await Promise.all([
    query(Q.Query_W_Dawon_SYS_MSG_MNG_550000_000001, [...params, String(size), String((page - 1) * size)]),
    query(Q.Query_W_Dawon_SYS_MSG_MNG_550000_000002, params),
    query(Q.Query_W_Dawon_SYS_MSG_MNG_550000_000003),
    codesOf('MSG_LVL'),
    codeNamer('MSG_LVL'),
  ]);
  return {
    page, size, totalCnt: Number(cnt.totalCnt), lrgCds: lrgs.map((l) => l.lrgCd), levels,
    list: rows.map((r) => ({ ...r, msgLvlNm: levelNm(r.msgLvlCd) })),
  };
}

/** 3.2 문구 수정 — 커밋 뒤 서버가 바로 새 문구를 씁니다 */
export async function update({ auth, msgCd, msgCn, modDt, reasonCn }) {
  await assertStaff(auth);
  const notices = await withTransactionRetry(async (tx) => {
    const [cur] = await tx.query(Q.Query_W_Dawon_SYS_MSG_MNG_550000_000004, [msgCd]);
    if (!cur) throw await msgError(CODE.NOT_FOUND, 'SYS_E_0007');
    if (cur.modDt !== modDt) throw await msgError(CODE.CONFLICT, 'COM_E_0005');
    if (cur.msgCn === msgCn) throw await msgError(CODE.CONFLICT, 'COM_E_0007');
    if (!sameSlots(cur.msgCn, msgCn)) throw await badInput('SYS_E_0008', slotsOf(cur.msgCn).join(', ') || '없음');
    await tx.query(Q.Query_W_Dawon_SYS_MSG_MNG_550000_000005, [msgCn, auth.userId, msgCd]);
    const sent = [];
    for (const a of await tx.query(Q.Query_W_Dawon_SYS_MSG_MNG_550000_000006, [auth.userId])) {
      const noticeId = await nextId(tx, 'TB_NOTICE_MSG');
      const noticeTitle = `[공통 메시지] ${msgCd} 문구 변경`;
      const cn = `이전: ${cur.msgCn}\n이후: ${msgCn}`.slice(0, 480);
      await tx.query(Q.Query_W_Dawon_SYS_MSG_MNG_550000_000007, [noticeId, a.userId, noticeTitle, `${cn}\n사유: ${reasonCn}`.slice(0, 1000), auth.userId, auth.userId]);
      sent.push({ userId: a.userId, noticeId, noticeTitle });
    }
    return sent;
  });
  clearMessageCache();
  emitNotices(notices);
  return { msgCd };
}
