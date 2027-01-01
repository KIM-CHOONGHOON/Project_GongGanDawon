// Service_W_Dawon_MBR_FRD_REG_530100 — 친구 요청 제한 관리 (WEB 관리자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_MBR_FRD_REG_530100 (친구 요청 제한 관리).md §3 · 2027-01-01 작성 (D-68)
// 제한 중에는 친구 요청과 친구가 아닌 회원의 그룹 초대만 막히고, 기존 친구와 대화는 그대로입니다.
import { query, withTransactionRetry } from '../../../../../common/db.js';
import { nextId } from '../../../../../common/idGenerator.js';
import { CODE } from '../../../../../common/response.js';
import { msg, msgError } from '../../../../../common/message.js';
import { assertStaff, limitOf } from '../../../../../common/adminInput.js';
import { emailHash, maskEncrypted, mobileHash } from '../../../../../common/crypto.js';
import { emitNotices } from '../../../../../socket/socketServer.js';
import * as Q from '../../../../../queries/web/admin/dawon/mbr/Query_W_Dawon_MBR_FRD_REG_530100.js';

/** 3.1 회원 검색 */
export async function searchUsers({ auth, keyword, email, mobile, limitYn, ...paging }) {
  await assertStaff(auth);
  const like = keyword ? `%${keyword}%` : null;
  const eh = email ? emailHash(email) : null;
  const mh = mobile ? mobileHash(mobile) : null;
  const p = [like, like, eh, eh, mh, mh, limitYn];
  const [rows, [cnt]] = await Promise.all([query(Q.Query_W_Dawon_MBR_FRD_REG_530100_000001, [...p, ...limitOf(paging)]), query(Q.Query_W_Dawon_MBR_FRD_REG_530100_000002, p)]);
  return {
    ...paging, totalCnt: Number(cnt.totalCnt),
    list: rows.map(({ emailEnc, ...r }) => ({ ...r, emailMasked: maskEncrypted(emailEnc, 'EMAIL'), reqCnt7d: Number(r.reqCnt7d), reportCnt: Number(r.reportCnt), meYn: r.userId === auth.userId ? 'Y' : 'N' })),
  };
}

/** 3.2 제한 설정·해제 — limitDays 가 없으면 해제. 제한 중에 다시 정하면 지금부터 새로 셈 */
export async function setLimit({ auth, userId, limitDays, reasonCn }) {
  await assertStaff(auth);
  if (userId === auth.userId) throw await msgError(CODE.FORBIDDEN, 'MBR_E_0029');
  const r = await withTransactionRetry(async (tx) => {
    const [user] = await tx.query(Q.Query_W_Dawon_MBR_FRD_REG_530100_000003, [userId]);
    if (!user) throw await msgError(CODE.NOT_FOUND, 'COM_E_0015');
    if (!limitDays && user.limitYn !== 'Y') throw await msgError(CODE.CONFLICT, 'MBR_E_0030');
    const limitDt = limitDays ? new Date(Date.now() + 9 * 3600 * 1000 + limitDays * 86400 * 1000).toISOString().slice(0, 19).replace('T', ' ') : null;
    await tx.query(Q.Query_W_Dawon_MBR_FRD_REG_530100_000004, [limitDt, auth.userId, userId]);
    const noticeId = await nextId(tx, 'TB_NOTICE_MSG');
    const noticeTitle = await msg(limitDt ? 'MBR_I_0021' : 'MBR_I_0023');
    await tx.query(Q.Query_W_Dawon_MBR_FRD_REG_530100_000005, [noticeId, userId, noticeTitle, limitDt ? await msg('MBR_I_0022', limitDt.slice(0, 16), reasonCn) : await msg('MBR_I_0024', reasonCn), auth.userId, auth.userId]);
    return { limitDt, notices: [{ userId, noticeId, noticeTitle }] };
  });
  emitNotices(r.notices);
  return { friendReqLimitDt: r.limitDt };
}
