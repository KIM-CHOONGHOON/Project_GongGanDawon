// Query_W_Dawon_CHT_ROM_DTL_520000 — 대화방 운영 관리 (WEB 관리자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_CHT_ROM_DTL_520000 (대화방 운영 관리).md §2 · 2027-01-01 작성 (D-67)
// 메시지 본문(MSG_CN)은 조회하지 않습니다. 메시지는 건수와 일시만 셉니다.

/** 대화방 기본 정보 (메시지 본문 제외) — roomId */
export const Query_W_Dawon_CHT_ROM_DTL_520000_000001 = `
  SELECT R.ROOM_ID AS roomId, R.ROOM_TYPE_CD AS roomTypeCd, R.ROOM_NM AS orgRoomNm, R.REG_DT AS regDt, R.LAST_MSG_DT AS lastMsgDt, R.DEL_YN AS delYn,
         COALESCE(R.ROOM_NM, (SELECT GROUP_CONCAT(X.USER_NM ORDER BY M.JOIN_DT, M.USER_ID SEPARATOR ' ↔ ')
                                FROM TB_CHAT_ROOM_MBR M JOIN TB_USER X ON X.USER_ID = M.USER_ID WHERE M.ROOM_ID = R.ROOM_ID), '이름 없는 대화방') AS roomNm,
         U.USER_NM AS regUserNm, (SELECT MAX(G.GRP_NM) FROM TB_MEMBER_GROUP G WHERE G.GRP_ID = R.GRP_ID) AS grpNm
    FROM TB_CHAT_ROOM R
    LEFT JOIN TB_USER U ON U.USER_ID = R.REG_USER_ID
   WHERE R.ROOM_ID = ? AND R.ROOM_TYPE_CD IN ('DIRECT', 'GROUP', 'STAFF')`;

/** 참여자 목록 (입장·퇴장·마지막 읽음, 대화방 표시 이름) — roomId */
export const Query_W_Dawon_CHT_ROM_DTL_520000_000002 = `
  SELECT M.USER_ID AS userId, U.USER_NM AS userNm, COALESCE(NULLIF(M.ROOM_NICK_NM, ''), NULLIF(U.NICK_NM, ''), U.USER_NM) AS dispNm,
         M.ROOM_ROLE_CD AS roomRoleCd, M.JOIN_DT AS joinDt, M.LEAVE_YN AS leaveYn, M.LEAVE_DT AS leaveDt, C.REG_DT AS lastReadDt
    FROM TB_CHAT_ROOM_MBR M
    JOIN TB_USER U ON U.USER_ID = M.USER_ID
    LEFT JOIN TB_CHAT_MSG C ON C.MSG_ID = M.LAST_READ_MSG_ID
   WHERE M.ROOM_ID = ?
   ORDER BY M.LEAVE_YN, (M.ROOM_ROLE_CD = 'OWNER') DESC, M.JOIN_DT, M.USER_ID`;

/** 일자별 메시지 수 (최근 30일, 본문 제외) — roomId */
export const Query_W_Dawon_CHT_ROM_DTL_520000_000003 = `
  SELECT DATE_FORMAT(REG_DT, '%Y-%m-%d') AS dt, COUNT(*) AS msgCnt
    FROM TB_CHAT_MSG
   WHERE ROOM_ID = ? AND DEL_YN = 'N' AND REG_DT >= DATE_SUB(CURRENT_DATE, INTERVAL 29 DAY)
   GROUP BY dt`;

/** 업무 상태 요약 — roomId */
export const Query_W_Dawon_CHT_ROM_DTL_520000_000004 = `
  SELECT COALESCE(SUM(TASK_STS_CD = 'DONE'), 0) AS doneCnt, COALESCE(SUM(TASK_STS_CD = 'DELAYED'), 0) AS delayedCnt,
         COALESCE(SUM(TASK_STS_CD = 'INCOMPLETE'), 0) AS incompleteCnt, COALESCE(SUM(TASK_STS_CD = 'PENDING'), 0) AS pendingCnt
    FROM TB_TASK_ITEM
   WHERE ROOM_ID = ? AND DEL_YN = 'N'`;

/** 대화방 종료 (논리 삭제) — 관리자ID, roomId */
export const Query_W_Dawon_CHT_ROM_DTL_520000_000005 = `
  UPDATE TB_CHAT_ROOM SET DEL_YN = 'Y', MOD_USER_ID = ? WHERE ROOM_ID = ?`;

/** 참여자 강제 퇴장 — 관리자ID, roomId, userIds(쉼표로 이은 글) */
export const Query_W_Dawon_CHT_ROM_DTL_520000_000006 = `
  UPDATE TB_CHAT_ROOM_MBR SET LEAVE_YN = 'Y', LEAVE_DT = NOW(), ROOM_ROLE_CD = 'MEMBER', MOD_USER_ID = ?
   WHERE ROOM_ID = ? AND FIND_IN_SET(USER_ID, ?) > 0 AND LEAVE_YN = 'N'`;

