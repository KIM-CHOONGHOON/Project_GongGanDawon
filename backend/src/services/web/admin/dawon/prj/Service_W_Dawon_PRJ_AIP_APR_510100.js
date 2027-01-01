// Service_W_Dawon_PRJ_AIP_APR_510100 — 프롬프트 승인·반려 (WEB 관리자, PRJ, 2027-01-01)
// 거래별 MD: docs/Web/Dawon/W_Dawon_PRJ_AIP_APR_510100 (프롬프트 승인·반려).md §3
// 자기 Query 파일만 호출합니다. 요청한 본인은 처리할 수 없고, 사유는 필수입니다.
import { query, withTransactionRetry } from '../../../../../common/db.js';
import { nextId } from '../../../../../common/idGenerator.js';
import { CODE } from '../../../../../common/response.js';
import { badInput, msgError } from '../../../../../common/message.js';
import { findSecrets } from '../../../../../common/prj/secretGuard.js';
import { emitToUser } from '../../../../../socket/socketServer.js';
import * as Q from '../../../../../queries/web/admin/dawon/prj/Query_W_Dawon_PRJ_AIP_APR_510100.js';

async function assertStaff(auth) {
  if (auth?.userTypeCd !== 'STAFF') throw await msgError(CODE.FORBIDDEN, 'COM_E_0006');
}

/** 3.1 승인 목록 */
export async function getList({ auth, promptStsCd, keyword, page, size }) {
  await assertStaff(auth);
  const cond = [promptStsCd, promptStsCd, keyword, keyword];
  const [list, [cnt]] = await Promise.all([
    query(Q.Query_W_Dawon_PRJ_AIP_APR_510100_000001, [...cond, String(size), String((page - 1) * size)]),
    query(Q.Query_W_Dawon_PRJ_AIP_APR_510100_000002, cond),
  ]);
  return {
    list: list.map(({ reqUserId, ...r }) => ({ ...r, selfYn: reqUserId === auth.userId ? 'Y' : 'N' })),
    totalCnt: Number(cnt.cnt),
    readyCnt: Number(cnt.readyCnt),
  };
}

/** 3.2 상세 — 본문·처리 이력·바로 앞 승인본 */
export async function getDetail({ auth, promptId }) {
  await assertStaff(auth);
  const [row] = await query(Q.Query_W_Dawon_PRJ_AIP_APR_510100_000003, [promptId]);
  if (!row) throw await msgError(CODE.CONFLICT, 'PRJ_E_0010');
  const [history, [prev]] = await Promise.all([
    query(Q.Query_W_Dawon_PRJ_AIP_APR_510100_000004, [promptId]),
    query(Q.Query_W_Dawon_PRJ_AIP_APR_510100_000005, [row.prjId, row.verNo]),
  ]);
  const { reqUserId, ...detail } = row;
  return { detail: { ...detail, selfYn: reqUserId === auth.userId ? 'Y' : 'N' }, history, prev: prev ?? null };
}

/** 3.3 승인·반려 */
export async function decide({ auth, promptId, apprActCd, reasonCn }) {
  await assertStaff(auth);
  const saved = await withTransactionRetry(async (tx) => {
    const [row] = await tx.query(Q.Query_W_Dawon_PRJ_AIP_APR_510100_000006, [promptId]);
    if (!row || row.promptStsCd !== 'READY') throw await msgError(CODE.CONFLICT, 'PRJ_E_0010');
    if (row.reqUserId === auth.userId) throw await msgError(CODE.FORBIDDEN, 'PRJ_E_0009');
    if (apprActCd === 'APPROVE') {
      const kinds = findSecrets(row.promptCn);
      if (kinds.length) throw await badInput('PRJ_E_0005', kinds.join(', '));
    }
    await tx.query(Q.Query_W_Dawon_PRJ_AIP_APR_510100_000007, [apprActCd === 'APPROVE' ? 'LOCKED' : 'REJECTED', auth.userId, auth.userId, promptId]);
    await tx.query(Q.Query_W_Dawon_PRJ_AIP_APR_510100_000008, [await nextId(tx, 'TB_PRJ_APPR'), promptId, apprActCd, reasonCn, auth.userId, auth.userId]);
    const noticeId = await nextId(tx, 'TB_NOTICE_MSG');
    const noticeTitle = `"${row.prjNm}" 개발 프롬프트 v${row.verNo} ${apprActCd === 'APPROVE' ? '승인' : '반려'}`.slice(0, 200);
    await tx.query(Q.Query_W_Dawon_PRJ_AIP_APR_510100_000009, [noticeId, row.reqUserId, noticeTitle, `사유: ${reasonCn}`, promptId, auth.userId, auth.userId]);
    return { userId: row.reqUserId, noticeId, noticeTitle };
  });
  emitToUser(saved.userId, 'notice:new', { noticeId: saved.noticeId, noticeTitle: saved.noticeTitle });
  return { promptId };
}
