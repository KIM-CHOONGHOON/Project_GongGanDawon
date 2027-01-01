// Query_A_Dawon_TSK_STS_REG_010200 — 완료·지연·미완료 사유 및 증빙 등록 (안드로이드, 2027-01-01 D-72)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_TSK_STS_REG_010200 (완료·지연·미완료 사유 및 증빙 등록).md §2 · 2027-01-01 작성 (D-63)
// Query ID 1개 = SQL 1개, Placeholder 바인딩만 씁니다. 표시 이름 = 방 대화명 → 회원 대화명 → 실명 (D-32).

/** 업무와 대화방, 내 참여 여부 조회 — userId, taskId */
export const Query_A_Dawon_TSK_STS_REG_010200_000001 = `
  SELECT T.TASK_ID AS taskId, T.ROOM_ID AS roomId, T.TASK_TYPE_CD AS taskTypeCd, T.TASK_TITLE AS taskTitle, T.TASK_CN AS taskCn, T.PLACE_NM AS placeNm,
         T.START_DT AS startDt, T.DUE_DT AS dueDt, T.CHANGED_DUE_DT AS changedDueDt, T.ALL_DAY_YN AS allDayYn, T.TASK_STS_CD AS taskStsCd,
         T.REG_USER_ID AS regUserId, TE.TEAM_NM AS teamNm, R.ROOM_TYPE_CD AS roomTypeCd, R.DEL_YN AS closedYn, M.LEAVE_YN AS leaveYn, M.ROOM_ROLE_CD AS roomRoleCd
    FROM TB_TASK_ITEM T
    JOIN TB_CHAT_ROOM R ON R.ROOM_ID = T.ROOM_ID
    LEFT JOIN TB_CHAT_ROOM_MBR M ON M.ROOM_ID = T.ROOM_ID AND M.USER_ID = ?
    LEFT JOIN TB_CHAT_ROOM_TEAM TE ON TE.TEAM_ID = T.TEAM_ID
   WHERE T.TASK_ID = ? AND T.DEL_YN = 'N'`;

/** 상태 이력 등록 — stsLogId, taskId, beforeStsCd, afterStsCd, reasonCd, reasonCn, changedDueDt, regUserId, modUserId */
export const Query_A_Dawon_TSK_STS_REG_010200_000002 = `
  INSERT INTO TB_TASK_STATUS_LOG (STS_LOG_ID, TASK_ID, BEFORE_STS_CD, AFTER_STS_CD, REASON_CD, REASON_CN, CHANGED_DUE_DT, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`;

/** 업무 전체 상태 갱신 (참석자 개인 상태로 재계산, 지연이 아니면 변경 예정일을 지움) — taskStsCd, taskStsCd, changedDueDt, taskStsCd, modUserId, taskId */
export const Query_A_Dawon_TSK_STS_REG_010200_000003 = `
  UPDATE TB_TASK_ITEM
     SET DONE_DT = IF(? = 'DONE', COALESCE(DONE_DT, NOW()), NULL),
         CHANGED_DUE_DT = IF(? = 'DELAYED', COALESCE(?, CHANGED_DUE_DT), NULL),
         TASK_STS_CD = ?, MOD_USER_ID = ?
   WHERE TASK_ID = ?`;

/** 증빙 파일 등록 (REF_TYPE=TASK, STS_LOG_ID, 15일 만료) — fileId, taskId, roomId, stsLogId, fileTypeCd, orgFileNm, fileExt, saveKey, mimeType, fileSize, regUserId, modUserId */
export const Query_A_Dawon_TSK_STS_REG_010200_000004 = `
  INSERT INTO TB_COMM_FILE (FILE_ID, REF_TYPE_CD, REF_ID, ROOM_ID, STS_LOG_ID, FILE_TYPE_CD, ORG_FILE_NM, FILE_EXT, SAVE_KEY, FILE_STORE_CD, MIME_TYPE, FILE_SIZE, EXPIRE_DT, REG_USER_ID, MOD_USER_ID)
  VALUES (?, 'TASK', ?, ?, ?, ?, ?, ?, ?, 'LOCAL', ?, ?, DATE_ADD(NOW(), INTERVAL 15 DAY), ?, ?)`;

/** 상태 변경 시스템 메시지 등록 — msgId, roomId, sendUserId, msgCn, regUserId, modUserId */
export const Query_A_Dawon_TSK_STS_REG_010200_000005 = `
  INSERT INTO TB_CHAT_MSG (MSG_ID, ROOM_ID, SEND_USER_ID, MSG_TYPE_CD, MSG_CN, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, ?, 'SYSTEM', ?, ?, ?)`;

