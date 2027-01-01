// Service_W_Dawon_MBR_GRP_REG_510100 — 회원·그룹 대리 및 일괄 등록 (WEB 관리자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_MBR_GRP_REG_510100 (회원·그룹 대리 및 일괄 등록).md §3.3·§3.4·§3.8·§3.9
// 2026-12-25 구현: 회원 검색, 직원 등록(구분 변경), 관리자 지정(권한 변경), 상태 변경 + 그룹 탭(일괄 가입 요청·그룹 정보 수정, §3.10).
// 자기 Query 파일만 호출합니다. 변경은 트랜잭션, 대상 회원 알림(사유)을 남깁니다.
// 소켓: 커밋 뒤 대상 회원에게 notice:new, 구분·권한이 바뀐 회원에게 auth:pgm-changed(메뉴 새로 받기) (2027-01-01, D-60).
import { query, withTransaction } from '../../../../../common/db.js';
import { nextId } from '../../../../../common/idGenerator.js';
import { emailHash, maskEncrypted, maskName, mobileHash, normalizeEmail, normalizeMobile } from '../../../../../common/crypto.js';
import { AppError, CODE } from '../../../../../common/response.js';
import * as Q from '../../../../../queries/web/admin/dawon/mbr/Query_W_Dawon_MBR_GRP_REG_510100.js';
import { emitNotices, emitPgmChanged } from '../../../../../socket/socketServer.js';

const INVITE_PGM_ID = 'W_Dawon_MBR_INV_LST_020100'; // 그룹 가입 요청을 수락하는 화면
const TYPE_NM = { GENERAL: '일반 회원', STAFF: '공간다원 직원', PLATFORM_PARTNER: '플랫폼 거래처' };
const ROLE_NM = { USER: '일반 사용자', ADMIN: '관리자' };
const STS_NM = { ACTIVE: '활성', INACTIVE: '비활성' };

function assertStaff(auth) {
  if (auth?.userTypeCd !== 'STAFF') {
    throw new AppError(CODE.FORBIDDEN, '공간다원 직원만 사용할 수 있습니다.', { detailCd: 'STAFF_ONLY' });
  }
}

const isStaffAdmin = (u) => u.userRoleCd === 'ADMIN' && u.userTypeCd === 'STAFF' && u.userStsCd === 'ACTIVE';

/** 3.9 회원 검색 (2026-12-25 신규) */
export async function searchUsers({ auth, keyword, email, mobile, userTypeCd, userRoleCd, userStsCd, page, size }) {
  assertStaff(auth);
  const eh = email ? emailHash(email) : null;
  const mh = mobile ? mobileHash(mobile) : null;
  const rows = await query(Q.Query_W_Dawon_MBR_GRP_REG_510100_000012, [
    keyword || null, keyword ? `%${keyword}%` : null, eh, eh, mh, mh,
    userTypeCd, userTypeCd, userRoleCd, userRoleCd, userStsCd, userStsCd,
    String(size), String((page - 1) * size),
  ]);
  return {
    page,
    size,
    totalCnt: Number(rows[0]?.totalCnt ?? 0),
    list: rows.map((r) => ({
      userId: r.userId,
      userNm: r.userNm,
      emailMasked: maskEncrypted(r.emailEnc, 'EMAIL'),
      mobileMasked: maskEncrypted(r.mobileEnc, 'MOBILE'),
      userTypeCd: r.userTypeCd,
      userRoleCd: r.userRoleCd,
      userStsCd: r.userStsCd,
      regDt: r.regDt,
      lastLoginDt: r.lastLoginDt,
    })),
  };
}

/** 대상 잠금 조회 — 없는 회원이 섞이면 4040 */
async function lockTargets(tx, userIds) {
  const rows = await tx.query(Q.Query_W_Dawon_MBR_GRP_REG_510100_000013, [JSON.stringify(userIds)]);
  if (rows.length !== userIds.length) throw new AppError(CODE.NOT_FOUND, '찾을 수 없는 회원이 있습니다.');
  return rows;
}

