// Service_W_Dawon_MBR_FRD_REG_030100 — 친구 찾기·요청 (WEB 일반 사용자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_MBR_FRD_REG_030100 (친구 찾기·요청).md §3 · 2027-01-01 작성 (D-64)
// 자기 Query 파일만 호출합니다. 찾은 회원은 회원번호 대신 확인 토큰(common/mbr/findToken.js)으로 건넵니다.
// 상대가 나를 차단했거나 거절한 지 30일이 안 됐으면 내 쪽에만 "요청함"으로 남기고 상대에게는 알리지 않습니다(D-64).
import { query, withTransactionRetry } from '../../../../../common/db.js';
import { CODE } from '../../../../../common/response.js';
import { badInput, msg, msgError } from '../../../../../common/message.js';
import { emailHash, maskName, mobileHash } from '../../../../../common/crypto.js';
import { nextId } from '../../../../../common/idGenerator.js';
import { relationOf, requestPlan } from '../../../../../common/mbr/friendRule.js';
import { issueFindToken, readFindToken } from '../../../../../common/mbr/findToken.js';
import { emitNotices, emitToUser } from '../../../../../socket/socketServer.js';
import * as Q from '../../../../../queries/web/user/dawon/mbr/Query_W_Dawon_MBR_FRD_REG_030100.js';

const LIST_PGM_ID = 'W_Dawon_MBR_FRD_LST_030000';
const DAY_LIMIT = 50;
const WAIT_LIMIT = 200;

/** 3.1 찾기 — searchTypeCd: PHONE | EMAIL | CODE (값은 Route 에서 정리됨) */
export async function search({ auth, searchTypeCd, searchValue }) {
  const me = auth.userId;
  const [sql, key] = {
    PHONE: () => [Q.Query_W_Dawon_MBR_FRD_REG_030100_000001, mobileHash(searchValue)],
    EMAIL: () => [Q.Query_W_Dawon_MBR_FRD_REG_030100_000002, emailHash(searchValue)],
    CODE: () => [Q.Query_W_Dawon_MBR_FRD_REG_030100_000003, searchValue],
  }[searchTypeCd]();
  const [u] = await query(sql, [key]);
  if (!u) throw await msgError(CODE.NOT_FOUND, 'MBR_E_0002');
  if (u.userId === me) throw await badInput('MBR_E_0003');
  const rows = await query(Q.Query_W_Dawon_MBR_FRD_REG_030100_000005, [me, u.userId, u.userId, me]);
  const mine = rows.find((r) => r.userId === me);
  const peer = rows.find((r) => r.userId === u.userId)?.friendStsCd ?? null;
  const relationCd = relationOf(mine?.friendStsCd ?? null, peer);
  // 나를 차단한 회원은 찾을 수 없는 회원과 같게 (이미 친구·요청함으로 보이던 사이면 그대로 보임)
  if (peer === 'BLOCKED' && relationCd === 'NONE') throw await msgError(CODE.NOT_FOUND, 'MBR_E_0002');
  return {
    user: {
      dispNm: mine?.friendNickNm || u.nickNm || (relationCd === 'FRIEND' || relationCd === 'RECEIVED' ? u.userNm : maskName(u.userNm)),
      relationCd,
      findToken: issueFindToken({ useCd: 'FRIEND', byUserId: me, targetUserId: u.userId, srcCd: searchTypeCd }),
    },
  };
}

/** 요청할 상대 정하기 — 방금 찾은 회원(토큰), 같은 대화방 회원, 같은 그룹 회원 */
async function targetOf(auth, { findToken, roomId, grpId, targetUserId }) {
  if (findToken) {
    const t = readFindToken(findToken, { useCd: 'FRIEND', byUserId: auth.userId });
    if (!t) throw await badInput('MBR_E_0004');
    return t;
  }
  const [r] = roomId
    ? await query(Q.Query_W_Dawon_MBR_FRD_REG_030100_000015, [targetUserId, roomId, auth.userId])
    : await query(Q.Query_W_Dawon_MBR_FRD_REG_030100_000016, [targetUserId, grpId, auth.userId]);
  if (Number(r.cnt) !== 1) throw await msgError(CODE.FORBIDDEN, 'MBR_E_0014');
  return { targetUserId, srcCd: roomId ? 'ROOM' : 'GROUP' };
}

