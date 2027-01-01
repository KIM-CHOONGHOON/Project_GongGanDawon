// Query_W_Dawon_TSK_SHR_REG_510000 — 관리자 업무 배정 등록 (WEB 관리자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_TSK_SHR_REG_510000 (관리자 업무 배정 등록).md §2 · 2027-01-01 작성 (D-67)

/** 배정 대상 대화방 목록 (그룹 대화방·직원 상담방, 방 이름 또는 참여자 이름, 전체 건수, 페이징) — like ×2, size, offset */
export const Query_W_Dawon_TSK_SHR_REG_510000_000001 = `
  SELECT R.ROOM_ID AS roomId, R.ROOM_TYPE_CD AS roomTypeCd, R.LAST_MSG_DT AS lastMsgDt, COALESCE(R.ROOM_NM, (SELECT GROUP_CONCAT(XU.USER_NM ORDER BY XM.JOIN_DT, XM.USER_ID SEPARATOR ' ↔ ')
                                FROM TB_CHAT_ROOM_MBR XM JOIN TB_USER XU ON XU.USER_ID = XM.USER_ID WHERE XM.ROOM_ID = R.ROOM_ID), '이름 없는 대화방') AS roomNm,
         (SELECT COUNT(*) FROM TB_CHAT_ROOM_MBR M WHERE M.ROOM_ID = R.ROOM_ID AND M.LEAVE_YN = 'N') AS mbrCnt, COUNT(*) OVER () AS totalCnt
    FROM TB_CHAT_ROOM R
   WHERE R.DEL_YN = 'N' AND R.ROOM_TYPE_CD IN ('GROUP', 'STAFF')
     AND (R.ROOM_NM LIKE ? OR EXISTS (SELECT 1 FROM TB_CHAT_ROOM_MBR X JOIN TB_USER U ON U.USER_ID = X.USER_ID WHERE X.ROOM_ID = R.ROOM_ID AND X.LEAVE_YN = 'N' AND U.USER_NM LIKE ?))
   ORDER BY COALESCE(R.LAST_MSG_DT, R.REG_DT) DESC, R.ROOM_ID DESC
   LIMIT ? OFFSET ?`;

/** 대화방과 참여 중인 회원 (담당자 후보) — roomId */
export const Query_W_Dawon_TSK_SHR_REG_510000_000002 = `
  SELECT R.ROOM_TYPE_CD AS roomTypeCd, R.DEL_YN AS closedYn, COALESCE(R.ROOM_NM, (SELECT GROUP_CONCAT(XU.USER_NM ORDER BY XM.JOIN_DT, XM.USER_ID SEPARATOR ' ↔ ')
                                FROM TB_CHAT_ROOM_MBR XM JOIN TB_USER XU ON XU.USER_ID = XM.USER_ID WHERE XM.ROOM_ID = R.ROOM_ID), '이름 없는 대화방') AS roomNm,
         M.USER_ID AS userId, U.USER_NM AS userNm, M.ROOM_ROLE_CD AS roomRoleCd, COALESCE(NULLIF(M.ROOM_NICK_NM, ''), NULLIF(U.NICK_NM, ''), U.USER_NM) AS dispNm
    FROM TB_CHAT_ROOM R
    JOIN TB_CHAT_ROOM_MBR M ON M.ROOM_ID = R.ROOM_ID AND M.LEAVE_YN = 'N'
    JOIN TB_USER U ON U.USER_ID = M.USER_ID AND U.USER_STS_CD = 'ACTIVE'
   WHERE R.ROOM_ID = ?
   ORDER BY U.USER_NM, M.USER_ID`;

