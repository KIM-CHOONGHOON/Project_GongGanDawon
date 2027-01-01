// 회원 탈퇴 처리 — 공통 (2027-01-01, D-70, docs/Design/10_AUTH_MEMBER.md §12)
// 본인 탈퇴(W_Dawon_MBR_PRF_DEL_040100)와 관리자 대신 처리(540100)가 똑같이 지우도록 탈퇴는 이 파일에서만 합니다.
// 회원 행은 대화·일정이 가리키므로 남기고, 개인정보는 되돌릴 수 없게 지운 뒤 이름을 "탈퇴한 회원"으로 바꿉니다.
// 회원 개인정보를 담는 칸이나 표를 새로 만들면 여기와 backend/test-int/11_withdraw.test.mjs 에 함께 추가합니다.
import { randomBytes } from 'node:crypto';
import { WITHDRAWN_NM } from '../crypto.js';
import { query } from '../db.js';
import { nextId } from '../idGenerator.js';
import { msg } from '../message.js';
import { removeStoredFile } from '../storage.js';
import { calcTaskSts } from '../tsk/taskRule.js';
import { emitNotices, emitSessionLogout, emitToRoom, emitToUser, removeUserFromRoom } from '../../socket/socketServer.js';

const nowKst = () => new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 19).replace('T', ' ');

/** 글 속의 '{이름}님'을 '탈퇴한 회원님'으로 — 다른 이름의 일부('홍길동님' 속 '길동')는 바꾸지 않음 (순수 함수) */
export function scrubNames(text, names) {
  let out = String(text ?? '');
  for (const nm of [...new Set(names)].filter(Boolean).sort((a, b) => b.length - a.length)) {
    const esc = nm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    out = out.replace(new RegExp(`(?<![\\p{L}\\p{N}])${esc}님`, 'gu'), `${WITHDRAWN_NM}님`);
  }
  return out;
}

/** 탈퇴 전 확인 — { staffYn, groups: 다른 회원이 있는 내가 그룹장인 그룹, roomCnt, friendCnt } */
export async function checkWithdraw(run, userId) {
  const [user] = await run("SELECT USER_TYPE_CD AS userTypeCd FROM TB_USER WHERE USER_ID = ? AND DEL_YN = 'N'", [userId]);
  if (!user) return null;
  const groups = await run(
    `SELECT G.GRP_ID AS grpId, G.GRP_NM AS grpNm,
            (SELECT COUNT(*) FROM TB_MEMBER_GROUP X WHERE X.GRP_ID = G.GRP_ID AND X.DEL_YN = 'N' AND X.JOIN_STS_CD = 'ACCEPTED' AND X.USER_ID <> G.USER_ID) AS otherCnt
       FROM TB_MEMBER_GROUP G
      WHERE G.USER_ID = ? AND G.GRP_ROLE_CD = 'OWNER' AND G.JOIN_STS_CD = 'ACCEPTED' AND G.DEL_YN = 'N'
      HAVING otherCnt > 0 ORDER BY G.GRP_NM`, [userId]);
  const [cnt] = await run(
    `SELECT (SELECT COUNT(*) FROM TB_CHAT_ROOM_MBR M JOIN TB_CHAT_ROOM R ON R.ROOM_ID = M.ROOM_ID AND R.DEL_YN = 'N' WHERE M.USER_ID = ? AND M.LEAVE_YN = 'N') AS roomCnt,
            (SELECT COUNT(*) FROM TB_USER_FRIEND WHERE USER_ID = ? AND FRIEND_STS_CD = 'ACCEPTED' AND DEL_YN = 'N') AS friendCnt`, [userId, userId]);
  return {
    staffYn: user.userTypeCd === 'STAFF' ? 'Y' : 'N',
    groups: groups.map((g) => ({ ...g, otherCnt: Number(g.otherCnt) })),
    roomCnt: Number(cnt.roomCnt), friendCnt: Number(cnt.friendCnt),
  };
}

