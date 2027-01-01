// Service_W_Dawon_MBR_GRP_LST_010000 — 회원 그룹 목록 (WEB 일반 사용자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_MBR_GRP_LST_010000 (회원 그룹 목록).md §3 · 2027-01-01 작성 (D-64)
// 자기 Query 파일만 호출합니다. 그룹을 바꾸는 일은 그룹의 모든 행을 잠가 한 줄로 처리합니다.
// 그룹에서 빠져도 이미 열린 대화방에는 남습니다(대화방은 대화방에서 나갑니다).
import { query, withTransactionRetry } from '../../../../../common/db.js';
import { CODE } from '../../../../../common/response.js';
import { msg, msgError } from '../../../../../common/message.js';
import { codeNamer, codesOf } from '../../../../../common/code.js';
import { maskName } from '../../../../../common/crypto.js';
import { nextId } from '../../../../../common/idGenerator.js';
import { relationOf } from '../../../../../common/mbr/friendRule.js';
import { emitNotices, emitToUser } from '../../../../../socket/socketServer.js';
import * as Q from '../../../../../queries/web/user/dawon/mbr/Query_W_Dawon_MBR_GRP_LST_010000.js';

const PGM_ID = 'W_Dawon_MBR_GRP_LST_010000';
const isManager = (roleCd) => roleCd === 'OWNER' || roleCd === 'ADMIN';

/** 3.1 내 그룹 */
export async function getGroups({ auth }) {
  const [rows, types, roleNm] = await Promise.all([query(Q.Query_W_Dawon_MBR_GRP_LST_010000_000001, [auth.userId]), codesOf('GRP_TYPE'), codeNamer('GRP_ROLE')]);
  return {
    types,
    groups: rows.map((g) => ({
      ...g,
      grpTypeNm: types.find((t) => t.dtlCd === g.grpTypeCd)?.dtlNm ?? g.grpTypeCd,
      myRoleNm: roleNm(g.myRoleCd),
      mbrCnt: Number(g.mbrCnt),
      pendingCnt: isManager(g.myRoleCd) ? Number(g.pendingCnt) : 0,
    })),
  };
}

/** 3.2 그룹 회원 — 수락 대기 회원은 그룹장·관리자에게만 */
export async function getMembers({ auth, grpId }) {
  const [rows, roleNm] = await Promise.all([query(Q.Query_W_Dawon_MBR_GRP_LST_010000_000002, [auth.userId, auth.userId, grpId]), codeNamer('GRP_ROLE')]);
  const me = rows.find((r) => r.userId === auth.userId && r.joinStsCd === 'ACCEPTED');
  if (!me) throw await msgError(CODE.NOT_FOUND, 'MBR_E_0015');
  const list = rows.filter((r) => r.joinStsCd === 'ACCEPTED' || isManager(me.grpRoleCd));
  return {
    myRoleCd: me.grpRoleCd,
    members: list.map((r) => {
      const relationCd = r.userId === auth.userId ? 'ME' : relationOf(r.myStsCd, r.peerStsCd);
      const real = r.joinStsCd === 'ACCEPTED' || relationCd === 'FRIEND' || relationCd === 'ME';
      return {
        userId: r.userId, // 화면에는 표시하지 않음
        dispNm: r.friendNickNm ?? r.nickNm ?? (real ? r.userNm : maskName(r.userNm)),
        mbrAliasNm: r.mbrAliasNm,
        grpRoleCd: r.grpRoleCd,
        grpRoleNm: roleNm(r.grpRoleCd),
        joinStsCd: r.joinStsCd,
        relationCd,
      };
    }),
  };
}

/** 그룹 잠금 → { rows, me } (수락한 회원이 아니면 없는 그룹과 같게) */
async function lockGroup(tx, auth, grpId) {
  const rows = await tx.query(Q.Query_W_Dawon_MBR_GRP_LST_010000_000003, [grpId]);
  const me = rows.find((r) => r.userId === auth.userId && r.joinStsCd === 'ACCEPTED');
  if (!me) throw await msgError(CODE.NOT_FOUND, 'MBR_E_0015');
  return { rows, me };
}
const addNotice = async (tx, auth, notices, userId, noticeTitle, noticeCn) => {
  const noticeId = await nextId(tx, 'TB_NOTICE_MSG');
  await tx.query(Q.Query_W_Dawon_MBR_GRP_LST_010000_000007, [noticeId, userId, noticeTitle, noticeCn, PGM_ID, auth.userId, auth.userId]);
  notices.push({ userId, noticeId, noticeTitle });
};
/** 커밋 뒤 — 그룹 회원들의 목록을 다시 읽게 하고 알림 발신 */
function done(grpId, rows, notices) {
  for (const r of rows) emitToUser(r.userId, 'group:changed', { grpId });
  emitNotices(notices);
}

