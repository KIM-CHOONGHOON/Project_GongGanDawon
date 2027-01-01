// Service_W_Dawon_SYS_PGM_MNG_510000 — 회원 구분별 화면 권한 관리 (WEB 관리자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_SYS_PGM_MNG_510000 (회원 구분별 화면 권한 관리).md §3
// 자기 Query 파일만 호출합니다. 변경은 트랜잭션으로 묶습니다.
// 소켓: 커밋 뒤 대상 구분 전체에 auth:pgm-changed(메뉴 새로 받기), 다른 직원 관리자에게 notice:new (2027-01-01, D-60). 권한은 요청마다 DB 로 판정합니다.
import { query, withTransaction } from '../../../../../common/db.js';
import { nextId } from '../../../../../common/idGenerator.js';
import { AppError, CODE } from '../../../../../common/response.js';
import * as Q from '../../../../../queries/web/admin/dawon/sys/Query_W_Dawon_SYS_PGM_MNG_510000.js';
import { emitNotices, emitPgmChanged } from '../../../../../socket/socketServer.js';

export const USER_TYPES = ['GENERAL', 'STAFF', 'PLATFORM_PARTNER'];
const TYPE_NM = { GENERAL: '일반 회원', STAFF: '공간다원 직원', PLATFORM_PARTNER: '플랫폼 거래처' };

/** Service 재확인 — 공간다원 직원만 (MD §3 공통) */
function assertStaff(auth) {
  if (auth?.userTypeCd !== 'STAFF') {
    throw new AppError(CODE.FORBIDDEN, '공간다원 직원만 사용할 수 있습니다.', { detailCd: 'STAFF_ONLY' });
  }
}

function filterParams(f) {
  const kw = f.keyword ? `%${f.keyword}%` : null;
  return [
    f.channelCd, f.channelCd, f.areaCd, f.areaCd, f.lrgCd, f.lrgCd,
    f.keyword || null, kw, kw, f.unassignedYn === 'Y' ? 'Y' : 'N',
  ];
}

/** 3.1 화면 권한 목록 */
export async function getList({ auth, filter, page, size }) {
  assertStaff(auth);
  const fp = filterParams(filter);
  const [rows, cntRows, unRows] = await Promise.all([
    query(Q.Query_W_Dawon_SYS_PGM_MNG_510000_000001, [...fp, String(size), String((page - 1) * size)]),
    query(Q.Query_W_Dawon_SYS_PGM_MNG_510000_000002, fp),
    query(Q.Query_W_Dawon_SYS_PGM_MNG_510000_000005),
  ]);
  return {
    page,
    size,
    totalCnt: Number(cntRows[0]?.totalCnt ?? 0),
    unassignedCnt: Number(unRows[0]?.unassignedCnt ?? 0),
    list: rows.map((r) => ({
      pgmId: r.pgmId,
      pgmNm: r.pgmNm,
      channelCd: r.channelCd,
      pgmAreaCd: r.pgmAreaCd,
      lrgCd: r.lrgCd,
      pgmStsCd: r.pgmStsCd,
      auth: {
        GENERAL: r.generalAuth || 'NONE',
        STAFF: r.staffAuth || 'NONE',
        PLATFORM_PARTNER: r.partnerAuth || 'NONE',
      },
    })),
  };
}

/** 3.2 구분별 권한 일괄 변경 — items: [{ pgmId, authEffectCd, useYn }] (Route 에서 형식 검증) */
export async function updateAuth({ auth, userTypeCd, items, reasonCn }) {
  assertStaff(auth);
  // 자기 잠금 방지 — 직원의 시스템 관리 화면은 차단·사용 중지 불가 (MD §1)
  const locked = items.find((it) => userTypeCd === 'STAFF' && it.pgmId.startsWith('W_Dawon_SYS_')
    && (it.authEffectCd === 'DENY' || it.useYn === 'N'));
  if (locked) {
    throw new AppError(CODE.CONFLICT, '공간다원 직원의 시스템 관리 화면 권한은 차단할 수 없습니다.', { detailCd: 'SYS_SELF_LOCK' });
  }

  const notices = [];
  const result = await withTransaction(async (tx) => {
    const ids = items.map((it) => it.pgmId);
    const current = await tx.query(Q.Query_W_Dawon_SYS_PGM_MNG_510000_000003, [userTypeCd, JSON.stringify(ids)]);
    const found = new Map(current.map((r) => [r.pgmId, r]));
    const missing = ids.filter((id) => !found.has(id));
    if (missing.length) {
      throw new AppError(CODE.BAD_REQUEST, `등록되지 않은 화면이 있습니다: ${missing.slice(0, 3).join(', ')}`, { detailCd: 'PGM_NOT_FOUND' });
    }

    let changedCnt = 0;
    for (const it of items) {
      const cur = found.get(it.pgmId);
      if (cur.authEffectCd === it.authEffectCd && cur.useYn === it.useYn) continue; // 바뀌지 않은 행은 건너뜀
      await tx.query(Q.Query_W_Dawon_SYS_PGM_MNG_510000_000004,
        [userTypeCd, it.pgmId, it.authEffectCd, it.useYn, auth.userId, auth.userId]);
      changedCnt += 1;
    }

    if (changedCnt > 0) {
      const admins = await tx.query(Q.Query_W_Dawon_SYS_PGM_MNG_510000_000006, [auth.userId]);
      const allowCnt = items.filter((it) => it.authEffectCd === 'ALLOW' && it.useYn === 'Y').length;
      const title = `[화면 권한] ${TYPE_NM[userTypeCd]} 권한 ${changedCnt}건이 변경되었습니다`;
      const cn = `허용 ${allowCnt}건 · 차단·사용 중지 ${items.length - allowCnt}건 요청, 변경 ${changedCnt}건\n사유: ${reasonCn}`.slice(0, 1000);
      for (const a of admins) {
        const noticeId = await nextId(tx, 'TB_NOTICE_MSG');
        await tx.query(Q.Query_W_Dawon_SYS_PGM_MNG_510000_000007, [noticeId, a.userId, title, cn, auth.userId, auth.userId]);
        notices.push({ userId: a.userId, noticeId, noticeTitle: title });
      }
    }
    return { changedCnt };
  });
  if (result.changedCnt > 0) emitPgmChanged({ userTypeCd });
  emitNotices(notices);
  return result;
}