/** 업무 등록 (팀·종일 여부·대표 담당자) — taskId, roomId, teamId, taskTypeCd, taskTitle, taskCn, placeNm, startDt, dueDt, allDayYn, assigneeUserId, 관리자ID ×2 */
export const Query_W_Dawon_TSK_SHR_REG_510000_000003 = `
  INSERT INTO TB_TASK_ITEM (TASK_ID, ROOM_ID, TEAM_ID, TASK_TYPE_CD, TASK_TITLE, TASK_CN, PLACE_NM, START_DT, DUE_DT, ALL_DAY_YN, ASSIGNEE_USER_ID, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

/** 업무 카드 메시지 등록 — msgId, roomId, 관리자ID, taskId, 관리자ID ×2 */
export const Query_W_Dawon_TSK_SHR_REG_510000_000004 = `
  INSERT INTO TB_CHAT_MSG (MSG_ID, ROOM_ID, SEND_USER_ID, MSG_TYPE_CD, TASK_ID, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, ?, 'TASK', ?, ?, ?)`;

/** 대화방 최근 메시지 갱신 — msgId, 관리자ID, roomId */
export const Query_W_Dawon_TSK_SHR_REG_510000_000005 = `
  UPDATE TB_CHAT_ROOM SET LAST_MSG_ID = ?, LAST_MSG_DT = NOW(), MOD_USER_ID = ? WHERE ROOM_ID = ?`;

/** 담당자 알림 등록 — noticeId, rcvUserId, title, cn, taskId, 관리자ID ×2 */
export const Query_W_Dawon_TSK_SHR_REG_510000_000006 = `
  INSERT INTO TB_NOTICE_MSG (NOTICE_ID, RCV_USER_ID, NOTICE_TYPE_CD, NOTICE_TITLE, NOTICE_CN, LINK_PGM_ID, REF_ID, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, 'TASK', ?, ?, 'W_Dawon_TSK_STS_REG_010200', ?, ?, ?)`;

/** 팀 목록·확인 (같은 대화방, 사용 중) — roomId */
export const Query_W_Dawon_TSK_SHR_REG_510000_000007 = `
  SELECT TEAM_ID AS teamId, TEAM_NM AS teamNm FROM TB_CHAT_ROOM_TEAM WHERE ROOM_ID = ? AND DEL_YN = 'N' ORDER BY SORT_ORD, TEAM_ID`;

/** 담당자 행 등록 (ASSIGNEE, 확인 WAIT) — taskId, userId, 관리자ID ×2 */
export const Query_W_Dawon_TSK_SHR_REG_510000_000008 = `
  INSERT INTO TB_TASK_MBR (TASK_ID, USER_ID, TASK_MBR_ROLE_CD, CONFIRM_STS_CD, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, 'ASSIGNEE', 'WAIT', ?, ?)`;

/** 참여자별 안 읽은 수 (실시간 발신용) — roomId */
export const Query_W_Dawon_TSK_SHR_REG_510000_000009 = `
  SELECT M.USER_ID AS userId,
         (SELECT COUNT(*) FROM TB_CHAT_MSG X
           WHERE X.ROOM_ID = M.ROOM_ID AND X.DEL_YN = 'N' AND X.SEND_USER_ID <> M.USER_ID AND X.MSG_ID > COALESCE(M.LAST_READ_MSG_ID, '')) AS unreadCnt
    FROM TB_CHAT_ROOM_MBR M
   WHERE M.ROOM_ID = ? AND M.LEAVE_YN = 'N'`;

/** 대화방 현황 집계 (실시간 발신용) — roomId */
export const Query_W_Dawon_TSK_SHR_REG_510000_000010 = `
  SELECT COALESCE(SUM(TASK_STS_CD = 'DONE'), 0) AS doneCnt, COALESCE(SUM(TASK_STS_CD = 'DELAYED'), 0) AS delayedCnt,
         COALESCE(SUM(TASK_STS_CD = 'INCOMPLETE'), 0) AS incompleteCnt, COALESCE(SUM(TASK_STS_CD = 'PENDING'), 0) AS pendingCnt
    FROM TB_TASK_ITEM
   WHERE ROOM_ID = ? AND DEL_YN = 'N'`;
