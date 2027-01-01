// Service_W_Dawon_AUT_LGN_DTL_520000 — 로그인 이력 조회·잠금 해제 (WEB 관리자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_AUT_LGN_DTL_520000 (로그인 이력 조회·잠금 해제).md §3 · 2027-01-01 작성 (D-66)
// 관리자는 비밀번호를 보거나 정할 수 없고 잠금만 풉니다.
import { query, withTransactionRetry } from '../../../../../common/db.js';
import { nextId } from '../../../../../common/idGenerator.js';
import { CODE } from '../../../../../common/response.js';
import { msg, msgError } from '../../../../../common/message.js';
import { codeNamer } from '../../../../../common/code.js';
import { assertStaff, limitOf } from '../../../../../common/adminInput.js';
import { emailHash, maskEncrypted, mobileHash } from '../../../../../common/crypto.js';
import { emitNotices } from '../../../../../socket/socketServer.js';
import * as Q from '../../../../../queries/web/admin/dawon/aut/Query_W_Dawon_AUT_LGN_DTL_520000.js';

/** 3.1 회원 검색 */
export async function searchUsers({ auth, keyword, email, mobile, lockYn, ...paging }) {
  await assertStaff(auth);
  const like = keyword ? `%${keyword}%` : null;
  const eh = email ? emailHash(email) : null;
  const mh = mobile ? mobileHash(mobile) : null;
  const p = [like, like, eh, eh, mh, mh, lockYn];
  const [rows, [cnt], stsNm] = await Promise.all([
    query(Q.Query_W_Dawon_AUT_LGN_DTL_520000_000001, [...p, ...limitOf(paging)]), query(Q.Query_W_Dawon_AUT_LGN_DTL_520000_000002, p), codeNamer('USER_STS'),
  ]);
  return {
    ...paging, totalCnt: Number(cnt.totalCnt),
    list: rows.map(({ emailEnc, mobileEnc, ...r }) => ({ ...r, loginFailCnt: Number(r.loginFailCnt), emailMasked: maskEncrypted(emailEnc, 'EMAIL'), mobileMasked: maskEncrypted(mobileEnc, 'MOBILE'), userStsNm: stsNm(r.userStsCd) })),
  };
}

/** 3.2 로그인 이력 */
export async function getSessions({ auth, userId }) {
  await assertStaff(auth);
  const [rows, deviceNm, stsNm] = await Promise.all([query(Q.Query_W_Dawon_AUT_LGN_DTL_520000_000003, [userId]), codeNamer('DEVICE_TYPE'), codeNamer('SESSION_STS')]);
  return { list: rows.map(({ ipEnc, ...r }) => ({ ...r, deviceTypeNm: deviceNm(r.deviceTypeCd), sessionStsNm: stsNm(r.sessionStsCd), ipMasked: maskEncrypted(ipEnc, 'IP') })) };
}

/** 3.3 잠금 해제 */
export async function unlock({ auth, userId, reasonCn }) {
  await assertStaff(auth);
  const notices = await withTransactionRetry(async (tx) => {
    const [user] = await tx.query(Q.Query_W_Dawon_AUT_LGN_DTL_520000_000004, [userId]);
    if (!user) throw await msgError(CODE.NOT_FOUND, 'COM_E_0015');
    if (user.lockYn !== 'Y') throw await msgError(CODE.CONFLICT, 'AUT_E_0035');
    await tx.query(Q.Query_W_Dawon_AUT_LGN_DTL_520000_000005, [auth.userId, userId]);
    const noticeId = await nextId(tx, 'TB_NOTICE_MSG');
    const noticeTitle = await msg('AUT_I_0007');
    await tx.query(Q.Query_W_Dawon_AUT_LGN_DTL_520000_000006, [noticeId, userId, noticeTitle, await msg('AUT_I_0008', reasonCn), auth.userId, auth.userId]);
    return [{ userId, noticeId, noticeTitle }];
  });
  emitNotices(notices);
  return {};
}