/** 3.3 나가기 — 그룹장은 넘기거나 삭제해야 나갈 수 있음 */
export async function leave({ auth, grpId }) {
  const notices = [];
  const rows = await withTransactionRetry(async (tx) => {
    notices.length = 0;
    const g = await lockGroup(tx, auth, grpId);
    if (g.me.grpRoleCd === 'OWNER') throw await msgError(CODE.CONFLICT, 'MBR_E_0018');
    await tx.query(Q.Query_W_Dawon_MBR_GRP_LST_010000_000004, ['ACCEPTED', auth.userId, grpId, auth.userId]);
    const owner = g.rows.find((r) => r.grpRoleCd === 'OWNER');
    if (owner) await addNotice(tx, auth, notices, owner.userId, await msg('MBR_I_0009', g.me.dispNm), g.me.grpNm);
    return g.rows;
  });
  done(grpId, rows, notices);
  return { grpId };
}

/** 3.4 회원 제외 또는 가입 요청 취소 — 그룹장·관리자 (관리자는 일반 회원만) */
export async function removeMember({ auth, grpId, userId }) {
  const notices = [];
  const rows = await withTransactionRetry(async (tx) => {
    notices.length = 0;
    const g = await lockGroup(tx, auth, grpId);
    if (!isManager(g.me.grpRoleCd)) throw await msgError(CODE.FORBIDDEN, 'MBR_E_0016');
    const t = g.rows.find((r) => r.userId === userId && ['ACCEPTED', 'REQUESTED'].includes(r.joinStsCd));
    if (!t || userId === auth.userId) throw await msgError(CODE.NOT_FOUND, 'MBR_E_0019');
    if (t.grpRoleCd === 'OWNER' || (t.grpRoleCd === 'ADMIN' && g.me.grpRoleCd !== 'OWNER')) throw await msgError(CODE.FORBIDDEN, 'MBR_E_0017');
    const pending = t.joinStsCd === 'REQUESTED';
    await tx.query(Q.Query_W_Dawon_MBR_GRP_LST_010000_000004, [pending ? 'CANCELED' : 'ACCEPTED', auth.userId, grpId, userId]);
    if (!pending) await addNotice(tx, auth, notices, userId, await msg('MBR_I_0006'), t.grpNm);
    return g.rows;
  });
  done(grpId, rows, notices);
  return { grpId };
}

/** 3.5 역할 변경 — 그룹장만. OWNER 를 주면 그룹장을 넘기고 나는 관리자가 됨 */
export async function changeRole({ auth, grpId, userId, grpRoleCd }) {
  const roleNm = await codeNamer('GRP_ROLE');
  const notices = [];
  const rows = await withTransactionRetry(async (tx) => {
    notices.length = 0;
    const g = await lockGroup(tx, auth, grpId);
    if (g.me.grpRoleCd !== 'OWNER') throw await msgError(CODE.FORBIDDEN, 'MBR_E_0017');
    const t = g.rows.find((r) => r.userId === userId && r.joinStsCd === 'ACCEPTED' && r.userStsCd === 'ACTIVE');
    if (!t || userId === auth.userId) throw await msgError(CODE.NOT_FOUND, 'MBR_E_0019');
    if (t.grpRoleCd !== grpRoleCd) {
      if (grpRoleCd === 'OWNER') await tx.query(Q.Query_W_Dawon_MBR_GRP_LST_010000_000005, ['ADMIN', auth.userId, grpId, auth.userId]);
      await tx.query(Q.Query_W_Dawon_MBR_GRP_LST_010000_000005, [grpRoleCd, auth.userId, grpId, userId]);
      await addNotice(tx, auth, notices, userId, await msg('MBR_I_0007', roleNm(grpRoleCd)), t.grpNm);
    }
    return g.rows;
  });
  done(grpId, rows, notices);
  return { grpId };
}

/** 3.6 그룹 삭제 — 그룹장만. 대화방과 대화 내용은 그대로 둠 */
export async function removeGroup({ auth, grpId }) {
  const notices = [];
  const rows = await withTransactionRetry(async (tx) => {
    notices.length = 0;
    const g = await lockGroup(tx, auth, grpId);
    if (g.me.grpRoleCd !== 'OWNER') throw await msgError(CODE.FORBIDDEN, 'MBR_E_0017');
    await tx.query(Q.Query_W_Dawon_MBR_GRP_LST_010000_000006, [auth.userId, grpId]);
    const title = await msg('MBR_I_0008');
    for (const r of g.rows) if (r.userId !== auth.userId && r.joinStsCd === 'ACCEPTED') await addNotice(tx, auth, notices, r.userId, title, r.grpNm);
    return g.rows;
  });
  done(grpId, rows, notices);
  return { grpId };
}
