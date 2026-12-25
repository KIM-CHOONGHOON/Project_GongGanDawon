// Service_W_Dawon_MBR_INV_LST_020100 — 받은 초대·소속 수락 (WEB 일반 사용자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_MBR_INV_LST_020100 (받은 초대·소속 수락).md §3
// 자기 Query 파일만 호출합니다. 본인에게 온 요청만 다루고, 수락·거절은 한 트랜잭션입니다.
// 소켓 room:created·message:new·notice:new 발신은 소켓 서버 구현 때 추가합니다(화면은 처리 후 목록을 다시 받음).
import { query, withTransaction } from '../../../../../common/db.js';
import { nextId } from '../../../../../common/idGenerator.js';
import { AppError, CODE } from '../../../../../common/response.js';
import * as Q from '../../../../../queries/web/user/dawon/mbr/Query_W_Dawon_MBR_INV_LST_020100.js';

const TYPE_NM = { GROUP: '그룹', COMPANY: '업체', PARTNER: '거래처' };
const ROLE_NM = {
  GROUP: { OWNER: '그룹장', ADMIN: '관리자', MEMBER: '회원' },
  COMPANY: { OWNER: '사장', MANAGER: '관리자', DRIVER: '기사' },
  PARTNER: { OWNER: '대표', STAFF: '직원' },
};

/** 3.1 받은 요청 목록 — 세 유형을 합쳐 요청 일시 내림차순, 최대 100건 */
export async function getList({ auth, tabCd }) {
  const p = [auth.userId, tabCd, tabCd];
  const [groups, companies, partners] = await Promise.all([
    query(Q.Query_W_Dawon_MBR_INV_LST_020100_000001, p),
    query(Q.Query_W_Dawon_MBR_INV_LST_020100_000002, p),
    query(Q.Query_W_Dawon_MBR_INV_LST_020100_000003, p),
  ]);
  const list = [...groups, ...companies, ...partners]
    .sort((a, b) => String(b.reqDt).localeCompare(String(a.reqDt)))
    .slice(0, 100)
    .map((r) => ({
      refTypeCd: r.refTypeCd,
      refId: r.refId,
      refNm: r.refNm,
      companyNm: r.companyNm,
      roleCd: r.roleCd,
      joinStsCd: r.joinStsCd,
      reqUserNm: r.reqUserNm,
      reqDt: r.reqDt,
      acceptDt: r.acceptDt,
      companyStsCd: r.companyStsCd,
    }));
  return { tabCd, list };
}

/** 3.2 수락 대기 건수 */
export async function getCount({ auth }) {
  const [row] = await query(Q.Query_W_Dawon_MBR_INV_LST_020100_000004, [auth.userId, auth.userId, auth.userId]);
  return { pendingCnt: Number(row?.pendingCnt ?? 0) };
}

const LOCK = {
  GROUP: Q.Query_W_Dawon_MBR_INV_LST_020100_000005,
  COMPANY: Q.Query_W_Dawon_MBR_INV_LST_020100_000007,
  PARTNER: Q.Query_W_Dawon_MBR_INV_LST_020100_000009,
};

/** 3.3 수락·거절 — refTypeCd: GROUP|COMPANY|PARTNER, actionCd: ACCEPT|REJECT */
export async function decide({ auth, refTypeCd, refId, actionCd }) {
  return withTransaction(async (tx) => {
    // 1) 본인 행 잠금 — 없거나 다른 회원의 요청이면 4040, 처리된 요청 4090, 정지 업체 4090
    const [row] = await tx.query(LOCK[refTypeCd], [refId, auth.userId]);
    if (!row) throw new AppError(CODE.NOT_FOUND, '요청을 찾을 수 없습니다.');
    if (row.joinStsCd !== 'REQUESTED') throw new AppError(CODE.CONFLICT, '이미 처리된 요청입니다.', { detailCd: 'ALREADY_DONE' });
    if (actionCd === 'ACCEPT' && row.companyStsCd === 'SUSPENDED') {
      throw new AppError(CODE.CONFLICT, '정지된 업체의 요청은 수락할 수 없습니다.', { detailCd: 'COMPANY_SUSPENDED' });
    }

    // 2) 상태 갱신
    const joinStsCd = actionCd === 'ACCEPT' ? 'ACCEPTED' : 'REJECTED';
    if (refTypeCd === 'GROUP') {
      await tx.query(Q.Query_W_Dawon_MBR_INV_LST_020100_000006, [joinStsCd, joinStsCd, auth.userId, refId, auth.userId]);
    } else {
      const upd = refTypeCd === 'COMPANY' ? Q.Query_W_Dawon_MBR_INV_LST_020100_000008 : Q.Query_W_Dawon_MBR_INV_LST_020100_000010;
      await tx.query(upd, [joinStsCd, joinStsCd, joinStsCd, auth.userId, refId, auth.userId]);
    }

    // 3) 업체·거래처 수락 → 업무 방 자동 참여 + 입장 메시지 (그룹은 자동 입장하지 않음)
    let roomId = null;
    if (actionCd === 'ACCEPT' && refTypeCd !== 'GROUP' && row.roomId) {
      roomId = row.roomId;
      await tx.query(Q.Query_W_Dawon_MBR_INV_LST_020100_000011, [roomId, auth.userId, auth.userId, auth.userId]);
      const msgId = await nextId(tx, 'TB_CHAT_MSG');
      await tx.query(Q.Query_W_Dawon_MBR_INV_LST_020100_000012,
        [msgId, roomId, auth.userId, `${row.myNm ?? '새 구성원'}님이 들어왔습니다.`, auth.userId, auth.userId]);
      await tx.query(Q.Query_W_Dawon_MBR_INV_LST_020100_000013, [msgId, auth.userId, roomId]);
    }

    // 4) 요청자 알림 (요청자가 본인·시스템이면 생략)
    const roleNm = ROLE_NM[refTypeCd][row.roleCd] ?? row.roleCd;
    if (row.reqUserId && /^\d{15}$/.test(row.reqUserId) && row.reqUserId !== auth.userId) {
      const noticeId = await nextId(tx, 'TB_NOTICE_MSG');
      const who = row.myNm ?? '회원';
      await tx.query(Q.Query_W_Dawon_MBR_INV_LST_020100_000014, [
        noticeId, row.reqUserId, refTypeCd === 'GROUP' ? 'SYSTEM' : 'DLV',
        actionCd === 'ACCEPT' ? `${who}님이 소속 요청을 수락했어요` : `${who}님이 소속 요청을 거절했어요`,
        `${TYPE_NM[refTypeCd]} "${row.refNm}" ${roleNm} 요청`,
        refId, auth.userId, auth.userId,
      ]);
    }
    return { refTypeCd, refId, refNm: row.refNm, roleCd: row.roleCd, joinStsCd, roomId };
  });
}
