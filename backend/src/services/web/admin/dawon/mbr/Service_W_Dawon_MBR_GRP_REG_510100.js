// Service_W_Dawon_MBR_GRP_REG_510100 — 회원·그룹 대리 및 일괄 등록 (WEB 관리자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_MBR_GRP_REG_510100 (회원·그룹 대리 및 일괄 등록).md §3.3·§3.4·§3.8·§3.9
// 2026-12-25 구현: 회원 검색, 직원 등록(구분 변경), 관리자 지정(권한 변경), 상태 변경. 그룹 탭은 상위 목록 화면 개발 때.
// 자기 Query 파일만 호출합니다. 변경은 트랜잭션, 대상 회원 알림(사유)을 남깁니다.
// 소켓 notice:new·auth:pgm-changed 는 소켓 서버 구현 때 추가합니다(구분·권한은 대상자의 다음 요청부터 DB 판정으로 반영).
import { query, withTransaction } from '../../../../../common/db.js';
import { nextId } from '../../../../../common/idGenerator.js';
import { emailHash, maskEncrypted, mobileHash } from '../../../../../common/crypto.js';
import { AppError, CODE } from '../../../../../common/response.js';
import * as Q from '../../../../../queries/web/admin/dawon/mbr/Query_W_Dawon_MBR_GRP_REG_510100.js';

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

async function notify(tx, auth, userId, title, cn) {
  const noticeId = await nextId(tx, 'TB_NOTICE_MSG');
  await tx.query(Q.Query_W_Dawon_MBR_GRP_REG_510100_000009, [noticeId, userId, title, cn.slice(0, 1000), auth.userId, auth.userId]);
}

/** 3.8 회원 구분 변경 — 직원 등록(GENERAL·PLATFORM_PARTNER → STAFF) / 직원 해제 */
export async function changeUserType({ auth, userId, userTypeCd, reasonCn }) {
  assertStaff(auth);
  if (userId === auth.userId) throw new AppError(CODE.CONFLICT, '자기 자신의 회원 구분은 바꿀 수 없습니다.', { detailCd: 'SELF_CHANGE' });
  return withTransaction(async (tx) => {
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
}

/** 3.4 회원 권한 변경 — 관리자 지정·해제 (1~20명) */
export async function changeUserRole({ auth, userIds, userRoleCd, reasonCn }) {
  assertStaff(auth);
  if (userIds.includes(auth.userId)) throw new AppError(CODE.BAD_REQUEST, '자기 자신의 권한은 바꿀 수 없습니다.', { detailCd: 'SELF_CHANGE' });
  return withTransaction(async (tx) => {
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
}

/** 3.3 회원 상태 변경 — 활성·비활성 (1~100명) */
export async function changeUserStatus({ auth, userIds, userStsCd, reasonCn }) {
  assertStaff(auth);
  if (userIds.includes(auth.userId)) throw new AppError(CODE.BAD_REQUEST, '자기 자신의 상태는 바꿀 수 없습니다.', { detailCd: 'SELF_CHANGE' });
  return withTransaction(async (tx) => {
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