/** 대화방 하나에서 나감 — 방장이면 가장 먼저 들어온 회원이 이어받고, 아무도 없으면 종료. 맡았던 업무의 전체 상태를 다시 계산 */
async function leaveRoom(tx, userId, actorId, roomId) {
  const [room] = await tx.query('SELECT DEL_YN AS delYn FROM TB_CHAT_ROOM WHERE ROOM_ID = ? FOR UPDATE', [roomId]);
  await tx.query("UPDATE TB_CHAT_ROOM_MBR SET LEAVE_YN = 'Y', LEAVE_DT = NOW(), ROOM_ROLE_CD = 'MEMBER', MOD_USER_ID = ? WHERE ROOM_ID = ? AND USER_ID = ?", [actorId, roomId, userId]);
  if (room.delYn === 'Y') return null;
  const left = await tx.query("SELECT USER_ID AS userId, ROOM_ROLE_CD AS roleCd FROM TB_CHAT_ROOM_MBR WHERE ROOM_ID = ? AND LEAVE_YN = 'N' ORDER BY JOIN_DT, USER_ID", [roomId]);
  let newOwnerUserId = null;
  if (left.length && !left.some((m) => m.roleCd === 'OWNER')) {
    newOwnerUserId = left[0].userId;
    await tx.query("UPDATE TB_CHAT_ROOM_MBR SET ROOM_ROLE_CD = 'OWNER', MOD_USER_ID = ? WHERE ROOM_ID = ? AND USER_ID = ?", [actorId, roomId, newOwnerUserId]);
  }
  const msgId = await nextId(tx, 'TB_CHAT_MSG');
  const msgCn = await msg('MBR_I_0030');
  await tx.query("INSERT INTO TB_CHAT_MSG (MSG_ID, ROOM_ID, SEND_USER_ID, MSG_TYPE_CD, MSG_CN, REG_USER_ID, MOD_USER_ID) VALUES (?, ?, ?, 'SYSTEM', ?, ?, ?)", [msgId, roomId, userId, msgCn, actorId, actorId]);
  await tx.query('UPDATE TB_CHAT_ROOM SET LAST_MSG_ID = ?, LAST_MSG_DT = NOW(), DEL_YN = ?, MOD_USER_ID = ? WHERE ROOM_ID = ?', [msgId, left.length ? 'N' : 'Y', actorId, roomId]);

  const rows = await tx.query(
    `SELECT T.TASK_ID AS taskId, T.TASK_STS_CD AS taskStsCd, TM.TASK_MBR_ROLE_CD AS taskMbrRoleCd, TM.TASK_STS_CD AS mbrStsCd, COALESCE(M.LEAVE_YN, 'Y') AS leftYn
       FROM TB_TASK_ITEM T
       JOIN TB_TASK_MBR TM ON TM.TASK_ID = T.TASK_ID AND TM.DEL_YN = 'N'
       LEFT JOIN TB_CHAT_ROOM_MBR M ON M.ROOM_ID = T.ROOM_ID AND M.USER_ID = TM.USER_ID
      WHERE T.ROOM_ID = ? AND T.DEL_YN = 'N'
        AND EXISTS (SELECT 1 FROM TB_TASK_MBR X WHERE X.TASK_ID = T.TASK_ID AND X.DEL_YN = 'N' AND X.USER_ID = ?)
      ORDER BY T.TASK_ID FOR UPDATE`, [roomId, userId]);
  let taskChanged = false;
  for (const taskId of new Set(rows.map((x) => x.taskId))) {
    const mine = rows.filter((x) => x.taskId === taskId);
    const next = calcTaskSts(mine.map((x) => ({ taskMbrRoleCd: x.taskMbrRoleCd, taskStsCd: x.mbrStsCd, leftYn: x.leftYn })));
    if (next && next !== mine[0].taskStsCd) {
      await tx.query("UPDATE TB_TASK_ITEM SET DONE_DT = IF(? = 'DONE', COALESCE(DONE_DT, NOW()), NULL), TASK_STS_CD = ?, MOD_USER_ID = ? WHERE TASK_ID = ?", [next, next, actorId, taskId]);
      taskChanged = true;
    }
  }
  return { roomId, newOwnerUserId, taskChanged, message: { msgId, roomId, sendUserId: userId, sendDispNm: WITHDRAWN_NM, msgTypeCd: 'SYSTEM', msgCn } };
}