/** 운영 시스템 메시지 등록 — msgId, roomId, 관리자ID, msgCn, 관리자ID ×2 */
export const Query_W_Dawon_CHT_ROM_DTL_520000_000007 = `
  INSERT INTO TB_CHAT_MSG (MSG_ID, ROOM_ID, SEND_USER_ID, MSG_TYPE_CD, MSG_CN, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, ?, 'SYSTEM', ?, ?, ?)`;

/** 대화방 최근 메시지 갱신 — msgId, 관리자ID, roomId */
export const Query_W_Dawon_CHT_ROM_DTL_520000_000008 = `
  UPDATE TB_CHAT_ROOM SET LAST_MSG_ID = ?, LAST_MSG_DT = NOW(), MOD_USER_ID = ? WHERE ROOM_ID = ?`;

/** 대상 회원 알림 등록 (종료·퇴장 사유) — noticeId, rcvUserId, title, cn, 관리자ID ×2 */
export const Query_W_Dawon_CHT_ROM_DTL_520000_000009 = `
  INSERT INTO TB_NOTICE_MSG (NOTICE_ID, RCV_USER_ID, NOTICE_TYPE_CD, NOTICE_TITLE, NOTICE_CN, LINK_PGM_ID, READ_YN, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, 'SYSTEM', ?, ?, 'W_Dawon_CHT_ROM_LST_010000', 'N', ?, ?)`;

/** 방장 승계 (ROOM_ROLE_CD 변경) — 관리자ID, roomId, userId */
export const Query_W_Dawon_CHT_ROM_DTL_520000_000010 = `
  UPDATE TB_CHAT_ROOM_MBR SET ROOM_ROLE_CD = 'OWNER', MOD_USER_ID = ? WHERE ROOM_ID = ? AND USER_ID = ?`;

/** 대화방 잠금 조회 (종료·퇴장을 한 줄로 세움, FOR UPDATE) — roomId */
export const Query_W_Dawon_CHT_ROM_DTL_520000_000011 = `
  SELECT ROOM_ID AS roomId, DEL_YN AS delYn FROM TB_CHAT_ROOM WHERE ROOM_ID = ? FOR UPDATE`;

/** 나간 회원이 맡은 업무의 참석자 상태 (전체 상태 다시 계산용, FOR UPDATE) — roomId, userIds(쉼표로 이은 글) */
export const Query_W_Dawon_CHT_ROM_DTL_520000_000012 = `
  SELECT T.TASK_ID AS taskId, T.TASK_STS_CD AS taskStsCd, TM.USER_ID AS userId, TM.TASK_MBR_ROLE_CD AS taskMbrRoleCd, TM.TASK_STS_CD AS mbrStsCd, COALESCE(M.LEAVE_YN, 'Y') AS leftYn
    FROM TB_TASK_ITEM T
    JOIN TB_TASK_MBR TM ON TM.TASK_ID = T.TASK_ID AND TM.DEL_YN = 'N'
    LEFT JOIN TB_CHAT_ROOM_MBR M ON M.ROOM_ID = T.ROOM_ID AND M.USER_ID = TM.USER_ID
   WHERE T.ROOM_ID = ? AND T.DEL_YN = 'N'
     AND EXISTS (SELECT 1 FROM TB_TASK_MBR X WHERE X.TASK_ID = T.TASK_ID AND X.DEL_YN = 'N' AND FIND_IN_SET(X.USER_ID, ?) > 0)
   ORDER BY T.TASK_ID
     FOR UPDATE`;

/** 업무 전체 상태 갱신 (나간 사람을 뺀 재계산) — taskStsCd ×2, 관리자ID, taskId */
export const Query_W_Dawon_CHT_ROM_DTL_520000_000013 = `
  UPDATE TB_TASK_ITEM SET DONE_DT = IF(? = 'DONE', COALESCE(DONE_DT, NOW()), NULL), TASK_STS_CD = ?, MOD_USER_ID = ? WHERE TASK_ID = ?`;

/** 참여자별 안 읽은 수 (실시간 발신용) — roomId */
export const Query_W_Dawon_CHT_ROM_DTL_520000_000014 = `
  SELECT M.USER_ID AS userId,
         (SELECT COUNT(*) FROM TB_CHAT_MSG X
           WHERE X.ROOM_ID = M.ROOM_ID AND X.DEL_YN = 'N' AND X.SEND_USER_ID <> M.USER_ID AND X.MSG_ID > COALESCE(M.LAST_READ_MSG_ID, '')) AS unreadCnt
    FROM TB_CHAT_ROOM_MBR M
   WHERE M.ROOM_ID = ? AND M.LEAVE_YN = 'N'`;
