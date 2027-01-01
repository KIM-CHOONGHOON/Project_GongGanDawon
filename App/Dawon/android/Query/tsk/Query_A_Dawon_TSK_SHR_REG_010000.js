// Query_A_Dawon_TSK_SHR_REG_010000 — 일정·약속·업무 공유 등록 (안드로이드, 2027-01-01 D-72)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_TSK_SHR_REG_010000 (일정·약속·업무 공유 등록).md §2 · 2027-01-01 작성 (D-63)
// Query ID 1개 = SQL 1개, Placeholder 바인딩만 씁니다. 표시 이름 = 방 대화명 → 회원 대화명 → 실명 (D-32).

/** 대화방 정보와 참여 중인 회원 (등록자·참석자·담당자 확인) — roomId */
export const Query_A_Dawon_TSK_SHR_REG_010000_000001 = `
  SELECT R.ROOM_TYPE_CD AS roomTypeCd, R.ROOM_NM AS roomNm, R.DEL_YN AS closedYn,
         M.USER_ID AS userId, M.ROOM_ROLE_CD AS roomRoleCd, COALESCE(NULLIF(M.ROOM_NICK_NM, ''), NULLIF(U.NICK_NM, ''), U.USER_NM) AS dispNm
    FROM TB_CHAT_ROOM R
    JOIN TB_CHAT_ROOM_MBR M ON M.ROOM_ID = R.ROOM_ID AND M.LEAVE_YN = 'N'
    JOIN TB_USER U ON U.USER_ID = M.USER_ID
   WHERE R.ROOM_ID = ?
   ORDER BY dispNm, M.USER_ID`;