/** 그룹 정리 — 그룹장이면 다음 사람(관리자 먼저, 그다음 먼저 들어온 회원)에게 넘기고, 혼자면 그룹을 삭제 */
async function leaveGroups(tx, userId, actorId, notices) {
  const mine = await tx.query("SELECT GRP_ID AS grpId, GRP_NM AS grpNm, GRP_ROLE_CD AS roleCd FROM TB_MEMBER_GROUP WHERE USER_ID = ? AND DEL_YN = 'N' ORDER BY GRP_ID", [userId]);
  const touched = [];
  for (const g of mine) {
    const all = await tx.query(
      `SELECT USER_ID AS userId, JOIN_STS_CD AS joinStsCd FROM TB_MEMBER_GROUP
        WHERE GRP_ID = ? AND DEL_YN = 'N' ORDER BY (GRP_ROLE_CD = 'ADMIN') DESC, COALESCE(ACCEPT_DT, REG_DT), USER_ID FOR UPDATE`, [g.grpId]);
    const others = all.filter((m) => m.userId !== userId);
    const next = g.roleCd === 'OWNER' ? others.find((m) => m.joinStsCd === 'ACCEPTED') : null;
    const closing = g.roleCd === 'OWNER' && !next;
    await tx.query(
      `UPDATE TB_MEMBER_GROUP SET JOIN_STS_CD = IF(JOIN_STS_CD = 'REQUESTED', 'CANCELED', JOIN_STS_CD), DEL_YN = 'Y', GRP_ROLE_CD = IF(USER_ID = ?, 'MEMBER', GRP_ROLE_CD), MOD_USER_ID = ?
        WHERE GRP_ID = ? AND DEL_YN = 'N' AND (? = 'Y' OR USER_ID = ?)`, [userId, actorId, g.grpId, closing ? 'Y' : 'N', userId]);
    if (next) {
      await tx.query("UPDATE TB_MEMBER_GROUP SET GRP_ROLE_CD = 'OWNER', MOD_USER_ID = ? WHERE GRP_ID = ? AND USER_ID = ?", [actorId, g.grpId, next.userId]);
      const noticeId = await nextId(tx, 'TB_NOTICE_MSG');
      const noticeTitle = await msg('MBR_I_0033');
      await tx.query("INSERT INTO TB_NOTICE_MSG (NOTICE_ID, RCV_USER_ID, NOTICE_TYPE_CD, NOTICE_TITLE, NOTICE_CN, LINK_PGM_ID, READ_YN, REG_USER_ID, MOD_USER_ID) VALUES (?, ?, 'FRIEND', ?, ?, 'W_Dawon_MBR_GRP_LST_010000', 'N', ?, ?)", [noticeId, next.userId, noticeTitle, await msg('MBR_I_0034', g.grpNm), actorId, actorId]);
      notices.push({ userId: next.userId, noticeId, noticeTitle });
    }
    touched.push({ grpId: g.grpId, userIds: others.map((m) => m.userId) });
  }
  await tx.query('UPDATE TB_MEMBER_GROUP SET MBR_ALIAS_NM = NULL WHERE USER_ID = ?', [userId]); // 이미 나간 그룹의 표시 이름까지
  return touched;
}

/** 안내 글(내가 있던 대화방)과 내가 보낸 알림 속의 이름을 바꿈. 회원이 직접 쓴 대화 내용과 일정 제목은 건드리지 않음 */
async function scrubTexts(tx, userId, names) {
  const msgs = await tx.query(
    `SELECT C.MSG_ID AS id, C.MSG_CN AS cn FROM TB_CHAT_MSG C
      WHERE C.MSG_TYPE_CD = 'SYSTEM' AND C.MSG_CN LIKE '%님%' AND C.ROOM_ID IN (SELECT M.ROOM_ID FROM TB_CHAT_ROOM_MBR M WHERE M.USER_ID = ?)`, [userId]);
  for (const m of msgs) {
    const cn = scrubNames(m.cn, names);
    if (cn !== m.cn) await tx.query('UPDATE TB_CHAT_MSG SET MSG_CN = ? WHERE MSG_ID = ?', [cn, m.id]);
  }
  const rows = await tx.query("SELECT NOTICE_ID AS id, NOTICE_TITLE AS title, NOTICE_CN AS cn FROM TB_NOTICE_MSG WHERE REG_USER_ID = ? AND (NOTICE_TITLE LIKE '%님%' OR NOTICE_CN LIKE '%님%')", [userId]);
  for (const n of rows) {
    const title = scrubNames(n.title, names);
    const cn = n.cn === null ? null : scrubNames(n.cn, names);
    if (title !== n.title || cn !== n.cn) await tx.query('UPDATE TB_NOTICE_MSG SET NOTICE_TITLE = ?, NOTICE_CN = ? WHERE NOTICE_ID = ?', [title.slice(0, 200), cn?.slice(0, 1000) ?? null, n.id]);
  }
}

