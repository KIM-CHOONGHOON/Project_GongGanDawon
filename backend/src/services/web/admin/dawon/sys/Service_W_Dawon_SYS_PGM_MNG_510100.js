// Service_W_Dawon_SYS_PGM_MNG_510100 — 회원별 권한 예외 관리 (WEB 관리자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_SYS_PGM_MNG_510100 (회원별 권한 예외 관리).md §3
// 자기 Query 파일만 호출합니다. 연락처는 common/crypto.js 로 해시·마스킹만 합니다(원문 응답·로그 금지).
// 소켓: 커밋 뒤 대상 회원에게 auth:pgm-changed(메뉴 새로 받기)와 notice:new (2027-01-01, D-60). 권한은 요청마다 DB 로 판정합니다.
import { query, withTransaction } from '../../../../../common/db.js';
import { nextId } from '../../../../../common/idGenerator.js';
import { emailHash, maskEncrypted, mobileHash, normalizeMobile } from '../../../../../common/crypto.js';
import { AppError, CODE } from '../../../../../common/response.js';
import * as Q from '../../../../../queries/web/admin/dawon/sys/Query_W_Dawon_SYS_PGM_MNG_510100.js';
import { emitNotices, emitPgmChanged } from '../../../../../socket/socketServer.js';

function assertStaff(auth) {
  if (auth?.userTypeCd !== 'STAFF') {
    throw new AppError(CODE.FORBIDDEN, '공간다원 직원만 사용할 수 있습니다.', { detailCd: 'STAFF_ONLY' });
  }
}

/** 3.1 회원 검색 */
export async function searchUsers({ auth, keyword, email, mobile, userTypeCd, userStsCd, page, size }) {
  assertStaff(auth);
  const eh = email ? emailHash(email) : null;
  const mh = mobile ? mobileHash(normalizeMobile(mobile)) : null;
  const fp = [
    keyword || null, keyword ? `%${keyword}%` : null, eh, eh, mh, mh,
    userTypeCd, userTypeCd, userStsCd, userStsCd,
  ];
  const [rows, cnt] = await Promise.all([
    query(Q.Query_W_Dawon_SYS_PGM_MNG_510100_000001, [...fp, String(size), String((page - 1) * size)]),
    query(Q.Query_W_Dawon_SYS_PGM_MNG_510100_000002, fp),
  ]);
  return {
    page,
    size,
    totalCnt: Number(cnt[0]?.totalCnt ?? 0),
    list: rows.map((r) => ({
      userId: r.userId,
      userNm: r.userNm,
      emailMasked: maskEncrypted(r.emailEnc, 'EMAIL'),
      mobileMasked: maskEncrypted(r.mobileEnc, 'MOBILE'),
      userTypeCd: r.userTypeCd,
      userRoleCd: r.userRoleCd,
      userStsCd: r.userStsCd,
      exceptionCnt: Number(r.exceptionCnt),
    })),
  };
}

/** 판정 규칙 (requirePgmAuth 와 같음): DENY 우선 → ALLOW 있으면 허용 → 없으면 차단 */
function judge(typeAuth, userAuth) {
  const effects = [typeAuth, userAuth].filter(Boolean);
  if (!effects.length || effects.includes('DENY') || !effects.includes('ALLOW')) return 'DENY';
  return 'ALLOW';
}

async function buildEffective(run, user) {
  const [base, exceptions] = await Promise.all([
    run(Q.Query_W_Dawon_SYS_PGM_MNG_510100_000004, [user.userTypeCd]),
    run(Q.Query_W_Dawon_SYS_PGM_MNG_510100_000005, [user.userId]),
  ]);
  const valid = new Map(exceptions.filter((e) => e.stsCd === 'VALID').map((e) => [e.pgmId, e.authEffectCd]));
  const effective = base.map((b) => {
    const userAuth = valid.get(b.pgmId) || null;
    return {
      pgmId: b.pgmId,
      pgmNm: b.pgmNm,
      channelCd: b.channelCd,
      pgmAreaCd: b.pgmAreaCd,
      typeAuth: b.typeAuth || 'NONE',
      userAuth: userAuth || 'NONE',
      result: judge(b.typeAuth, userAuth),
    };
  });
  return { effective, exceptions };
}

