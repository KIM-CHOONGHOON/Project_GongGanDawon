// Service_W_Dawon_HOM_MYP_DSH_520000 — 홈페이지 공지 관리 (WEB 관리자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_HOM_MYP_DSH_520000 (홈페이지 공지 관리).md §3 · 2027-01-01 작성 (D-65)
// 회원 개인 알림(TB_NOTICE_MSG)은 보내지 않습니다.
import { query, withTransactionRetry } from '../../../../../common/db.js';
import { nextId } from '../../../../../common/idGenerator.js';
import { CODE } from '../../../../../common/response.js';
import { msgError } from '../../../../../common/message.js';
import { codeNamer, codesOf } from '../../../../../common/code.js';
import * as Q from '../../../../../queries/web/admin/dawon/hom/Query_W_Dawon_HOM_MYP_DSH_520000.js';

async function assertStaff(auth) {
  if (auth?.userTypeCd !== 'STAFF') throw await msgError(CODE.FORBIDDEN, 'COM_E_0006');
}
export const POST_STS = { PLANNED: '예정', POSTED: '게시 중', ENDED: '종료' };

/** 3.1 공지 목록 */
export async function getList({ auth, noticeTargetCd, postStsCd, keyword, page, size }) {
  await assertStaff(auth);
  const like = keyword ? `%${keyword}%` : null;
  const params = [noticeTargetCd, noticeTargetCd, postStsCd, postStsCd, like, like];
  const [rows, [cnt], targets, targetNm] = await Promise.all([
    query(Q.Query_W_Dawon_HOM_MYP_DSH_520000_000001, [...params, String(size), String((page - 1) * size)]),
    query(Q.Query_W_Dawon_HOM_MYP_DSH_520000_000002, params),
    codesOf('NOTICE_TARGET'),
    codeNamer('NOTICE_TARGET'),
  ]);
  return {
    page, size, totalCnt: Number(cnt.totalCnt), targets, postStss: Object.entries(POST_STS).map(([dtlCd, dtlNm]) => ({ dtlCd, dtlNm })),
    list: rows.map((r) => ({ ...r, noticeTargetNm: targetNm(r.noticeTargetCd), postStsNm: POST_STS[r.postStsCd] })),
  };
}

const values = (v) => [v.noticeTargetCd, v.noticeTitle, v.noticeCn, v.postStartDt, v.postEndDt, v.pinYn];
async function lock(tx, homNoticeId, modDt) {
  const [cur] = await tx.query(Q.Query_W_Dawon_HOM_MYP_DSH_520000_000004, [homNoticeId]);
  if (!cur) throw await msgError(CODE.NOT_FOUND, 'HOM_E_0013');
  if (cur.modDt !== modDt) throw await msgError(CODE.CONFLICT, 'COM_E_0005');
}

/** 3.2 공지 등록 */
export async function create({ auth, v }) {
  await assertStaff(auth);
  return withTransactionRetry(async (tx) => {
    const homNoticeId = await nextId(tx, 'TB_HOM_NOTICE');
    await tx.query(Q.Query_W_Dawon_HOM_MYP_DSH_520000_000003, [homNoticeId, ...values(v), auth.userId, auth.userId]);
    return { homNoticeId };
  });
}

/** 3.3 공지 수정 */
export async function update({ auth, homNoticeId, modDt, v }) {
  await assertStaff(auth);
  await withTransactionRetry(async (tx) => {
    await lock(tx, homNoticeId, modDt);
    await tx.query(Q.Query_W_Dawon_HOM_MYP_DSH_520000_000005, [...values(v), auth.userId, homNoticeId]);
  });
  return { homNoticeId };
}

/** 3.4 공지 삭제 */
export async function remove({ auth, homNoticeId, modDt }) {
  await assertStaff(auth);
  await withTransactionRetry(async (tx) => {
    await lock(tx, homNoticeId, modDt);
    await tx.query(Q.Query_W_Dawon_HOM_MYP_DSH_520000_000006, [auth.userId, homNoticeId]);
  });
  return { homNoticeId };
}