/**
 * 탈퇴 (트랜잭션 안, 회원 행을 잠근 뒤) — 막을 조건은 부르는 쪽이 checkWithdraw 로 먼저 확인합니다.
 * 커밋한 뒤 돌려받은 값으로 emitWithdrawn 을 부릅니다.
 */
export async function withdrawMember(tx, { userId, actorId, reasonCd = null, procCn = null }) {
  const [u] = await tx.query('SELECT USER_NM AS userNm, NICK_NM AS nickNm, BIZ_FILE_SAVE_PATH AS filePath, BIZ_FILE_EXT AS fileExt FROM TB_USER WHERE USER_ID = ? FOR UPDATE', [userId]);
  const nicks = await tx.query('SELECT ROOM_NICK_NM AS nm FROM TB_CHAT_ROOM_MBR WHERE USER_ID = ? UNION SELECT MBR_ALIAS_NM FROM TB_MEMBER_GROUP WHERE USER_ID = ?', [userId, userId]);
  const names = [u.userNm, u.nickNm, ...nicks.map((n) => n.nm)];
  const notices = [];

  // 1. 대화방·팀·그룹에서 나감
  const rooms = [];
  for (const r of await tx.query("SELECT ROOM_ID AS roomId FROM TB_CHAT_ROOM_MBR WHERE USER_ID = ? AND LEAVE_YN = 'N' ORDER BY ROOM_ID", [userId])) {
    const out = await leaveRoom(tx, userId, actorId, r.roomId);
    if (out) rooms.push(out);
  }
  await tx.query('UPDATE TB_CHAT_ROOM_MBR SET ROOM_NICK_NM = NULL WHERE USER_ID = ?', [userId]);
  await tx.query("UPDATE TB_CHAT_ROOM_TEAM_MBR SET DEL_YN = 'Y', MOD_USER_ID = ? WHERE USER_ID = ? AND DEL_YN = 'N'", [actorId, userId]);
  const groups = await leaveGroups(tx, userId, actorId, notices);
  await scrubTexts(tx, userId, names);

  // 2. 나와 이어진 기록 삭제 (친구는 상대의 행에 나를 부르던 별명이 있어 두 행 모두)
  const friends = await tx.query("SELECT USER_ID AS userId FROM TB_USER_FRIEND WHERE FRIEND_USER_ID = ? AND DEL_YN = 'N' AND FRIEND_STS_CD <> 'BLOCKED'", [userId]);
  await tx.query('DELETE FROM TB_USER_FRIEND WHERE USER_ID = ? OR FRIEND_USER_ID = ?', [userId, userId]);
  await tx.query('DELETE FROM TB_NOTICE_MSG WHERE RCV_USER_ID = ?', [userId]);
  await tx.query('DELETE FROM TB_USER_PGM_AUTH WHERE USER_ID = ?', [userId]);
  await tx.query("UPDATE TB_USER_INVITE SET INVITE_STS_CD = 'CANCELED', MOD_USER_ID = ? WHERE INVITER_USER_ID = ? AND INVITE_STS_CD = 'ISSUED'", [actorId, userId]);

  // 3. 로그인 종료 — 로그인 기록과 비밀번호 변경 일시는 보관 기간(1년·3년)까지 남고 암호값만 지움
  const sessions = await tx.query("SELECT SESSION_ID AS id FROM TB_USER_SESSION WHERE USER_ID = ? AND SESSION_STS_CD = 'ACTIVE' FOR UPDATE", [userId]);
  await tx.query("UPDATE TB_USER_SESSION SET SESSION_STS_CD = 'REVOKED', END_DT = NOW(), END_REASON = '회원 탈퇴', MOD_USER_ID = ? WHERE USER_ID = ? AND SESSION_STS_CD = 'ACTIVE'", [actorId, userId]);
  await tx.query('UPDATE TB_USER_SESSION SET PUSH_TOKEN = NULL WHERE USER_ID = ?', [userId]);
  await tx.query('UPDATE TB_USER_PWD_HIST SET PWD_HASH = NULL WHERE USER_ID = ?', [userId]);

  // 4. 회원 정보 — 이메일 해시는 유일해야 하므로 아무 뜻 없는 임의 값으로
  await tx.query(
    `UPDATE TB_USER
        SET EMAIL_ENC = '', EMAIL_HASH = ?, MOBILE_ENC = NULL, MOBILE_HASH = NULL, MOBILE_VERIFY_DT = NULL, MOBILE_RELEASE_DT = NULL,
            PWD_HASH = '', PWD_CHG_DT = NULL, LOGIN_FAIL_CNT = 0, LOCK_UNTIL_DT = NULL, USER_NM = ?, NICK_NM = NULL, PROFILE_IMG_KEY = NULL,
            FRIEND_CD = NULL, PHONE_SEARCH_YN = 'N', FRIEND_REQ_LIMIT_DT = NULL, INVITE_ID = NULL, USER_STS_CD = 'INACTIVE', USER_ROLE_CD = 'USER',
            USER_BIZ_TYPE_CD = 'NONE', BIZ_REG_NO = NULL, CEO_NM = NULL, BIZ_ADDR = NULL, BIZ_ADDR_DTL = NULL, BIZ_COND_NM = NULL, BIZ_ITEM_NM = NULL,
            BIZ_VERIFY_STS_CD = NULL, BIZ_VERIFY_DT = NULL, BIZ_FILE_SAVE_PATH = NULL, BIZ_FILE_ORG_NM = NULL, BIZ_FILE_EXT = NULL,
            LAST_LOGIN_DT = NULL, WITHDRAW_DT = NOW(), WITHDRAW_REASON_CD = ?, WITHDRAW_PROC_CN = ?, DEL_YN = 'Y', MOD_USER_ID = ?
      WHERE USER_ID = ?`,
    [randomBytes(32).toString('hex'), WITHDRAWN_NM, reasonCd, procCn, actorId, userId]);

  // 5. 사업자등록증 파일 — DB 에서 위치를 지우면 다시 찾을 수 없으므로 커밋 전에 지움(실패하면 탈퇴도 되돌림)
  if (u.fileExt) await removeStoredFile(u.filePath, `${userId}_BIZ.${u.fileExt}`);
  return { userId, rooms, groups, notices, friendUserIds: friends.map((f) => f.userId), sessionIds: sessions.map((s) => s.id) };
}