/** 3.3 친구 요청 → { friendStsCd: REQUESTED | ACCEPTED } */
export async function request({ auth, reqMsg, ...who }) {
  const me = auth.userId;
  const { targetUserId, srcCd } = await targetOf(auth, who);
  if (targetUserId === me) throw await badInput('MBR_E_0003');
  const r = await withTransactionRetry(async (tx) => {
    const users = await tx.query(Q.Query_W_Dawon_MBR_FRD_REG_030100_000014, [me, targetUserId]);
    const target = users.find((u) => u.userId === targetUserId);
    if (target?.userStsCd !== 'ACTIVE' || target.delYn !== 'N') throw await msgError(CODE.NOT_FOUND, 'MBR_E_0002');
    const [mine] = await tx.query(Q.Query_W_Dawon_MBR_FRD_REG_030100_000007, [me]);
    const rows = await tx.query(Q.Query_W_Dawon_MBR_FRD_REG_030100_000008, [me, targetUserId, targetUserId, me]);
    const my = rows.find((x) => x.userId === me);
    const peer = rows.find((x) => x.userId === targetUserId);
    const live = (x) => (x?.delYn === 'N' ? x.friendStsCd : null);
    const plan = requestPlan(live(my), live(peer), { rejectExpired: Boolean(Number(peer?.over30dYn ?? 0)) });
    if (plan === 'BLOCKED') throw await msgError(CODE.CONFLICT, 'MBR_E_0010');
    if (plan === 'FRIEND') throw await msgError(CODE.CONFLICT, 'MBR_E_0008');
    if (plan === 'REQUESTED') throw await msgError(CODE.CONFLICT, 'MBR_E_0009');

    const notices = [];
    const notify = async (noticeTitle, noticeCn) => {
      const noticeId = await nextId(tx, 'TB_NOTICE_MSG');
      await tx.query(Q.Query_W_Dawon_MBR_FRD_REG_030100_000011, [noticeId, targetUserId, noticeTitle, noticeCn, LIST_PGM_ID, me, me]);
      notices.push({ userId: targetUserId, noticeId, noticeTitle });
    };
    if (plan === 'ACCEPT') { // 상대가 먼저 요청해 둠 → 바로 친구
      if (!my) await tx.query(Q.Query_W_Dawon_MBR_FRD_REG_030100_000009, [me, targetUserId, 'RECEIVED', srcCd, null, me, me]);
      await tx.query(Q.Query_W_Dawon_MBR_FRD_REG_030100_000010, [me, me, targetUserId, targetUserId, me]);
      await notify(await msg('MBR_I_0003', mine.dispNm), null);
      return { plan, notices };
    }
    if (mine.limitDt) throw await msgError(CODE.FORBIDDEN, 'MBR_E_0005', [String(mine.limitDt).slice(0, 16)]);
    const [c] = await tx.query(Q.Query_W_Dawon_MBR_FRD_REG_030100_000006, [me]);
    if (Number(c.todayCnt) >= DAY_LIMIT) throw await badInput('MBR_E_0006');
    if (Number(c.waitCnt) >= WAIT_LIMIT) throw await badInput('MBR_E_0007');
    await tx.query(Q.Query_W_Dawon_MBR_FRD_REG_030100_000009, [me, targetUserId, 'REQUESTED', srcCd, reqMsg, me, me]);
    if (plan === 'SEND') {
      await tx.query(Q.Query_W_Dawon_MBR_FRD_REG_030100_000009, [targetUserId, me, 'RECEIVED', srcCd, reqMsg, me, me]);
      // 취소했다가 24시간 안에 다시 보낸 요청은 목록에만 나타나고 알림은 다시 보내지 않음
      const again = my?.delYn === 'Y' && my.friendStsCd === 'REQUESTED' && Number(my.req24hYn) === 1;
      if (!again) await notify(await msg('MBR_I_0002', mine.dispNm), reqMsg);
    }
    return { plan, notices };
  });
  if (r.plan === 'ACCEPT') {
    emitToUser(targetUserId, 'friend:accepted', { userId: me });
    emitToUser(me, 'friend:accepted', { userId: targetUserId });
  } else {
    if (r.plan === 'SEND') emitToUser(targetUserId, 'friend:requested', {});
    emitToUser(me, 'friend:changed', { userId: targetUserId });
  }
  emitNotices(r.notices);
  return { friendStsCd: r.plan === 'ACCEPT' ? 'ACCEPTED' : 'REQUESTED' };
}

/** 3.4 내 친구 코드·찾기 설정 */
export async function getMe({ auth }) {
  const [me] = await query(Q.Query_W_Dawon_MBR_FRD_REG_030100_000012, [auth.userId]);
  return me;
}

/** 3.5 번호로 나를 찾기 설정 */
export async function saveMe({ auth, phoneSearchYn }) {
  await query(Q.Query_W_Dawon_MBR_FRD_REG_030100_000013, [phoneSearchYn, auth.userId, auth.userId]);
  return { phoneSearchYn };
}