/** 마지막 직원 관리자 보호 — 이번 변경으로 직원 관리자에서 빠지는 수(lostCnt)만큼 남는지 확인 */
async function assertStaffAdminLeft(tx, lostCnt) {
  if (lostCnt <= 0) return;
  const [row] = await tx.query(Q.Query_W_Dawon_MBR_GRP_REG_510100_000011);
  if (Number(row.staffAdminCnt) - lostCnt < 1) {
    throw new AppError(CODE.CONFLICT, '마지막 직원 관리자는 바꿀 수 없습니다. 다른 직원을 먼저 관리자로 지정해 주세요.', { detailCd: 'LAST_STAFF_ADMIN' });
  }
}

/** 대상 회원 알림 — linkPgmId: 눌렀을 때 갈 화면(없으면 NULL). 커밋 뒤 보낼 목록을 tx.notices 에 담음 */
async function notify(tx, auth, userId, title, cn, linkPgmId = null) {
  const noticeId = await nextId(tx, 'TB_NOTICE_MSG');
  await tx.query(Q.Query_W_Dawon_MBR_GRP_REG_510100_000009, [noticeId, userId, title, cn.slice(0, 1000), linkPgmId, auth.userId, auth.userId]);
  tx.notices.push({ userId, noticeId, noticeTitle: title });
}

/** 변경 트랜잭션 — 커밋된 뒤에만 notice:new 를 보냅니다 (2027-01-01, D-60) */
async function change(fn) {
  const notices = [];
  const result = await withTransaction((tx) => fn({ query: tx.query, notices }));
  emitNotices(notices);
  return result;
}

/** 3.8 회원 구분 변경 — 직원 등록(GENERAL·PLATFORM_PARTNER → STAFF) / 직원 해제 */
export async function changeUserType({ auth, userId, userTypeCd, reasonCn }) {
  assertStaff(auth);
  if (userId === auth.userId) throw new AppError(CODE.CONFLICT, '자기 자신의 회원 구분은 바꿀 수 없습니다.', { detailCd: 'SELF_CHANGE' });
  const result = await change(async (tx) => {
    const [user] = await lockTargets(tx, [userId]);
    if (user.userTypeCd === userTypeCd) throw new AppError(CODE.CONFLICT, `이미 ${TYPE_NM[userTypeCd]}입니다.`, { detailCd: 'NO_CHANGE' });
    await assertStaffAdminLeft(tx, isStaffAdmin(user) && userTypeCd !== 'STAFF' ? 1 : 0);
    await tx.query(Q.Query_W_Dawon_MBR_GRP_REG_510100_000010, [userTypeCd, auth.userId, userId]);
    await notify(tx, auth, userId, '회원 구분이 변경되었습니다',
      `${TYPE_NM[user.userTypeCd]} → ${TYPE_NM[userTypeCd]}\n사유: ${reasonCn}`);
    return {
      userTypeCd,
      // 직원이 아닌 회원이 관리자 권한을 가지면 관리자 화면을 쓸 수 없습니다(ADMIN 그리고 STAFF) — 화면 경고용
      adminWithoutStaffYn: user.userRoleCd === 'ADMIN' && userTypeCd !== 'STAFF' ? 'Y' : 'N',
    };
  });
  emitPgmChanged({ userIds: [userId], newTypeCd: userTypeCd });
  return result;
}

