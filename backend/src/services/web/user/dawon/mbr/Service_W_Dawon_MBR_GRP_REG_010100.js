// Service_W_Dawon_MBR_GRP_REG_010100 — 회원 및 그룹 등록 (WEB 일반 사용자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_MBR_GRP_REG_010100 (회원 및 그룹 등록).md §3 · 2027-01-01 작성 (D-64)
// 자기 Query 파일만 호출합니다. 추가한 회원은 본인이 받은 초대에서 수락해야 그룹 회원이 됩니다(D-21).
// 추가할 수 있는 사람: 내 친구, 또는 번호·이메일·친구 코드로 방금 찾은 회원(확인 토큰). 회원번호만으로는 추가할 수 없습니다(D-64).
import { query, withTransactionRetry } from '../../../../../common/db.js';
import { CODE } from '../../../../../common/response.js';
import { badInput, msg, msgError } from '../../../../../common/message.js';
import { codesOf } from '../../../../../common/code.js';
import { emailHash, maskName, mobileHash } from '../../../../../common/crypto.js';
import { nextId } from '../../../../../common/idGenerator.js';
import { relationOf } from '../../../../../common/mbr/friendRule.js';
import { issueFindToken, readFindToken } from '../../../../../common/mbr/findToken.js';
import { emitNotices, emitToUser } from '../../../../../socket/socketServer.js';
import * as Q from '../../../../../queries/web/user/dawon/mbr/Query_W_Dawon_MBR_GRP_REG_010100.js';

const INBOX_PGM_ID = 'W_Dawon_MBR_INV_LST_020100';
const isManager = (roleCd) => roleCd === 'OWNER' || roleCd === 'ADMIN';
const live = (r) => r.delYn === 'N' && ['ACCEPTED', 'REQUESTED'].includes(r.joinStsCd);

/** 그룹 잠금 → { rows, me }. 수락한 회원이 아니면 없는 그룹, 그룹장·관리자가 아니면 4030 */
async function lockGroup(tx, auth, grpId) {
  const rows = await tx.query(Q.Query_W_Dawon_MBR_GRP_REG_010100_000004, [grpId]);
  const me = rows.find((r) => r.userId === auth.userId && r.delYn === 'N' && r.joinStsCd === 'ACCEPTED');
  if (!me) throw await msgError(CODE.NOT_FOUND, 'MBR_E_0015');
  if (!isManager(me.grpRoleCd)) throw await msgError(CODE.FORBIDDEN, 'MBR_E_0016');
  return { rows, me };
}

/** 3.1 등록 화면 정보 — 유형, 내 친구, (기존 그룹이면) 그룹 정보와 이미 있는 회원 */
export async function getForm({ auth, grpId }) {
  const [types, friends, g] = await Promise.all([
    codesOf('GRP_TYPE'),
    query(Q.Query_W_Dawon_MBR_GRP_REG_010100_000006, [auth.userId]),
    grpId ? withTransactionRetry((tx) => lockGroup(tx, auth, grpId)) : null,
  ]);
  const inGroup = new Set((g?.rows ?? []).filter(live).map((r) => r.userId));
  return {
    types,
    friends: friends.map((f) => ({ ...f, inGroupYn: inGroup.has(f.userId) ? 'Y' : 'N' })),
    group: g && { grpId, grpNm: g.me.grpNm, grpTypeCd: g.me.grpTypeCd, grpDesc: g.me.grpDesc },
  };
}

/** 3.2 회원 찾기 (친구가 아닌 회원) — 전체 일치만 */
export async function search({ auth, searchTypeCd, searchValue }) {
  const pick = (t, v) => (searchTypeCd === t ? v : null);
  const [u] = await query(Q.Query_W_Dawon_MBR_GRP_REG_010100_000001, [
    pick('PHONE', searchTypeCd === 'PHONE' ? mobileHash(searchValue) : null), pick('EMAIL', searchTypeCd === 'EMAIL' ? emailHash(searchValue) : null), pick('CODE', searchValue),
  ]);
  if (!u) throw await msgError(CODE.NOT_FOUND, 'MBR_E_0002');
  if (u.userId === auth.userId) throw await badInput('MBR_E_0003');
  const [rel] = await query(Q.Query_W_Dawon_MBR_GRP_REG_010100_000008, [auth.userId, auth.userId, u.userId]);
  const relationCd = relationOf(rel.myStsCd, rel.peerStsCd);
  if (rel.peerStsCd === 'BLOCKED' && relationCd === 'NONE') throw await msgError(CODE.NOT_FOUND, 'MBR_E_0002');
  return {
    user: {
      dispNm: u.nickNm || (relationCd === 'FRIEND' ? u.userNm : maskName(u.userNm)),
      findToken: issueFindToken({ useCd: 'GROUP', byUserId: auth.userId, targetUserId: u.userId, srcCd: searchTypeCd }),
    },
  };
}

