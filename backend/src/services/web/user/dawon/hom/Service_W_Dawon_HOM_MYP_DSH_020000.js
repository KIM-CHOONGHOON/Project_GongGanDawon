// Service_W_Dawon_HOM_MYP_DSH_020000 — 회원 홈 (WEB 일반 사용자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_HOM_MYP_DSH_020000 (회원 홈).md §3 · 2027-01-01 작성 (D-65)
import { query } from '../../../../../common/db.js';
import { codeNamer } from '../../../../../common/code.js';
import { withImageYn } from '../../../../../common/hom/platformImage.js';
import * as Q from '../../../../../queries/web/user/dawon/hom/Query_W_Dawon_HOM_MYP_DSH_020000.js';

/** 3.1 회원 홈 — 직원에게는 직원 공지까지 */
export async function getMemberHome({ auth }) {
  const me = auth.userId;
  const targets = auth.userTypeCd === 'STAFF' ? 'ALL,MEMBER,STAFF' : 'ALL,MEMBER';
  const [[user], notices, platforms, [task], [room], [req], typeNm, targetNm] = await Promise.all([
    query(Q.Query_W_Dawon_HOM_MYP_DSH_020000_000001, [me]),
    query(Q.Query_W_Dawon_HOM_MYP_DSH_020000_000002, [targets]),
    query(Q.Query_W_Dawon_HOM_MYP_DSH_020000_000003),
    query(Q.Query_W_Dawon_HOM_MYP_DSH_020000_000004, [me, me]),
    query(Q.Query_W_Dawon_HOM_MYP_DSH_020000_000005, [me]),
    query(Q.Query_W_Dawon_HOM_MYP_DSH_020000_000006, [me, me]),
    codeNamer('USER_TYPE'),
    codeNamer('NOTICE_TARGET'),
  ]);
  return {
    user: { ...user, userTypeNm: typeNm(user.userTypeCd) },
    summary: {
      todayTaskCnt: Number(task.todayTaskCnt), todayDoneCnt: Number(task.todayDoneCnt), unreadRoomCnt: Number(room.unreadRoomCnt),
      friendReqCnt: Number(req.friendReqCnt), joinReqCnt: Number(req.joinReqCnt),
    },
    platforms: await Promise.all(platforms.map(async (p) => ({ ...(await withImageYn(p)), imgVer: Number(p.imgVer) }))),
    notices: notices.map((n) => ({ ...n, noticeTargetNm: targetNm(n.noticeTargetCd) })),
  };
}