/** 3.4 회원 권한 변경 — 관리자 지정·해제 (1~20명) */
export async function changeUserRole({ auth, userIds, userRoleCd, reasonCn }) {
  assertStaff(auth);
  if (userIds.includes(auth.userId)) throw new AppError(CODE.BAD_REQUEST, '자기 자신의 권한은 바꿀 수 없습니다.', { detailCd: 'SELF_CHANGE' });
  const result = await change(async (tx) => {
    const users = await lockTargets(tx, userIds);
    const targets = users.filter((u) => u.userRoleCd !== userRoleCd);
    await assertStaffAdminLeft(tx, userRoleCd === 'USER' ? targets.filter(isStaffAdmin).length : 0);
    for (const u of targets) {
      await tx.query(Q.Query_W_Dawon_MBR_GRP_REG_510100_000006, [userRoleCd, auth.userId, u.userId]);
      await notify(tx, auth, u.userId, '계정 권한이 변경되었습니다',
        `${ROLE_NM[u.userRoleCd]} → ${ROLE_NM[userRoleCd]}\n사유: ${reasonCn}`);
    }
    return {
      updatedCnt: targets.length,
      skippedCnt: users.length - targets.length,
      nonStaffAdminCnt: userRoleCd === 'ADMIN' ? targets.filter((u) => u.userTypeCd !== 'STAFF').length : 0,
    };
  });
  emitPgmChanged({ userIds });
  return result;
}

/** 3.3 회원 상태 변경 — 활성·비활성 (1~100명) */
export async function changeUserStatus({ auth, userIds, userStsCd, reasonCn }) {
  assertStaff(auth);
  if (userIds.includes(auth.userId)) throw new AppError(CODE.BAD_REQUEST, '자기 자신의 상태는 바꿀 수 없습니다.', { detailCd: 'SELF_CHANGE' });
  return change(async (tx) => {
    const users = await lockTargets(tx, userIds);
    const targets = users.filter((u) => u.userStsCd !== userStsCd);
    await assertStaffAdminLeft(tx, userStsCd === 'INACTIVE' ? targets.filter(isStaffAdmin).length : 0);
    for (const u of targets) {
      await tx.query(Q.Query_W_Dawon_MBR_GRP_REG_510100_000005, [userStsCd, auth.userId, u.userId]);
      await notify(tx, auth, u.userId, '계정 상태가 변경되었습니다',
        `${STS_NM[u.userStsCd] ?? u.userStsCd} → ${STS_NM[userStsCd]}\n사유: ${reasonCn}`);
    }
    return { updatedCnt: targets.length, skippedCnt: users.length - targets.length };
  });
}

// ---------------------------------------------------------------------
// 그룹 탭 (2026-12-25, MD §3.1·3.2·3.5·3.6·3.7·3.10)
// 관리자는 회원을 대신 만들지 않습니다. 가입 회원만 REQUESTED 로 등록하고, 미가입은 결과에 표시만 합니다(문자·번호 저장 없음).
// ---------------------------------------------------------------------

const GRP_TYPE_NM = { COMPANY: '회사', FRIEND: '친구', CLUB: '동호회' };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MOBILE_RE = /^01\d{8,9}$/;

function toGroup(rows) {
  const first = rows[0];
  return { grpId: first.grpId, grpNm: first.grpNm, grpTypeCd: first.grpTypeCd, grpDesc: first.grpDesc };
}

/** 그룹 행 잠금 조회 — 없으면 4040, 그룹 전체가 삭제되었으면 4090 */
async function lockGroup(tx, grpId) {
  const rows = await tx.query(Q.Query_W_Dawon_MBR_GRP_REG_510100_000004, [grpId]);
  if (!rows.length) throw new AppError(CODE.NOT_FOUND, '그룹을 찾을 수 없습니다.');
  if (rows.every((r) => r.delYn === 'Y')) throw new AppError(CODE.CONFLICT, '삭제된 그룹입니다.', { detailCd: 'GROUP_DELETED' });
  return rows;
}

/**
 * 행 검증 — 형식·파일 안 중복 확인 → 해시로 가입 회원 찾기 → 그룹 소속 여부 판정
 * result: OK(요청 가능) / NOT_JOINED(미가입) / ALREADY_MEMBER(이미 소속) / REQUESTED(요청 중) / ERROR
 */