/** 고른 회원 → 회원번호. 회원번호로 온 것은 친구인지 확인 */
async function resolveMembers(tx, auth, members) {
  const byId = new Map();
  for (const m of members) {
    let userId = m.userId;
    if (m.findToken) {
      userId = readFindToken(m.findToken, { useCd: 'GROUP', byUserId: auth.userId })?.targetUserId;
      if (!userId) throw await badInput('MBR_E_0004');
    }
    if (userId !== auth.userId) byId.set(userId, { userId, mbrAliasNm: m.mbrAliasNm, found: Boolean(m.findToken) });
  }
  if (!byId.size) return [];
  const states = await tx.query(Q.Query_W_Dawon_MBR_GRP_REG_010100_000008, [auth.userId, auth.userId, [...byId.keys()].join(',')]);
  const [me] = await tx.query(Q.Query_W_Dawon_MBR_GRP_REG_010100_000009, [auth.userId]);
  const out = [];
  for (const m of byId.values()) {
    const s = states.find((x) => x.userId === m.userId);
    const friend = Boolean(s) && relationOf(s.myStsCd, s.peerStsCd) === 'FRIEND';
    if (!m.found && !friend) throw await badInput('MBR_E_0023');
    // 관리자가 친구 요청을 제한한 동안에는 친구가 아닌 회원을 그룹에도 초대할 수 없음 (D-68)
    if (!friend && me.limitDt) throw await msgError(CODE.FORBIDDEN, 'MBR_E_0024', [String(me.limitDt).slice(0, 16)]);
    out.push({ ...m, ok: Boolean(s) && s.myStsCd !== 'BLOCKED' && s.peerStsCd !== 'BLOCKED' });
  }
  return out;
}

/** 가입 요청 넣기 — 이미 있거나, 30일 안에 거절했거나, 차단한 사이면 건너뜀 */
async function addMembers(tx, auth, group, rows, members) {
  const notices = [];
  let addedCnt = 0;
  const [me] = await tx.query(Q.Query_W_Dawon_MBR_GRP_REG_010100_000009, [auth.userId]);
  const title = await msg('MBR_I_0004');
  const cn = await msg('MBR_I_0005', me.dispNm, group.grpNm);
  for (const m of members) {
    const cur = rows.find((r) => r.userId === m.userId);
    if (!m.ok || (cur && (live(cur) || (cur.joinStsCd === 'REJECTED' && Number(cur.in30dYn) === 1)))) continue;
    await tx.query(Q.Query_W_Dawon_MBR_GRP_REG_010100_000003, [
      group.grpId, m.userId, group.grpNm, group.grpTypeCd, group.grpDesc, 'MEMBER', m.mbrAliasNm, 'REQUESTED', 'REQUESTED', auth.userId, auth.userId,
    ]);
    const noticeId = await nextId(tx, 'TB_NOTICE_MSG');
    await tx.query(Q.Query_W_Dawon_MBR_GRP_REG_010100_000005, [noticeId, m.userId, title, cn, INBOX_PGM_ID, auth.userId, auth.userId]);
    notices.push({ userId: m.userId, noticeId, noticeTitle: title });
    addedCnt += 1;
  }
  return { notices, addedCnt, skippedCnt: members.length - addedCnt };
}

const changed = (grpId, userIds) => userIds.forEach((id) => emitToUser(id, 'group:changed', { grpId }));
async function assertType(grpTypeCd) {
  if (!(await codesOf('GRP_TYPE')).some((t) => t.dtlCd === grpTypeCd)) throw await badInput('COM_E_0003', '그룹 유형');
}

/** 3.3 그룹 만들기 — 만든 사람이 그룹장 */
export async function create({ auth, grpNm, grpTypeCd, grpDesc, members }) {
  await assertType(grpTypeCd);
  const r = await withTransactionRetry(async (tx) => {
    const list = await resolveMembers(tx, auth, members);
    const group = { grpId: await nextId(tx, 'TB_MEMBER_GROUP'), grpNm, grpTypeCd, grpDesc };
    await tx.query(Q.Query_W_Dawon_MBR_GRP_REG_010100_000003, [group.grpId, auth.userId, grpNm, grpTypeCd, grpDesc, 'OWNER', null, 'ACCEPTED', 'ACCEPTED', auth.userId, auth.userId]);
    return { grpId: group.grpId, ...(await addMembers(tx, auth, group, [], list)) };
  });
  changed(r.grpId, [auth.userId]);
  emitNotices(r.notices);
  return { grpId: r.grpId, addedCnt: r.addedCnt, skippedCnt: r.skippedCnt };
}

/** 3.4 기존 그룹에 회원 추가 (가입 요청) — 그룹장·관리자 */
export async function add({ auth, grpId, members }) {
  const r = await withTransactionRetry(async (tx) => {
    const g = await lockGroup(tx, auth, grpId);
    const list = await resolveMembers(tx, auth, members);
    if (!list.length) throw await badInput('MBR_E_0020');
    return { rows: g.rows, ...(await addMembers(tx, auth, { grpId, grpNm: g.me.grpNm, grpTypeCd: g.me.grpTypeCd, grpDesc: g.me.grpDesc }, g.rows, list)) };
  });
  changed(grpId, r.rows.filter(live).map((x) => x.userId));
  emitNotices(r.notices);
  return { grpId, addedCnt: r.addedCnt, skippedCnt: r.skippedCnt };
}

/** 3.5 그룹 이름·유형·설명 수정 — 그룹장·관리자 */
export async function update({ auth, grpId, grpNm, grpTypeCd, grpDesc }) {
  await assertType(grpTypeCd);
  const rows = await withTransactionRetry(async (tx) => {
    const g = await lockGroup(tx, auth, grpId);
    await tx.query(Q.Query_W_Dawon_MBR_GRP_REG_010100_000007, [grpNm, grpTypeCd, grpDesc, grpId]);
    return g.rows;
  });
  changed(grpId, rows.filter(live).map((x) => x.userId));
  return { grpId };
}
