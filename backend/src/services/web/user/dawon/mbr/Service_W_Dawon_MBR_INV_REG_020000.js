// Service_W_Dawon_MBR_INV_REG_020000 — 회원 초대 (WEB 일반 사용자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_MBR_INV_REG_020000 (회원 초대).md §3 · 2027-01-01 작성 (D-64)
// 자기 Query 파일만 호출합니다. 서버는 초대 문자를 보내지 않습니다. 코드와 글만 만들고 회원이 직접 보냅니다(D-13).
import { query, withTransactionRetry } from '../../../../../common/db.js';
import { CODE } from '../../../../../common/response.js';
import { badInput, msg, msgError } from '../../../../../common/message.js';
import { codeNamer } from '../../../../../common/code.js';
import { newFriendCode } from '../../../../../common/crypto.js';
import { nextId } from '../../../../../common/idGenerator.js';
import * as Q from '../../../../../queries/web/user/dawon/mbr/Query_W_Dawon_MBR_INV_REG_020000.js';

const DAY_LIMIT = 30;

/** 3.1 초대 코드 만들기 — inviteTypeCd: FRIEND | GROUP(refId = 그룹) */
export async function create({ auth, inviteTypeCd, refId }) {
  const me = auth.userId;
  return withTransactionRetry(async (tx) => {
    const [mine] = await tx.query(Q.Query_W_Dawon_MBR_INV_REG_020000_000010, [me]);
    const [today] = await tx.query(Q.Query_W_Dawon_MBR_INV_REG_020000_000004, [me]);
    if (Number(today.cnt) >= DAY_LIMIT) throw await badInput('MBR_E_0021');
    if (inviteTypeCd === 'GROUP') {
      const groups = await tx.query(Q.Query_W_Dawon_MBR_INV_REG_020000_000007, [me]);
      if (!groups.some((g) => g.grpId === refId)) throw await msgError(CODE.FORBIDDEN, 'MBR_E_0016');
    }
    let inviteCd = null; // 친구 코드와 같은 모양 (8자리, 0·O·1·I 제외)
    for (let i = 0; i < 5 && !inviteCd; i += 1) {
      const cand = newFriendCode();
      const [dup] = await tx.query(Q.Query_W_Dawon_MBR_INV_REG_020000_000001, [cand]);
      if (Number(dup.cnt) === 0) inviteCd = cand;
    }
    if (!inviteCd) throw await msgError(CODE.SERVER_ERROR, 'COM_E_0008');
    const inviteId = await nextId(tx, 'TB_USER_INVITE');
    await tx.query(Q.Query_W_Dawon_MBR_INV_REG_020000_000002, [inviteId, inviteCd, me, inviteTypeCd, inviteTypeCd === 'GROUP' ? refId : null, me, me]);
    return { inviteId, inviteCd, shareText: await msg('MBR_I_0010', mine.dispNm) };
  });
}

/** 3.2 내 초대 — 최근 100건, 초대할 수 있는 그룹 */
export async function getList({ auth }) {
  const [rows, groups, [today], typeNm, stsNm] = await Promise.all([
    query(Q.Query_W_Dawon_MBR_INV_REG_020000_000003, [auth.userId]),
    query(Q.Query_W_Dawon_MBR_INV_REG_020000_000007, [auth.userId]),
    query(Q.Query_W_Dawon_MBR_INV_REG_020000_000004, [auth.userId]),
    codeNamer('INVITE_TYPE'),
    codeNamer('INVITE_STS'),
  ]);
  return {
    groups,
    leftCnt: Math.max(0, DAY_LIMIT - Number(today.cnt)),
    list: rows.map((r) => ({ ...r, inviteCd: r.inviteStsCd === 'ISSUED' ? r.inviteCd : null, inviteTypeNm: typeNm(r.inviteTypeCd), inviteStsNm: stsNm(r.inviteStsCd) })),
  };
}

/** 3.3 초대 취소 */
export async function cancel({ auth, inviteId }) {
  return withTransactionRetry(async (tx) => {
    const [row] = await tx.query(Q.Query_W_Dawon_MBR_INV_REG_020000_000005, [inviteId, auth.userId]);
    if (!row) throw await msgError(CODE.NOT_FOUND, 'MBR_E_0022');
    await tx.query(Q.Query_W_Dawon_MBR_INV_REG_020000_000006, [auth.userId, inviteId]);
    return { inviteId };
  });
}