async function evaluateRows(run, rows, groupRows) {
  const seenEmail = new Map();
  const seenMobile = new Map();
  const prepared = rows.map((r) => {
    const email = r.email ? normalizeEmail(r.email) : '';
    const mobile = r.mobileNo ? normalizeMobile(r.mobileNo) : '';
    let error = '';
    if (!r.userNm) error = '이름이 없습니다.';
    else if (!email && !mobile) error = '휴대전화 또는 이메일이 필요합니다.';
    else if (email && !EMAIL_RE.test(email)) error = '이메일 형식이 올바르지 않습니다.';
    else if (mobile && !MOBILE_RE.test(mobile)) error = '휴대전화 형식이 올바르지 않습니다.';
    else if (email && seenEmail.has(email)) error = `${seenEmail.get(email)}행과 이메일이 같습니다.`;
    else if (mobile && seenMobile.has(mobile)) error = `${seenMobile.get(mobile)}행과 휴대전화가 같습니다.`;
    if (!error) {
      if (email) seenEmail.set(email, r.rowNo);
      if (mobile) seenMobile.set(mobile, r.rowNo);
    }
    return { ...r, eh: email && !error ? emailHash(email) : null, mh: mobile && !error ? mobileHash(mobile) : null, error };
  });

  const ehs = prepared.filter((p) => p.eh).map((p) => p.eh);
  const mhs = prepared.filter((p) => p.mh).map((p) => p.mh);
  const users = ehs.length || mhs.length
    ? await run(Q.Query_W_Dawon_MBR_GRP_REG_510100_000001, [JSON.stringify(ehs), JSON.stringify(mhs)])
    : [];
  const byEmail = new Map(users.filter((u) => u.emailHash).map((u) => [u.emailHash, u]));
  const byMobile = new Map(users.filter((u) => u.mobileHash).map((u) => [u.mobileHash, u]));
  const inGroup = new Map((groupRows || []).map((g) => [g.userId, g]));
  const seenUser = new Map();

  return prepared.map((p) => {
    const base = { rowNo: p.rowNo, mbrAliasNm: p.mbrAliasNm || null, grpRoleCd: p.grpRoleCd };
    if (p.error) return { ...base, result: 'ERROR', errorMsg: p.error };
    const ue = p.eh ? byEmail.get(p.eh) : null;
    const um = p.mh ? byMobile.get(p.mh) : null;
    if (ue && um && ue.userId !== um.userId) return { ...base, result: 'ERROR', errorMsg: '이메일과 휴대전화가 서로 다른 회원입니다.' };
    const u = ue || um;
    if (!u) return { ...base, result: 'NOT_JOINED' };
    if (seenUser.has(u.userId)) return { ...base, result: 'ERROR', errorMsg: `${seenUser.get(u.userId)}행과 같은 회원입니다.` };
    seenUser.set(u.userId, p.rowNo);
    const g = inGroup.get(u.userId);
    const out = { ...base, userId: u.userId, userNmMasked: maskName(u.userNm), nameMatchYn: u.userNm === p.userNm ? 'Y' : 'N' };
    if (g && g.delYn === 'N' && g.joinStsCd === 'ACCEPTED') return { ...out, result: 'ALREADY_MEMBER' };
    if (g && g.delYn === 'N' && g.joinStsCd === 'REQUESTED') return { ...out, result: 'REQUESTED' };
    return { ...out, result: 'OK' };
  });
}

/** 결과에서 내부 회원번호를 빼고 응답 (회원번호 화면 미표시) */
const publicRow = ({ userId, ...rest }) => rest; // eslint-disable-line no-unused-vars

function summarize(results) {
  const cnt = (k) => results.filter((r) => r.result === k).length;
  return { okCnt: cnt('OK'), notJoinedCnt: cnt('NOT_JOINED'), alreadyCnt: cnt('ALREADY_MEMBER'), requestedCnt: cnt('REQUESTED'), errorCnt: cnt('ERROR') };
}