/** 대화방 최근 메시지 갱신 — msgId, modUserId, roomId */
export const Query_A_Dawon_TSK_STS_REG_010200_000006 = `
  UPDATE TB_CHAT_ROOM SET LAST_MSG_ID = ?, LAST_MSG_DT = NOW(), MOD_USER_ID = ? WHERE ROOM_ID = ?`;

/** 증빙 파일·상태 이력 목록 (파일 상태·만료일시) — taskId */
export const Query_A_Dawon_TSK_STS_REG_010200_000007 = `
  SELECT L.STS_LOG_ID AS stsLogId, L.BEFORE_STS_CD AS beforeStsCd, L.AFTER_STS_CD AS afterStsCd, L.REASON_CD AS reasonCd, L.REASON_CN AS reasonCn,
         L.CHANGED_DUE_DT AS changedDueDt, L.REG_DT AS regDt, COALESCE(NULLIF(M.ROOM_NICK_NM, ''), NULLIF(U.NICK_NM, ''), U.USER_NM) AS regDispNm,
         F.FILE_ID AS fileId, F.FILE_TYPE_CD AS fileTypeCd, F.ORG_FILE_NM AS orgFileNm, F.FILE_SIZE AS fileSize, F.EXPIRE_DT AS expireDt,
         CASE WHEN F.FILE_STS_CD = 'ACTIVE' AND F.EXPIRE_DT <= NOW() THEN 'EXPIRED' ELSE F.FILE_STS_CD END AS fileStsCd,
         CEIL(TIMESTAMPDIFF(HOUR, NOW(), F.EXPIRE_DT) / 24) AS leftDays
    FROM TB_TASK_STATUS_LOG L
    JOIN TB_TASK_ITEM T ON T.TASK_ID = L.TASK_ID
    JOIN TB_USER U ON U.USER_ID = L.REG_USER_ID
    LEFT JOIN TB_CHAT_ROOM_MBR M ON M.ROOM_ID = T.ROOM_ID AND M.USER_ID = L.REG_USER_ID
    LEFT JOIN TB_COMM_FILE F ON F.STS_LOG_ID = L.STS_LOG_ID
   WHERE L.TASK_ID = ?
   ORDER BY L.STS_LOG_ID DESC, F.FILE_ID`;

/** 내 참석자 행 잠금 조회 (FOR UPDATE) — taskId, userId */
export const Query_A_Dawon_TSK_STS_REG_010200_000008 = `
  SELECT CONFIRM_STS_CD AS confirmStsCd, TASK_STS_CD AS taskStsCd
    FROM TB_TASK_MBR
   WHERE TASK_ID = ? AND USER_ID = ? AND DEL_YN = 'N'
     FOR UPDATE`;

/** 내 확인·개인 상태 갱신 (확인·완료일시·사유) — confirmStsCd, confirmStsCd, confirmStsCd, taskStsCd, taskStsCd, stsReasonCd, stsReasonCn, modUserId, taskId, userId */
export const Query_A_Dawon_TSK_STS_REG_010200_000009 = `
  UPDATE TB_TASK_MBR
     SET CONFIRM_DT = CASE WHEN ? = 'WAIT' THEN NULL WHEN CONFIRM_STS_CD = ? THEN CONFIRM_DT ELSE NOW() END, CONFIRM_STS_CD = ?,
         DONE_DT = IF(? = 'DONE', NOW(), NULL), TASK_STS_CD = ?, STS_REASON_CD = ?, STS_REASON_CN = ?, MOD_USER_ID = ?
   WHERE TASK_ID = ? AND USER_ID = ?`;

/** 참석자·담당자별 상태 목록 (전체 상태 재계산) — taskId */
export const Query_A_Dawon_TSK_STS_REG_010200_000010 = `
  SELECT TM.USER_ID AS userId, TM.TASK_MBR_ROLE_CD AS taskMbrRoleCd, TM.CONFIRM_STS_CD AS confirmStsCd, TM.TASK_STS_CD AS taskStsCd, TM.DONE_DT AS doneDt,
         COALESCE(M.LEAVE_YN, 'Y') AS leftYn, COALESCE(NULLIF(M.ROOM_NICK_NM, ''), NULLIF(U.NICK_NM, ''), U.USER_NM) AS dispNm
    FROM TB_TASK_MBR TM
    JOIN TB_TASK_ITEM T ON T.TASK_ID = TM.TASK_ID
    JOIN TB_USER U ON U.USER_ID = TM.USER_ID
    LEFT JOIN TB_CHAT_ROOM_MBR M ON M.ROOM_ID = T.ROOM_ID AND M.USER_ID = TM.USER_ID
   WHERE TM.TASK_ID = ? AND TM.DEL_YN = 'N'
   ORDER BY (TM.TASK_MBR_ROLE_CD = 'ASSIGNEE') DESC, dispNm`;