/** 커밋 뒤 실시간 안내 — 남은 사람들의 화면을 맞추고 탈퇴한 회원의 화면은 로그인 전 상태로 */
export async function emitWithdrawn(r) {
  const regDt = nowKst();
  for (const { roomId, message, newOwnerUserId, taskChanged } of r.rooms) {
    removeUserFromRoom(r.userId, roomId);
    emitToRoom(roomId, 'message:new', { ...message, regDt });
    emitToRoom(roomId, 'room:member-left', { roomId, userIds: [r.userId], newOwnerUserId });
    const [users, [sum]] = await Promise.all([
      query(
        `SELECT M.USER_ID AS userId, (SELECT COUNT(*) FROM TB_CHAT_MSG X WHERE X.ROOM_ID = M.ROOM_ID AND X.DEL_YN = 'N' AND X.SEND_USER_ID <> M.USER_ID AND X.MSG_ID > COALESCE(M.LAST_READ_MSG_ID, '')) AS unreadCnt
           FROM TB_CHAT_ROOM_MBR M WHERE M.ROOM_ID = ? AND M.LEAVE_YN = 'N'`, [roomId]),
      query(
        `SELECT COALESCE(SUM(TASK_STS_CD = 'DONE'), 0) AS doneCnt, COALESCE(SUM(TASK_STS_CD = 'DELAYED'), 0) AS delayedCnt, COALESCE(SUM(TASK_STS_CD = 'INCOMPLETE'), 0) AS incompleteCnt, COALESCE(SUM(TASK_STS_CD = 'PENDING'), 0) AS pendingCnt
           FROM TB_TASK_ITEM WHERE ROOM_ID = ? AND DEL_YN = 'N'`, [roomId]),
    ]);
    const summary = Object.fromEntries(Object.entries(sum).map(([k, v]) => [k, Number(v)]));
    for (const u of users) {
      emitToUser(u.userId, 'room:updated', { roomId, lastMsgCn: message.msgCn, lastMsgDt: regDt, unreadCnt: Number(u.unreadCnt) });
      if (taskChanged) emitToUser(u.userId, 'task:changed', { roomId, action: 'STATUS', task: null, summary });
    }
  }
  r.friendUserIds.forEach((id) => emitToUser(id, 'friend:removed', { userId: r.userId }));
  r.groups.forEach((g) => g.userIds.forEach((id) => emitToUser(id, 'group:changed', { grpId: g.grpId })));
  emitNotices(r.notices);
  emitSessionLogout(r.sessionIds, 'WITHDRAWN');
}