/** 3.2 회원 실제 적용 권한 */
export async function getUserAuth({ auth, userId }) {
  assertStaff(auth);
  // 회원 조회 Query(_000003)는 잠금 조회라 짧은 읽기 트랜잭션 안에서 씁니다
  return withTransaction(async (tx) => {
    const [user] = await tx.query(Q.Query_W_Dawon_SYS_PGM_MNG_510100_000003, [userId]);
    if (!user) throw new AppError(CODE.NOT_FOUND, '회원을 찾을 수 없습니다.');
    const { effective, exceptions } = await buildEffective(tx.query, user);
    return {
    user: { userId: user.userId, userNm: user.userNm, userTypeCd: user.userTypeCd, userRoleCd: user.userRoleCd, userStsCd: user.userStsCd },
    effective,
    exceptions,
    };
  });
}

const EFFECT_NM = { ALLOW: '허용', DENY: '차단' };

/** 3.3 예외 지정 */
export async function setException({ auth, userId, pgmId, authEffectCd, startDt, endDt, reasonCn }) {
  assertStaff(auth);
  if (userId === auth.userId && pgmId.startsWith('W_Dawon_SYS_') && authEffectCd === 'DENY') {
    throw new AppError(CODE.CONFLICT, '자기 자신의 시스템 관리 화면은 차단할 수 없습니다.', { detailCd: 'SYS_SELF_LOCK' });
  }
  const noticeTitle = '화면 사용 권한이 변경되었습니다';
  let sentId = null;
  const result = await withTransaction(async (tx) => {
    const [user] = await tx.query(Q.Query_W_Dawon_SYS_PGM_MNG_510100_000003, [userId]);
    if (!user) throw new AppError(CODE.NOT_FOUND, '회원을 찾을 수 없습니다.');
    const base = await tx.query(Q.Query_W_Dawon_SYS_PGM_MNG_510100_000004, [user.userTypeCd]);
    const screen = base.find((b) => b.pgmId === pgmId);
    if (!screen) throw new AppError(CODE.BAD_REQUEST, '사용 중인 화면이 아닙니다.', { detailCd: 'PGM_NOT_FOUND' });

    await tx.query(Q.Query_W_Dawon_SYS_PGM_MNG_510100_000006,
      [userId, pgmId, authEffectCd, startDt, endDt, reasonCn, auth.userId, auth.userId]);

    const period = startDt || endDt ? ` (기간 ${startDt || '즉시'} ~ ${endDt || '제한 없음'})` : '';
    const noticeId = await nextId(tx, 'TB_NOTICE_MSG');
    sentId = noticeId;
    await tx.query(Q.Query_W_Dawon_SYS_PGM_MNG_510100_000008, [
      noticeId, userId, noticeTitle,
      `${screen.pgmNm} 화면: ${EFFECT_NM[authEffectCd]}${period}\n사유: ${reasonCn}`.slice(0, 1000),
      auth.userId, auth.userId,
    ]);

    const { effective } = await buildEffective(tx.query, user);
    return { effective: effective.find((e) => e.pgmId === pgmId) };
  });
  emitPgmChanged({ userIds: [userId] });
  emitNotices([{ userId, noticeId: sentId, noticeTitle }]);
  return result;
}

/** 3.4 예외 해제 */
export async function removeExceptions({ auth, userId, pgmIds, reasonCn }) {
  assertStaff(auth);
  const noticeTitle = '화면 사용 권한 예외가 해제되었습니다';
  let sentId = null;
  const result = await withTransaction(async (tx) => {
    const [user] = await tx.query(Q.Query_W_Dawon_SYS_PGM_MNG_510100_000003, [userId]);
    if (!user) throw new AppError(CODE.NOT_FOUND, '회원을 찾을 수 없습니다.');
    const res = await tx.query(Q.Query_W_Dawon_SYS_PGM_MNG_510100_000007, [auth.userId, userId, JSON.stringify(pgmIds)]);
    const removedCnt = Number(res.affectedRows ?? 0);
    if (removedCnt === 0) throw new AppError(CODE.CONFLICT, '해제할 예외가 없습니다(이미 해제됨).', { detailCd: 'NOTHING_TO_REMOVE' });
    const noticeId = await nextId(tx, 'TB_NOTICE_MSG');
    sentId = noticeId;
    await tx.query(Q.Query_W_Dawon_SYS_PGM_MNG_510100_000008, [
      noticeId, userId, noticeTitle,
      `예외 ${removedCnt}건 해제 — 회원 구분 기본 권한을 따릅니다.\n사유: ${reasonCn}`.slice(0, 1000),
      auth.userId, auth.userId,
    ]);
    return { removedCnt };
  });
  emitPgmChanged({ userIds: [userId] });
  emitNotices([{ userId, noticeId: sentId, noticeTitle }]);
  return result;
}

/** 지금 시각 (KST) 'YYYY-MM-DD HH:mm:ss' — 기간 검증용 */
export function nowKstIso() {
  return new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 19).replace('T', ' ');
}
