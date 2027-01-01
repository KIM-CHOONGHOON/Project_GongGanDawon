// Service_W_Dawon_MBR_INV_LST_020100 — 받은 초대·소속 수락 (WEB 일반 사용자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_MBR_INV_LST_020100 (받은 초대·소속 수락).md §3
// 자기 Query 파일만 호출합니다. 본인에게 온 요청만 다루고, 수락·거절은 한 트랜잭션입니다.
// 소켓: 요청한 사람에게 notice:new 를 커밋 뒤 발신합니다(2027-01-01, D-60).
// 2027-01-01 D-53: 배송 분리로 업체 구성원·거래처 직원 요청을 빼고 그룹 가입 요청만 다룹니다.
import { query, withTransaction } from '../../../../../common/db.js';
import { nextId } from '../../../../../common/idGenerator.js';
import { AppError, CODE } from '../../../../../common/response.js';
import * as Q from '../../../../../queries/web/user/dawon/mbr/Query_W_Dawon_MBR_INV_LST_020100.js';
import { emitNotices } from '../../../../../socket/socketServer.js';

const ROLE_NM = { OWNER: '그룹장', ADMIN: '관리자', MEMBER: '회원' };

/** 3.1 받은 그룹 가입 요청 목록 — 요청 일시 내림차순, 최대 100건 */
export async function getList({ auth, tabCd }) {
  const rows = await query(Q.Query_W_Dawon_MBR_INV_LST_020100_000001, [auth.userId, tabCd, tabCd]);
  const list = rows
    .map((r) => ({
      refTypeCd: r.refTypeCd,
      refId: r.refId,
      refNm: r.refNm,
      roleCd: r.roleCd,
      joinStsCd: r.joinStsCd,
      reqUserNm: r.reqUserNm,
      reqDt: r.reqDt,
      acceptDt: r.acceptDt,
    }));
  return { tabCd, list };
}

/** 3.2 수락 대기 건수 */
export async function getCount({ auth }) {
  const [row] = await query(Q.Query_W_Dawon_MBR_INV_LST_020100_000004, [auth.userId]);
  return { pendingCnt: Number(row?.pendingCnt ?? 0) };
}

/** 3.3 수락·거절 — refTypeCd: GROUP, actionCd: ACCEPT|REJECT */
export async function decide({ auth, refTypeCd, refId, actionCd }) {
  const notices = [];
  const result = await withTransaction(async (tx) => {
    // 1) 본인 행 잠금 — 없거나 다른 회원의 요청이면 4040, 처리된 요청 4090
    const [row] = await tx.query(Q.Query_W_Dawon_MBR_INV_LST_020100_000005, [refId, auth.userId]);
    if (!row) throw new AppError(CODE.NOT_FOUND, '요청을 찾을 수 없습니다.');
    if (row.joinStsCd !== 'REQUESTED') throw new AppError(CODE.CONFLICT, '이미 처리된 요청입니다.', { detailCd: 'ALREADY_DONE' });

    // 2) 상태 갱신
    const joinStsCd = actionCd === 'ACCEPT' ? 'ACCEPTED' : 'REJECTED';
    await tx.query(Q.Query_W_Dawon_MBR_INV_LST_020100_000006, [joinStsCd, joinStsCd, auth.userId, refId, auth.userId]);

    // 3) 요청자 알림 (요청자가 본인·시스템이면 생략)
    const roleNm = ROLE_NM[row.roleCd] ?? row.roleCd;
    if (row.reqUserId && /^\d{15}$/.test(row.reqUserId) && row.reqUserId !== auth.userId) {
      const noticeId = await nextId(tx, 'TB_NOTICE_MSG');
      const who = row.myNm ?? '회원';
      const noticeTitle = actionCd === 'ACCEPT' ? `${who}님이 소속 요청을 수락했어요` : `${who}님이 소속 요청을 거절했어요`;
      await tx.query(Q.Query_W_Dawon_MBR_INV_LST_020100_000014, [
        noticeId, row.reqUserId, 'SYSTEM',
        noticeTitle,
        `그룹 "${row.refNm}" ${roleNm} 요청`,
        refId, auth.userId, auth.userId,
      ]);
      notices.push({ userId: row.reqUserId, noticeId, noticeTitle });
    }
    return { refTypeCd, refId, refNm: row.refNm, roleCd: row.roleCd, joinStsCd };
  });
  emitNotices(notices);
  return result;
}
