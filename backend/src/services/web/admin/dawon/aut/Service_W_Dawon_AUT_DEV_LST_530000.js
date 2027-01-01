// Service_W_Dawon_AUT_DEV_LST_530000 — 회원 기기 조회·강제 로그아웃 (WEB 관리자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_AUT_DEV_LST_530000 (회원 기기 조회·강제 로그아웃).md §3 · 2027-01-01 작성 (D-66)
// 소켓: 커밋 뒤 auth:logout(끝낸 기기)·notice:new.
import { query, withTransactionRetry } from '../../../../../common/db.js';
import { nextId } from '../../../../../common/idGenerator.js';
import { CODE } from '../../../../../common/response.js';
import { badInput, msg, msgError } from '../../../../../common/message.js';
import { codeNamer } from '../../../../../common/code.js';
import { assertStaff, limitOf } from '../../../../../common/adminInput.js';
import { emailHash, maskEncrypted, mobileHash } from '../../../../../common/crypto.js';
import { emitNotices, emitSessionLogout } from '../../../../../socket/socketServer.js';
import * as Q from '../../../../../queries/web/admin/dawon/aut/Query_W_Dawon_AUT_DEV_LST_530000.js';

/** 3.1 회원 검색 */
export async function searchUsers({ auth, keyword, email, mobile, ...paging }) {
  await assertStaff(auth);
  const like = keyword ? `%${keyword}%` : null;
  const eh = email ? emailHash(email) : null;
  const mh = mobile ? mobileHash(mobile) : null;
  const p = [like, like, eh, eh, mh, mh];
  const [rows, [cnt], stsNm] = await Promise.all([
    query(Q.Query_W_Dawon_AUT_DEV_LST_530000_000001, [...p, ...limitOf(paging)]), query(Q.Query_W_Dawon_AUT_DEV_LST_530000_000002, p), codeNamer('USER_STS'),
  ]);
  return { ...paging, totalCnt: Number(cnt.totalCnt), list: rows.map(({ emailEnc, ...r }) => ({ ...r, activeSessionCnt: Number(r.activeSessionCnt), emailMasked: maskEncrypted(emailEnc, 'EMAIL'), userStsNm: stsNm(r.userStsCd) })) };
}

/** 3.2 회원 기기 목록 — currentYn 은 관리자가 지금 쓰는 기기(로그아웃할 수 없음) */
export async function getSessions({ auth, userId }) {
  await assertStaff(auth);
  const [rows, deviceNm, stsNm] = await Promise.all([query(Q.Query_W_Dawon_AUT_DEV_LST_530000_000003, [userId]), codeNamer('DEVICE_TYPE'), codeNamer('SESSION_STS')]);
  return { list: rows.map(({ ipEnc, ...r }) => ({ ...r, deviceTypeNm: deviceNm(r.deviceTypeCd), sessionStsNm: stsNm(r.sessionStsCd), ipMasked: maskEncrypted(ipEnc, 'IP'), currentYn: r.sessionId === auth.sessionId ? 'Y' : 'N' })) };
}

/** 3.3 강제 로그아웃 — 이미 끝난 기기는 건너뜀 */
export async function logout({ auth, userId, sessionIds, reasonCn }) {
  await assertStaff(auth);
  if (sessionIds.includes(auth.sessionId)) throw await badInput('AUT_E_0026');
  const r = await withTransactionRetry(async (tx) => {
    const rows = await tx.query(Q.Query_W_Dawon_AUT_DEV_LST_530000_000004, [userId, sessionIds.join(',')]);
    if (rows.length !== sessionIds.length) throw await msgError(CODE.BAD_REQUEST, 'AUT_E_0025'); // 다른 회원의 기기가 섞임
    const ids = rows.filter((x) => x.sessionStsCd === 'ACTIVE').map((x) => x.sessionId);
    if (!ids.length) throw await msgError(CODE.CONFLICT, 'AUT_E_0025');
    await tx.query(Q.Query_W_Dawon_AUT_DEV_LST_530000_000005, ['관리자가 로그아웃', auth.userId, userId, ids.join(',')]);
    const noticeId = await nextId(tx, 'TB_NOTICE_MSG');
    const noticeTitle = await msg('AUT_I_0009');
    await tx.query(Q.Query_W_Dawon_AUT_DEV_LST_530000_000006, [noticeId, userId, noticeTitle, await msg('AUT_I_0010', ids.length, reasonCn), auth.userId, auth.userId]);
    return { ids, notices: [{ userId, noticeId, noticeTitle }] };
  });
  emitSessionLogout(r.ids, 'ADMIN_LOGOUT');
  emitNotices(r.notices);
  return { revokedCnt: r.ids.length };
}
