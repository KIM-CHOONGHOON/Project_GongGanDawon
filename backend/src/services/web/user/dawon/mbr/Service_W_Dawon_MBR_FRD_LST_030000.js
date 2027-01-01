// Service_W_Dawon_MBR_FRD_LST_030000 — 친구 목록 (WEB 일반 사용자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_MBR_FRD_LST_030000 (친구 목록).md §3 · 2027-01-01 작성 (D-64)
// 자기 Query 파일만 호출합니다. 상태가 바뀌는 규칙은 common/mbr/friendRule.js 에만 있고, 소켓 발신은 커밋 뒤에 합니다.
// 상대가 나를 차단·거절한 사실은 응답에 넣지 않습니다.
import { query, withTransactionRetry } from '../../../../../common/db.js';
import { CODE } from '../../../../../common/response.js';
import { badInput, msg, msgError } from '../../../../../common/message.js';
import { codeNamer, codesOf } from '../../../../../common/code.js';
import { maskName } from '../../../../../common/crypto.js';
import { nextId } from '../../../../../common/idGenerator.js';
import { changePlan, relationOf } from '../../../../../common/mbr/friendRule.js';
import { emitNotices, emitToUser } from '../../../../../socket/socketServer.js';
import * as Q from '../../../../../queries/web/user/dawon/mbr/Query_W_Dawon_MBR_FRD_LST_030000.js';

const PGM_ID = 'W_Dawon_MBR_FRD_LST_030000';
const TAB = { FRIEND: ['ACCEPTED', 'FRIEND'], RECEIVED: ['RECEIVED', 'RECEIVED'], SENT: ['REQUESTED', 'REQUESTED'], BLOCKED: ['BLOCKED', 'BLOCKED'] };

/** 대화명이 없을 때 실명을 보여도 되는 관계 — 친구였거나 상대가 먼저 요청한 경우. 그 밖에는 이름을 가림 (D-32·D-64) */
const dispNmOf = (r, tabCd) => r.friendNickNm ?? r.nickNm ?? (tabCd === 'FRIEND' || tabCd === 'RECEIVED' || r.acceptDt ? r.userNm : maskName(r.userNm));

/** 3.1 탭별 목록 */
export async function getList({ auth, tabCd }) {
  const [stsCd, relCd] = TAB[tabCd];
  const [rows, count, srcNm, reasons] = await Promise.all([
    query(Q.Query_W_Dawon_MBR_FRD_LST_030000_000001, [auth.userId, stsCd]),
    getCount({ auth }),
    codeNamer('FRIEND_SRC'),
    codesOf('REPORT_REASON'),
  ]);
  const list = rows.filter((r) => relationOf(r.myStsCd, r.peerStsCd) === relCd).map((r) => ({
    friendUserId: r.friendUserId, // 화면에는 표시하지 않음
    dispNm: dispNmOf(r, tabCd),
    nickNm: r.nickNm ?? (tabCd === 'FRIEND' ? r.userNm : null),
    friendNickNm: r.friendNickNm,
    friendSrcNm: srcNm(r.friendSrcCd),
    reqMsg: tabCd === 'RECEIVED' || tabCd === 'SENT' ? r.reqMsg : null,
    reqDt: r.reqDt,
    acceptDt: r.acceptDt,
    favoriteYn: r.favoriteYn,
    hideYn: r.hideYn,
  }));
  if (tabCd === 'FRIEND') list.sort((a, b) => b.favoriteYn.localeCompare(a.favoriteYn) || a.dispNm.localeCompare(b.dispNm, 'ko'));
  return { tabCd, ...count, reasons, list };
}

/** 3.2 받은 요청 건수 — 친구 요청과 그룹 가입 요청 */
export async function getCount({ auth }) {
  const [r] = await query(Q.Query_W_Dawon_MBR_FRD_LST_030000_000005, [auth.userId, auth.userId]);
  return { receivedCnt: Number(r.receivedCnt), groupCnt: Number(r.groupCnt) };
}

async function lockPair(tx, me, friendUserId) {
  const rows = await tx.query(Q.Query_W_Dawon_MBR_FRD_LST_030000_000006, [me, friendUserId, friendUserId, me]);
  const of = (id) => rows.find((r) => r.userId === id)?.friendStsCd ?? null;
  return { my: of(me), peer: of(friendUserId) };
}