/** 증빙 파일 조회 (다운로드 권한·만료 확인) — userId, fileId */
export const Query_A_Dawon_TSK_STS_REG_010200_000011 = `
  SELECT F.SAVE_KEY AS saveKey, F.ORG_FILE_NM AS orgFileNm, F.FILE_EXT AS fileExt, F.MIME_TYPE AS mimeType, F.FILE_TYPE_CD AS fileTypeCd,
         CASE WHEN F.FILE_STS_CD = 'ACTIVE' AND F.EXPIRE_DT <= NOW() THEN 'EXPIRED' ELSE F.FILE_STS_CD END AS fileStsCd
    FROM TB_COMM_FILE F
    JOIN TB_TASK_ITEM T ON T.TASK_ID = F.REF_ID AND T.DEL_YN = 'N'
    JOIN TB_CHAT_ROOM_MBR M ON M.ROOM_ID = T.ROOM_ID AND M.USER_ID = ? AND M.LEAVE_YN = 'N'
   WHERE F.FILE_ID = ? AND F.REF_TYPE_CD = 'TASK'`;

/** 친구 여부 확인 (1:1 대화방, 상대는 그 방의 다른 회원) — userId, roomId, userId */
export const Query_A_Dawon_TSK_STS_REG_010200_000012 = `
  SELECT COUNT(*) AS okCnt
    FROM TB_CHAT_ROOM_MBR P
    JOIN TB_USER_FRIEND F
      ON ((F.USER_ID = ? AND F.FRIEND_USER_ID = P.USER_ID) OR (F.USER_ID = P.USER_ID AND F.FRIEND_USER_ID = ?))
     AND F.FRIEND_STS_CD = 'ACCEPTED' AND F.DEL_YN = 'N'
   WHERE P.ROOM_ID = ? AND P.USER_ID <> ?`;

/** 참여자별 안 읽은 수 (실시간 발신용) — roomId */
export const Query_A_Dawon_TSK_STS_REG_010200_000013 = `
  SELECT M.USER_ID AS userId,
         (SELECT COUNT(*) FROM TB_CHAT_MSG X
           WHERE X.ROOM_ID = M.ROOM_ID AND X.DEL_YN = 'N' AND X.SEND_USER_ID <> M.USER_ID
             AND X.MSG_ID > COALESCE(M.LAST_READ_MSG_ID, '')) AS unreadCnt
    FROM TB_CHAT_ROOM_MBR M
   WHERE M.ROOM_ID = ? AND M.LEAVE_YN = 'N'`;

/** 대화방 현황 집계 (실시간 발신용) — roomId */
export const Query_A_Dawon_TSK_STS_REG_010200_000014 = `
  SELECT COALESCE(SUM(TASK_STS_CD = 'DONE'), 0)       AS doneCnt,
         COALESCE(SUM(TASK_STS_CD = 'DELAYED'), 0)    AS delayedCnt,
         COALESCE(SUM(TASK_STS_CD = 'INCOMPLETE'), 0) AS incompleteCnt,
         COALESCE(SUM(TASK_STS_CD = 'PENDING'), 0)    AS pendingCnt
    FROM TB_TASK_ITEM
   WHERE ROOM_ID = ? AND DEL_YN = 'N'`;

/** 등록자 알림 등록 (참석이 어렵다는 응답) — noticeId, rcvUserId, noticeTitle, noticeCn, linkPgmId, taskId, regUserId, modUserId */
export const Query_A_Dawon_TSK_STS_REG_010200_000015 = `
  INSERT INTO TB_NOTICE_MSG (NOTICE_ID, RCV_USER_ID, NOTICE_TYPE_CD, NOTICE_TITLE, NOTICE_CN, LINK_PGM_ID, REF_ID, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, 'TASK', ?, ?, ?, ?, ?, ?)`;

/** 내 참석 확인만 갱신 (개인 상태·사유는 그대로) — confirmStsCd, modUserId, taskId, userId */
export const Query_A_Dawon_TSK_STS_REG_010200_000017 = `
  UPDATE TB_TASK_MBR SET CONFIRM_STS_CD = ?, CONFIRM_DT = NOW(), MOD_USER_ID = ? WHERE TASK_ID = ? AND USER_ID = ?`;

/** 업무 잠금 (상태 변경을 한 줄로 세움, FOR UPDATE) — taskId */
export const Query_A_Dawon_TSK_STS_REG_010200_000016 = `
  SELECT TASK_ID AS taskId FROM TB_TASK_ITEM WHERE TASK_ID = ? AND DEL_YN = 'N' FOR UPDATE`;