/** 3.1 POST /check — 일괄 검증 (grpId 가 있으면 소속 판정 포함) */
export async function checkRows({ auth, grpId, rows }) {
  assertStaff(auth);
  return withTransaction(async (tx) => {
    const groupRows = grpId ? await lockGroup(tx, grpId) : null;
    const results = await evaluateRows(tx.query, rows, groupRows);
    return { ...summarize(results), rows: results.map(publicRow) };
  });
}

/** 3.10 GET /group — 그룹 현재 정보·회원 (연락처 마스킹, 회원번호는 행 식별용으로만) */
export async function getGroup({ auth, grpId }) {
  assertStaff(auth);
  return withTransaction(async (tx) => {
    const rows = await tx.query(Q.Query_W_Dawon_MBR_GRP_REG_510100_000004, [grpId]);
    if (!rows.length) throw new AppError(CODE.NOT_FOUND, '그룹을 찾을 수 없습니다.');
    return {
      group: { ...toGroup(rows), delYn: rows.every((r) => r.delYn === 'Y') ? 'Y' : 'N' },
      members: rows.map((r) => ({
        userId: r.userId,
        userNm: r.userNm,
        mbrAliasNm: r.mbrAliasNm,
        grpRoleCd: r.grpRoleCd,
        joinStsCd: r.joinStsCd,
        delYn: r.delYn,
        userStsCd: r.userStsCd,
        mobileNoMasked: maskEncrypted(r.mobileEnc, 'MOBILE'),
        emailMasked: maskEncrypted(r.emailEnc, 'EMAIL'),
        joinDt: r.joinDt,
      })),
    };
  });
}

/**
 * 3.2 POST / — 일괄 가입 요청 (새 그룹 또는 기존 그룹). 검증을 다시 하고 OK 행만 REQUESTED 로 등록합니다.
 * owner: 새 그룹의 그룹장 연락처 { email | mobileNo }
 */
export async function registerRequests({ auth, grpMode, grpId, grpNm, grpTypeCd, grpDesc, owner, rows, reasonCn }) {
  assertStaff(auth);
  return change(async (tx) => {
    let group;
    let groupRows = null;
    let ownerUserId = null;
    if (grpMode === 'EXISTING') {
      groupRows = await lockGroup(tx, grpId);
      group = toGroup(groupRows);
    } else {
      const [ownerResult] = await evaluateRows(tx.query, [{ rowNo: 0, userNm: '-', email: owner.email, mobileNo: owner.mobileNo }], null);
      if (ownerResult.result !== 'OK') {
        throw new AppError(CODE.BAD_REQUEST, ownerResult.errorMsg || '그룹장은 가입한 회원이어야 합니다.', { detailCd: 'OWNER_NOT_JOINED' });
      }
      ownerUserId = ownerResult.userId;
      group = { grpId: await nextId(tx, 'TB_MEMBER_GROUP'), grpNm, grpTypeCd, grpDesc: grpDesc || null };
      groupRows = [];
    }

    const results = await evaluateRows(tx.query, rows, groupRows);
    const targets = results.filter((r) => r.result === 'OK' && r.userId !== ownerUserId);
    const insert = (userId, role, alias) => tx.query(Q.Query_W_Dawon_MBR_GRP_REG_510100_000003,
      [group.grpId, userId, group.grpNm, group.grpTypeCd, group.grpDesc, role, alias, auth.userId, auth.userId]);
    const title = '그룹 가입 요청이 도착했습니다';
    const cn = (role) => `"${group.grpNm}"(${GRP_TYPE_NM[group.grpTypeCd] ?? group.grpTypeCd}) 그룹의 ${role === 'OWNER' ? '그룹장' : '회원'} 가입 요청입니다. 받은 초대·소속 수락에서 수락하거나 거절해 주세요.\n사유: ${reasonCn}`;

    if (ownerUserId) {
      await insert(ownerUserId, 'OWNER', null);
      await notify(tx, auth, ownerUserId, title, cn('OWNER'), INVITE_PGM_ID);
    }
    for (const t of targets) {
      const role = t.grpRoleCd === 'ADMIN' ? 'ADMIN' : 'MEMBER';
      await insert(t.userId, role, t.mbrAliasNm);
      await notify(tx, auth, t.userId, title, cn(role), INVITE_PGM_ID);
    }
    return {
      grpId: group.grpId,
      newGroupYn: grpMode === 'NEW' ? 'Y' : 'N',
      ownerRequestedYn: ownerUserId ? 'Y' : 'N',
      requestedNewCnt: targets.length,
      ...summarize(results),
      rows: results.map(publicRow),
    };
  });
}

