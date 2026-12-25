// Service_W_Dawon_MBR_GRP_LST_510000 — 전체 그룹·회원 관리 목록 (WEB 관리자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_MBR_GRP_LST_510000 (전체 그룹·회원 관리 목록).md §3
// 조회 전용(트랜잭션·알림 없음). 자기 Query 파일만 호출합니다. 연락처는 common/crypto.js 로 해시·마스킹만 합니다.
import { query } from '../../../../../common/db.js';
import { emailHash, maskEncrypted, mobileHash } from '../../../../../common/crypto.js';
import { AppError, CODE } from '../../../../../common/response.js';
import * as Q from '../../../../../queries/web/admin/dawon/mbr/Query_W_Dawon_MBR_GRP_LST_510000.js';

function assertStaff(auth) {
  if (auth?.userTypeCd !== 'STAFF') {
    throw new AppError(CODE.FORBIDDEN, '공간다원 직원만 사용할 수 있습니다.', { detailCd: 'STAFF_ONLY' });
  }
}

const offset = (page, size) => String((page - 1) * size);

/** 3.1 전체 그룹 목록 */
export async function getGroups({ auth, grpTypeCd, keyword, includeDeleted, page, size }) {
  assertStaff(auth);
  const fp = [grpTypeCd, grpTypeCd, keyword || null, keyword ? `%${keyword}%` : null, includeDeleted];
  const [rows, cnt] = await Promise.all([
    query(Q.Query_W_Dawon_MBR_GRP_LST_510000_000001, [...fp, String(size), offset(page, size)]),
    query(Q.Query_W_Dawon_MBR_GRP_LST_510000_000002, fp),
  ]);
  return {
    page,
    size,
    totalCnt: Number(cnt[0]?.totalCnt ?? 0),
    groups: rows.map((r) => ({
      grpId: r.grpId,
      grpNm: r.grpNm,
      grpTypeCd: r.grpTypeCd,
      grpDesc: r.grpDesc,
      ownerUserNm: r.ownerUserNm,
      ownerJoinStsCd: r.ownerJoinStsCd,
      mbrCnt: Number(r.mbrCnt ?? 0),
      reqCnt: Number(r.reqCnt ?? 0),
      delYn: r.delYn,
      regDt: r.regDt,
    })),
  };
}

/** 3.2 그룹별 회원 */
export async function getGroupMembers({ auth, grpId, includeDeleted }) {
  assertStaff(auth);
  const rows = await query(Q.Query_W_Dawon_MBR_GRP_LST_510000_000003, [grpId, includeDeleted]);
  if (!rows.length) throw new AppError(CODE.NOT_FOUND, '그룹을 찾을 수 없습니다.');
  return {
    grpId,
    members: rows.map((r) => ({
      userId: r.userId,
      userNm: r.userNm,
      mbrAliasNm: r.mbrAliasNm,
      grpRoleCd: r.grpRoleCd,
      joinStsCd: r.joinStsCd,
      delYn: r.delYn,
      userStsCd: r.userStsCd,
      userRoleCd: r.userRoleCd,
      userTypeCd: r.userTypeCd,
      mobileNoMasked: maskEncrypted(r.mobileEnc, 'MOBILE'),
      emailMasked: maskEncrypted(r.emailEnc, 'EMAIL'),
      joinDt: r.joinDt,
      acceptDt: r.acceptDt,
    })),
  };
}

function toUser(r) {
  return {
    userId: r.userId,
    userNm: r.userNm,
    nickNm: r.nickNm,
    mobileNoMasked: maskEncrypted(r.mobileEnc, 'MOBILE'),
    emailMasked: maskEncrypted(r.emailEnc, 'EMAIL'),
    userStsCd: r.userStsCd,
    userRoleCd: r.userRoleCd,
    userTypeCd: r.userTypeCd,
    delYn: r.delYn,
    grpCnt: Number(r.grpCnt ?? 0),
    lastLoginDt: r.lastLoginDt,
    regDt: r.regDt,
  };
}

/** 3.3 전체 회원 목록 (키워드 = 이름 부분 일치만) */
export async function getUsers({ auth, userStsCd, userRoleCd, userTypeCd, keyword, includeDeleted, page, size }) {
  assertStaff(auth);
  const fp = [userStsCd, userStsCd, userRoleCd, userRoleCd, userTypeCd, userTypeCd,
    keyword || null, keyword ? `%${keyword}%` : null, includeDeleted];
  const [rows, cnt] = await Promise.all([
    query(Q.Query_W_Dawon_MBR_GRP_LST_510000_000004, [...fp, String(size), offset(page, size)]),
    query(Q.Query_W_Dawon_MBR_GRP_LST_510000_000005, fp),
  ]);
  return { page, size, totalCnt: Number(cnt[0]?.totalCnt ?? 0), users: rows.map(toUser) };
}

/** 3.4 연락처 완전 일치 검색 (요청 본문으로만) */
export async function searchUsers({ auth, email, mobileNo }) {
  assertStaff(auth);
  const eh = email ? emailHash(email) : null;
  const mh = mobileNo ? mobileHash(mobileNo) : null;
  const rows = await query(Q.Query_W_Dawon_MBR_GRP_LST_510000_000006, [eh, eh, mh, mh]);
  return { totalCnt: rows.length, users: rows.map(toUser) };
}
