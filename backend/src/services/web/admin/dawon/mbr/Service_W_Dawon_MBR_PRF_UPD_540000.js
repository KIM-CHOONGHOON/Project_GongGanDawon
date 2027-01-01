// Service_W_Dawon_MBR_PRF_UPD_540000 — 사업자 정보 확인 (WEB 관리자, D-34)
// 거래별 MD: docs/Web/Dawon/W_Dawon_MBR_PRF_UPD_540000 (사업자 정보 확인).md §3
// 공간다원 직원 관리자가 회원의 사업자 정보·사업자등록증을 보고 확인(VERIFIED) 또는 반려(REJECTED)합니다.
// 변경 사유 10~500자 필수, 대상 회원에게 알림. 이메일은 마스킹해서만 내려 줍니다.
import { query, withTransaction } from '../../../../../common/db.js';
import { nextId } from '../../../../../common/idGenerator.js';
import { AppError, CODE } from '../../../../../common/response.js';
import { maskEncrypted } from '../../../../../common/crypto.js';
import { resolveStoredFile } from '../../../../../common/storage.js';
import * as Q from '../../../../../queries/web/admin/dawon/mbr/Query_W_Dawon_MBR_PRF_UPD_540000.js';
import { emitNotices } from '../../../../../socket/socketServer.js';

const ACTION_NM = { VERIFIED: '확인 완료', REJECTED: '반려' };

/** 3.1 GET / — 사업자 회원 목록 */
export async function getList({ bizVerifyStsCd, userBizTypeCd, keyword, page, size }) {
  const kw = keyword || null;
  const cond = [bizVerifyStsCd, bizVerifyStsCd, userBizTypeCd, userBizTypeCd, kw, kw, kw, kw];
  const [rows, [cnt]] = await Promise.all([
    query(Q.Query_W_Dawon_MBR_PRF_UPD_540000_000001, [...cond, size, (page - 1) * size]),
    query(Q.Query_W_Dawon_MBR_PRF_UPD_540000_000002, cond),
  ]);
  return {
    page,
    size,
    totalCnt: Number(cnt.totalCnt),
    waitCnt: Number(cnt.waitCnt ?? 0),
    users: rows.map(({ emailEnc, bizFileExt, ...r }) => ({ ...r, emailMasked: maskEncrypted(emailEnc, 'EMAIL'), bizFileYn: bizFileExt ? 'Y' : 'N' })),
  };
}

/** 3.2 GET /file?userId= — 사업자등록증 보기 */
export async function getBizFile({ userId }) {
  const [r] = await query(Q.Query_W_Dawon_MBR_PRF_UPD_540000_000006, [userId]);
  if (!r?.bizFileExt) return null;
  return resolveStoredFile(r.bizFileSavePath, `${r.userId}_BIZ.${r.bizFileExt}`);
}

/** 3.3 PUT /verify — 확인·반려 (사유 필수, 대상 알림) */
export async function verify({ auth, userId, actionCd, reasonCn }) {
  const saved = await withTransaction(async (tx) => {
    const [u] = await tx.query(Q.Query_W_Dawon_MBR_PRF_UPD_540000_000003, [userId]);
    if (!u) throw new AppError(CODE.NOT_FOUND, '회원을 찾을 수 없습니다.');
    if (u.userBizTypeCd === 'NONE') throw new AppError(CODE.CONFLICT, '사업자 회원이 아닙니다.', { detailCd: 'NOT_BIZ' });
    if (userId === auth.userId) throw new AppError(CODE.FORBIDDEN, '본인의 사업자 정보는 다른 직원이 확인해야 합니다.', { detailCd: 'SELF' });
    await tx.query(Q.Query_W_Dawon_MBR_PRF_UPD_540000_000004, [actionCd, auth.userId, userId]);
    const noticeId = await nextId(tx, 'TB_NOTICE_MSG');
    const noticeTitle = `사업자 정보 ${ACTION_NM[actionCd]}`;
    await tx.query(Q.Query_W_Dawon_MBR_PRF_UPD_540000_000005, [
      noticeId, userId, noticeTitle, `사유: ${reasonCn}`, userId, auth.userId, auth.userId,
    ]);
    return { userId, noticeId, noticeTitle };
  });
  emitNotices([saved]);
  return { userId, bizVerifyStsCd: actionCd };
}