/** 3.3 관계 변경 — ACCEPT | REJECT | CANCEL | DELETE | BLOCK | UNBLOCK */
export async function change({ auth, friendUserId, actionCd }) {
  const me = auth.userId;
  const r = await withTransactionRetry(async (tx) => {
    const [mine] = await tx.query(Q.Query_W_Dawon_MBR_FRD_LST_030000_000014, [me]);
    const { my, peer } = await lockPair(tx, me, friendUserId);
    const plan = changePlan(actionCd, my, peer);
    if (!plan) throw await msgError(CODE.CONFLICT, 'MBR_E_0011');
    const notices = [];
    if (actionCd === 'ACCEPT') {
      await tx.query(Q.Query_W_Dawon_MBR_FRD_LST_030000_000007, [me, me, friendUserId, friendUserId, me]);
      const noticeId = await nextId(tx, 'TB_NOTICE_MSG');
      const noticeTitle = await msg('MBR_I_0003', mine.dispNm);
      await tx.query(Q.Query_W_Dawon_MBR_FRD_LST_030000_000012, [noticeId, friendUserId, noticeTitle, PGM_ID, me, me]);
      notices.push({ userId: friendUserId, noticeId, noticeTitle });
    } else {
      if (plan.my === 'DEL') await tx.query(Q.Query_W_Dawon_MBR_FRD_LST_030000_000009, [me, me, friendUserId]);
      else await tx.query(Q.Query_W_Dawon_MBR_FRD_LST_030000_000008, [plan.my, me, me, friendUserId]);
      if (plan.peer === 'DEL') await tx.query(Q.Query_W_Dawon_MBR_FRD_LST_030000_000009, [me, friendUserId, me]);
    }
    return { peer, plan, notices };
  });
  if (actionCd === 'ACCEPT') {
    emitToUser(friendUserId, 'friend:accepted', { userId: me });
    emitToUser(me, 'friend:accepted', { userId: friendUserId });
  } else {
    emitToUser(me, 'friend:changed', { userId: friendUserId }); // 내 다른 탭·기기
    if (r.plan.peer === 'DEL') emitToUser(friendUserId, 'friend:removed', { userId: me });
  }
  emitNotices(r.notices);
  return { actionCd };
}

/** 3.4 내 설정 — 별명·즐겨찾기·숨김 (친구일 때만) */
export async function saveSetting({ auth, friendUserId, friendNickNm, favoriteYn, hideYn }) {
  const me = auth.userId;
  await withTransactionRetry(async (tx) => {
    const { my, peer } = await lockPair(tx, me, friendUserId);
    if (relationOf(my, peer) !== 'FRIEND') throw await msgError(CODE.CONFLICT, 'MBR_E_0011');
    await tx.query(Q.Query_W_Dawon_MBR_FRD_LST_030000_000010, [friendNickNm, favoriteYn, hideYn, me, me, friendUserId]);
  });
  return { friendNickNm, favoriteYn, hideYn };
}

/** 3.5 신고 — 관계가 있는 회원만, 같은 회원 24시간 1번, 하루 10건 */
export async function report({ auth, friendUserId, reportReasonCd, reportCn }) {
  const me = auth.userId;
  if (!(await codesOf('REPORT_REASON')).some((c) => c.dtlCd === reportReasonCd)) throw await badInput('COM_E_0003', '신고 사유');
  const notices = await withTransactionRetry(async (tx) => {
    await tx.query(Q.Query_W_Dawon_MBR_FRD_LST_030000_000014, [me]);
    if (!(await lockPair(tx, me, friendUserId)).my) throw await msgError(CODE.CONFLICT, 'MBR_E_0011');
    const [c] = await tx.query(Q.Query_W_Dawon_MBR_FRD_LST_030000_000013, [friendUserId, me]);
    if (Number(c.sameCnt) > 0) throw await badInput('MBR_E_0012');
    if (Number(c.todayCnt) >= 10) throw await badInput('MBR_E_0013');
    await tx.query(Q.Query_W_Dawon_MBR_FRD_LST_030000_000011, [await nextId(tx, 'TB_USER_REPORT'), me, friendUserId, reportReasonCd, reportCn, me, me]);
    // 직원 관리자에게 접수만 알림 — 이름·내용은 넣지 않고 등록자도 SYSTEM (D-68)
    const noticeTitle = await msg('MBR_I_0012');
    const sent = [];
    for (const a of await tx.query(Q.Query_W_Dawon_MBR_FRD_LST_030000_000015, [me, friendUserId])) {
      const noticeId = await nextId(tx, 'TB_NOTICE_MSG');
      await tx.query(Q.Query_W_Dawon_MBR_FRD_LST_030000_000012, [noticeId, a.userId, noticeTitle, 'W_Dawon_MBR_FRD_LST_530000', 'SYSTEM', 'SYSTEM']);
      sent.push({ userId: a.userId, noticeId, noticeTitle });
    }
    return sent;
  });
  emitNotices(notices);
  return {};
}