/** 3.5 PUT /group — 그룹명·유형·설명 수정 (같은 GRP_ID 전체 행), 그룹장에게 알림 */
export async function updateGroup({ auth, grpId, grpNm, grpTypeCd, grpDesc, reasonCn }) {
  assertStaff(auth);
  return change(async (tx) => {
    const rows = await lockGroup(tx, grpId);
    const cur = toGroup(rows);
    const next = {
      grpNm: grpNm ?? cur.grpNm,
      grpTypeCd: grpTypeCd ?? cur.grpTypeCd,
      grpDesc: grpDesc === undefined ? cur.grpDesc : (grpDesc || null),
    };
    if (next.grpNm === cur.grpNm && next.grpTypeCd === cur.grpTypeCd && (next.grpDesc || null) === (cur.grpDesc || null)) {
      throw new AppError(CODE.CONFLICT, '바뀐 내용이 없습니다.', { detailCd: 'NO_CHANGE' });
    }
    const res = await tx.query(Q.Query_W_Dawon_MBR_GRP_REG_510100_000007, [next.grpNm, next.grpTypeCd, next.grpDesc, auth.userId, grpId]);
    const owner = rows.find((r) => r.grpRoleCd === 'OWNER' && r.delYn === 'N');
    if (owner) {
      await notify(tx, auth, owner.userId, '그룹 정보가 변경되었습니다',
        `"${cur.grpNm}" → "${next.grpNm}" (${GRP_TYPE_NM[next.grpTypeCd] ?? next.grpTypeCd})\n사유: ${reasonCn}`);
    }
    return { updatedRowCnt: Number(res.affectedRows ?? 0) };
  });
}

/** 3.6 PUT /group-member/remove — 그룹 회원 제외 (그룹장 제외 불가), 제외된 회원에게 알림 */
export async function removeGroupMembers({ auth, grpId, userIds, reasonCn }) {
  assertStaff(auth);
  return change(async (tx) => {
    const rows = await lockGroup(tx, grpId);
    const byUser = new Map(rows.map((r) => [r.userId, r]));
    const missing = userIds.filter((id) => !byUser.has(id) || byUser.get(id).delYn === 'Y');
    if (missing.length) throw new AppError(CODE.NOT_FOUND, '그룹에 없는 회원이 포함되어 있습니다.');
    if (userIds.some((id) => byUser.get(id).grpRoleCd === 'OWNER')) {
      throw new AppError(CODE.BAD_REQUEST, '그룹장은 제외할 수 없습니다.', { detailCd: 'OWNER_REMOVE' });
    }
    const grpNm = rows[0].grpNm;
    let removedCnt = 0;
    for (const id of userIds) {
      const res = await tx.query(Q.Query_W_Dawon_MBR_GRP_REG_510100_000008, [auth.userId, grpId, id]);
      if (Number(res.affectedRows ?? 0) > 0) {
        removedCnt += 1;
        await notify(tx, auth, id, '그룹에서 제외되었습니다', `"${grpNm}" 그룹에서 제외되었습니다.\n사유: ${reasonCn}`);
      }
    }
    return { removedCnt };
  });
}