/** 업무 등록 (팀·종일 여부·대표 담당자) — taskId, roomId, teamId, taskTypeCd, taskTitle, taskCn, placeNm, startDt, dueDt, allDayYn, assigneeUserId, regUserId, modUserId */
export const Query_A_Dawon_TSK_SHR_REG_010000_000002 = `
  INSERT INTO TB_TASK_ITEM (TASK_ID, ROOM_ID, TEAM_ID, TASK_TYPE_CD, TASK_TITLE, TASK_CN, PLACE_NM, START_DT, DUE_DT, ALL_DAY_YN, ASSIGNEE_USER_ID, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

/** 업무 카드 메시지 등록 — msgId, roomId, sendUserId, taskId, regUserId, modUserId */
export const Query_A_Dawon_TSK_SHR_REG_010000_000003 = `
  INSERT INTO TB_CHAT_MSG (MSG_ID, ROOM_ID, SEND_USER_ID, MSG_TYPE_CD, TASK_ID, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, ?, 'TASK', ?, ?, ?)`;

/** 대화방 최근 메시지 갱신 — msgId, modUserId, roomId */
export const Query_A_Dawon_TSK_SHR_REG_010000_000004 = `
  UPDATE TB_CHAT_ROOM SET LAST_MSG_ID = ?, LAST_MSG_DT = NOW(), MOD_USER_ID = ? WHERE ROOM_ID = ?`;

/** 참석자·담당자 알림 등록 — noticeId, rcvUserId, noticeTitle, noticeCn, linkPgmId, taskId, regUserId, modUserId */
export const Query_A_Dawon_TSK_SHR_REG_010000_000005 = `
  INSERT INTO TB_NOTICE_MSG (NOTICE_ID, RCV_USER_ID, NOTICE_TYPE_CD, NOTICE_TITLE, NOTICE_CN, LINK_PGM_ID, REF_ID, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, 'TASK', ?, ?, ?, ?, ?, ?)`;

/** 팀 목록·확인 (같은 대화방, 사용 중) — roomId */
export const Query_A_Dawon_TSK_SHR_REG_010000_000006 = `
  SELECT TEAM_ID AS teamId, TEAM_NM AS teamNm
    FROM TB_CHAT_ROOM_TEAM
   WHERE ROOM_ID = ? AND DEL_YN = 'N'
   ORDER BY SORT_ORD, TEAM_ID`;

/** 팀원 목록 (참석자 기본값) — roomId */
export const Query_A_Dawon_TSK_SHR_REG_010000_000007 = `
  SELECT TM.TEAM_ID AS teamId, TM.USER_ID AS userId
    FROM TB_CHAT_ROOM_TEAM T
    JOIN TB_CHAT_ROOM_TEAM_MBR TM ON TM.TEAM_ID = T.TEAM_ID AND TM.DEL_YN = 'N'
   WHERE T.ROOM_ID = ? AND T.DEL_YN = 'N'`;

/** 참석자·담당자 등록 (뺐다가 다시 넣으면 처음 상태로) — taskId, userId, taskMbrRoleCd, confirmStsCd, confirmStsCd, regUserId, modUserId */
export const Query_A_Dawon_TSK_SHR_REG_010000_000008 = `
  INSERT INTO TB_TASK_MBR (TASK_ID, USER_ID, TASK_MBR_ROLE_CD, CONFIRM_STS_CD, CONFIRM_DT, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, ?, ?, IF(? = 'WAIT', NULL, NOW()), ?, ?)
  ON DUPLICATE KEY UPDATE TASK_MBR_ROLE_CD = VALUES(TASK_MBR_ROLE_CD), CONFIRM_STS_CD = VALUES(CONFIRM_STS_CD), CONFIRM_DT = VALUES(CONFIRM_DT),
         TASK_STS_CD = 'PENDING', DONE_DT = NULL, STS_REASON_CD = NULL, STS_REASON_CN = NULL, DEL_YN = 'N', MOD_USER_ID = VALUES(MOD_USER_ID)`;

/** 친구 여부 확인 (1:1 대화방) — userId, peerUserId, peerUserId, userId */
export const Query_A_Dawon_TSK_SHR_REG_010000_000009 = `
  SELECT COUNT(*) AS okCnt
    FROM TB_USER_FRIEND
   WHERE ((USER_ID = ? AND FRIEND_USER_ID = ?) OR (USER_ID = ? AND FRIEND_USER_ID = ?))
     AND FRIEND_STS_CD = 'ACCEPTED' AND DEL_YN = 'N'`;

/** 수정·취소할 업무 잠금 조회 (FOR UPDATE) — taskId */
export const Query_A_Dawon_TSK_SHR_REG_010000_000010 = `
  SELECT TASK_ID AS taskId, ROOM_ID AS roomId, TEAM_ID AS teamId, TASK_TYPE_CD AS taskTypeCd, TASK_TITLE AS taskTitle, TASK_CN AS taskCn,
         PLACE_NM AS placeNm, START_DT AS startDt, DUE_DT AS dueDt, ALL_DAY_YN AS allDayYn, TASK_STS_CD AS taskStsCd, REG_USER_ID AS regUserId
    FROM TB_TASK_ITEM
   WHERE TASK_ID = ? AND DEL_YN = 'N'
     FOR UPDATE`;

/** 참석자·담당자 목록 — taskId */
export const Query_A_Dawon_TSK_SHR_REG_010000_000011 = `
  SELECT USER_ID AS userId, TASK_MBR_ROLE_CD AS taskMbrRoleCd, TASK_STS_CD AS taskStsCd
    FROM TB_TASK_MBR
   WHERE TASK_ID = ? AND DEL_YN = 'N'
   ORDER BY REG_DT, USER_ID`;

/** 업무 수정 (마감이 바뀌면 지연 예정일을 지움) — teamId, taskTypeCd, taskTitle, taskCn, placeNm, startDt, dueDt, dueDt, allDayYn, assigneeUserId, modUserId, taskId */
export const Query_A_Dawon_TSK_SHR_REG_010000_000012 = `
  UPDATE TB_TASK_ITEM
     SET TEAM_ID = ?, TASK_TYPE_CD = ?, TASK_TITLE = ?, TASK_CN = ?, PLACE_NM = ?, START_DT = ?,
         CHANGED_DUE_DT = IF(DUE_DT = ?, CHANGED_DUE_DT, NULL), DUE_DT = ?, ALL_DAY_YN = ?, ASSIGNEE_USER_ID = ?, MOD_USER_ID = ?
   WHERE TASK_ID = ?`;

/** 업무 취소 (논리 삭제) — modUserId, taskId */
export const Query_A_Dawon_TSK_SHR_REG_010000_000013 = `
  UPDATE TB_TASK_ITEM SET DEL_YN = 'Y', MOD_USER_ID = ? WHERE TASK_ID = ?`;

/** 참석자·담당자 제외 (논리 삭제) — modUserId, taskId, userId */
export const Query_A_Dawon_TSK_SHR_REG_010000_000014 = `
  UPDATE TB_TASK_MBR SET DEL_YN = 'Y', MOD_USER_ID = ? WHERE TASK_ID = ? AND USER_ID = ?`;

/** 수정·취소 안내 시스템 메시지 등록 — msgId, roomId, sendUserId, msgCn, regUserId, modUserId */
export const Query_A_Dawon_TSK_SHR_REG_010000_000015 = `
  INSERT INTO TB_CHAT_MSG (MSG_ID, ROOM_ID, SEND_USER_ID, MSG_TYPE_CD, MSG_CN, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, ?, 'SYSTEM', ?, ?, ?)`;

/** 참여자별 안 읽은 수 (실시간 발신용) — roomId */
export const Query_A_Dawon_TSK_SHR_REG_010000_000016 = `
  SELECT M.USER_ID AS userId,
         (SELECT COUNT(*) FROM TB_CHAT_MSG X
           WHERE X.ROOM_ID = M.ROOM_ID AND X.DEL_YN = 'N' AND X.SEND_USER_ID <> M.USER_ID
             AND X.MSG_ID > COALESCE(M.LAST_READ_MSG_ID, '')) AS unreadCnt
    FROM TB_CHAT_ROOM_MBR M
   WHERE M.ROOM_ID = ? AND M.LEAVE_YN = 'N'`;

/** 대화방 현황 집계 (실시간 발신용) — roomId */
export const Query_A_Dawon_TSK_SHR_REG_010000_000017 = `
  SELECT COALESCE(SUM(TASK_STS_CD = 'DONE'), 0)       AS doneCnt,
         COALESCE(SUM(TASK_STS_CD = 'DELAYED'), 0)    AS delayedCnt,
         COALESCE(SUM(TASK_STS_CD = 'INCOMPLETE'), 0) AS incompleteCnt,
         COALESCE(SUM(TASK_STS_CD = 'PENDING'), 0)    AS pendingCnt
    FROM TB_TASK_ITEM
   WHERE ROOM_ID = ? AND DEL_YN = 'N'`;

/** 일시가 바뀌면 참석 응답 초기화 (등록자 제외) — modUserId, taskId, userId(등록자) */
export const Query_A_Dawon_TSK_SHR_REG_010000_000018 = `
  UPDATE TB_TASK_MBR SET CONFIRM_STS_CD = 'WAIT', CONFIRM_DT = NULL, MOD_USER_ID = ? WHERE TASK_ID = ? AND USER_ID <> ? AND DEL_YN = 'N'`;

/** 업무 전체 상태 갱신 (참석자가 바뀐 뒤 다시 계산) — taskStsCd, taskStsCd, modUserId, taskId */
export const Query_A_Dawon_TSK_SHR_REG_010000_000019 = `
  UPDATE TB_TASK_ITEM SET DONE_DT = IF(? = 'DONE', COALESCE(DONE_DT, NOW()), NULL), TASK_STS_CD = ?, MOD_USER_ID = ? WHERE TASK_ID = ?`;

/** 참석자·담당자 역할 변경 — taskMbrRoleCd, modUserId, taskId, userId */
export const Query_A_Dawon_TSK_SHR_REG_010000_000020 = `
  UPDATE TB_TASK_MBR SET TASK_MBR_ROLE_CD = ?, MOD_USER_ID = ? WHERE TASK_ID = ? AND USER_ID = ?`;
