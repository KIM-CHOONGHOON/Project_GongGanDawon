// Query_W_Dawon_TSK_STS_REG_510200 — 업무 상태 이력·증빙 관리 (WEB 관리자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_TSK_STS_REG_510200 (업무 상태 이력·증빙 관리).md §2 · 2027-01-01 작성 (D-67)

// taskStsCd ×2, taskTypeCd ×2, fromDt ×2, toDt ×2, roomId ×2, 담당자 like ×2, 제목 like ×2
const WHERE = `
   WHERE T.DEL_YN = 'N'
     AND (? IS NULL OR T.TASK_STS_CD = ?) AND (? IS NULL OR T.TASK_TYPE_CD = ?)
     AND (? IS NULL OR T.DUE_DT >= ?) AND (? IS NULL OR T.DUE_DT < DATE_ADD(?, INTERVAL 1 DAY))
     AND (? IS NULL OR T.ROOM_ID = ?)
     AND (? IS NULL OR EXISTS (SELECT 1 FROM TB_TASK_MBR X JOIN TB_USER XU ON XU.USER_ID = X.USER_ID WHERE X.TASK_ID = T.TASK_ID AND X.DEL_YN = 'N' AND XU.USER_NM LIKE ?))
     AND (? IS NULL OR T.TASK_TITLE LIKE ?)`;

/** 전체 업무 목록 (상태·유형·마감 기간·대화방·담당자·제목, 증빙 수, 페이징) — 조건 14개, size, offset */
export const Query_W_Dawon_TSK_STS_REG_510200_000001 = `
  SELECT T.TASK_ID AS taskId, T.TASK_STS_CD AS taskStsCd, T.TASK_TYPE_CD AS taskTypeCd, T.TASK_TITLE AS taskTitle, T.ROOM_ID AS roomId,
         COALESCE(R.ROOM_NM, (SELECT GROUP_CONCAT(XU.USER_NM ORDER BY XM.JOIN_DT, XM.USER_ID SEPARATOR ' ↔ ')
                                FROM TB_CHAT_ROOM_MBR XM JOIN TB_USER XU ON XU.USER_ID = XM.USER_ID WHERE XM.ROOM_ID = R.ROOM_ID), '이름 없는 대화방') AS roomNm,
         U.USER_NM AS assigneeUserNm, (SELECT COUNT(*) FROM TB_TASK_MBR X WHERE X.TASK_ID = T.TASK_ID AND X.DEL_YN = 'N') AS mbrCnt,
         T.DUE_DT AS dueDt, T.ALL_DAY_YN AS allDayYn, T.CHANGED_DUE_DT AS changedDueDt,
         (SELECT MAX(L.REG_DT) FROM TB_TASK_STATUS_LOG L WHERE L.TASK_ID = T.TASK_ID) AS lastStsDt,
         (SELECT COUNT(*) FROM TB_COMM_FILE F WHERE F.REF_TYPE_CD = 'TASK' AND F.REF_ID = T.TASK_ID AND F.DEL_YN = 'N') AS fileCnt
    FROM TB_TASK_ITEM T
    JOIN TB_CHAT_ROOM R ON R.ROOM_ID = T.ROOM_ID
    JOIN TB_USER U ON U.USER_ID = T.ASSIGNEE_USER_ID${WHERE}
   ORDER BY T.DUE_DT DESC, T.TASK_ID DESC
   LIMIT ? OFFSET ?`;

/** 전체 업무 건수 — 조건 14개 */
export const Query_W_Dawon_TSK_STS_REG_510200_000002 = `
  SELECT COUNT(*) AS totalCnt FROM TB_TASK_ITEM T${WHERE}`;

/** 업무 상세 — taskId */
export const Query_W_Dawon_TSK_STS_REG_510200_000003 = `
  SELECT T.TASK_ID AS taskId, T.ROOM_ID AS roomId, T.TASK_STS_CD AS taskStsCd, T.TASK_TYPE_CD AS taskTypeCd, T.TASK_TITLE AS taskTitle, T.TASK_CN AS taskCn, T.PLACE_NM AS placeNm,
         T.START_DT AS startDt, T.DUE_DT AS dueDt, T.ALL_DAY_YN AS allDayYn, T.CHANGED_DUE_DT AS changedDueDt, T.REG_DT AS regDt, U.USER_NM AS regUserNm, R.DEL_YN AS closedYn,
         COALESCE(R.ROOM_NM, (SELECT GROUP_CONCAT(XU.USER_NM ORDER BY XM.JOIN_DT, XM.USER_ID SEPARATOR ' ↔ ')
                                FROM TB_CHAT_ROOM_MBR XM JOIN TB_USER XU ON XU.USER_ID = XM.USER_ID WHERE XM.ROOM_ID = R.ROOM_ID), '이름 없는 대화방') AS roomNm
    FROM TB_TASK_ITEM T
    JOIN TB_CHAT_ROOM R ON R.ROOM_ID = T.ROOM_ID
    LEFT JOIN TB_USER U ON U.USER_ID = T.REG_USER_ID
   WHERE T.TASK_ID = ? AND T.DEL_YN = 'N'`;

/** 상태 이력·증빙 파일 목록 (파일 상태·만료일시, 삭제한 파일 포함) — taskId */
export const Query_W_Dawon_TSK_STS_REG_510200_000004 = `
  SELECT L.STS_LOG_ID AS stsLogId, L.BEFORE_STS_CD AS beforeStsCd, L.AFTER_STS_CD AS afterStsCd, L.REASON_CD AS reasonCd, L.REASON_CN AS reasonCn, L.CHANGED_DUE_DT AS changedDueDt,
         U.USER_NM AS regUserNm, L.REG_DT AS regDt, F.FILE_ID AS fileId, F.FILE_TYPE_CD AS fileTypeCd, F.ORG_FILE_NM AS orgFileNm, F.FILE_SIZE AS fileSize, F.EXPIRE_DT AS expireDt,
         CASE WHEN F.FILE_STS_CD = 'ACTIVE' AND F.EXPIRE_DT <= NOW() THEN 'EXPIRED' ELSE F.FILE_STS_CD END AS fileStsCd
    FROM TB_TASK_STATUS_LOG L
    LEFT JOIN TB_USER U ON U.USER_ID = L.REG_USER_ID
    LEFT JOIN TB_COMM_FILE F ON F.STS_LOG_ID = L.STS_LOG_ID
   WHERE L.TASK_ID = ?
   ORDER BY L.STS_LOG_ID DESC, F.FILE_ID`;

/** 삭제할 증빙 파일 잠금 조회 (보관 중인 것만, FOR UPDATE) — taskId, fileIds(쉼표로 이은 글) */
export const Query_W_Dawon_TSK_STS_REG_510200_000005 = `
  SELECT FILE_ID AS fileId, REG_USER_ID AS regUserId
    FROM TB_COMM_FILE
   WHERE REF_TYPE_CD = 'TASK' AND REF_ID = ? AND FIND_IN_SET(FILE_ID, ?) > 0 AND FILE_STS_CD = 'ACTIVE' AND EXPIRE_DT > NOW()
     FOR UPDATE`;

/** 증빙 파일 삭제 (FILE_STS_CD=DELETED, 저장 파일은 만료 배치가 지움) — 관리자ID, fileIds(쉼표로 이은 글) */
export const Query_W_Dawon_TSK_STS_REG_510200_000006 = `
  UPDATE TB_COMM_FILE SET FILE_STS_CD = 'DELETED', DEL_YN = 'Y', MOD_USER_ID = ? WHERE FIND_IN_SET(FILE_ID, ?) > 0`;

/** 삭제 안내 시스템 메시지 등록 — msgId, roomId, 관리자ID, msgCn, 관리자ID ×2 */
export const Query_W_Dawon_TSK_STS_REG_510200_000007 = `
  INSERT INTO TB_CHAT_MSG (MSG_ID, ROOM_ID, SEND_USER_ID, MSG_TYPE_CD, MSG_CN, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, ?, 'SYSTEM', ?, ?, ?)`;

/** 대화방 최근 메시지 갱신 — msgId, 관리자ID, roomId */
export const Query_W_Dawon_TSK_STS_REG_510200_000008 = `
  UPDATE TB_CHAT_ROOM SET LAST_MSG_ID = ?, LAST_MSG_DT = NOW(), MOD_USER_ID = ? WHERE ROOM_ID = ?`;

/** 업로더 알림 등록 (삭제 사유) — noticeId, rcvUserId, title, cn, taskId, 관리자ID ×2 */
export const Query_W_Dawon_TSK_STS_REG_510200_000009 = `
  INSERT INTO TB_NOTICE_MSG (NOTICE_ID, RCV_USER_ID, NOTICE_TYPE_CD, NOTICE_TITLE, NOTICE_CN, LINK_PGM_ID, REF_ID, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, 'TASK', ?, ?, 'W_Dawon_TSK_STS_REG_010200', ?, ?, ?)`;

/** 참석자·담당자별 상태 목록 — taskId */
export const Query_W_Dawon_TSK_STS_REG_510200_000010 = `
  SELECT TM.USER_ID AS userId, U.USER_NM AS userNm, TM.TASK_MBR_ROLE_CD AS taskMbrRoleCd, TM.CONFIRM_STS_CD AS confirmStsCd, TM.TASK_STS_CD AS taskStsCd, TM.DONE_DT AS doneDt, COALESCE(M.LEAVE_YN, 'Y') AS leftYn
    FROM TB_TASK_MBR TM
    JOIN TB_TASK_ITEM T ON T.TASK_ID = TM.TASK_ID
    JOIN TB_USER U ON U.USER_ID = TM.USER_ID
    LEFT JOIN TB_CHAT_ROOM_MBR M ON M.ROOM_ID = T.ROOM_ID AND M.USER_ID = TM.USER_ID
   WHERE TM.TASK_ID = ? AND TM.DEL_YN = 'N'
   ORDER BY (TM.TASK_MBR_ROLE_CD = 'ASSIGNEE') DESC, U.USER_NM`;

/** 증빙 파일 열기 (보관 기간 확인) — fileId */
export const Query_W_Dawon_TSK_STS_REG_510200_000011 = `
  SELECT SAVE_KEY AS saveKey, ORG_FILE_NM AS orgFileNm, MIME_TYPE AS mimeType, FILE_TYPE_CD AS fileTypeCd,
         CASE WHEN FILE_STS_CD = 'ACTIVE' AND EXPIRE_DT <= NOW() THEN 'EXPIRED' ELSE FILE_STS_CD END AS fileStsCd
    FROM TB_COMM_FILE
   WHERE FILE_ID = ? AND REF_TYPE_CD = 'TASK'`;

/** 참여자별 안 읽은 수 (실시간 발신용) — roomId */
export const Query_W_Dawon_TSK_STS_REG_510200_000012 = `
  SELECT M.USER_ID AS userId,
         (SELECT COUNT(*) FROM TB_CHAT_MSG X
           WHERE X.ROOM_ID = M.ROOM_ID AND X.DEL_YN = 'N' AND X.SEND_USER_ID <> M.USER_ID AND X.MSG_ID > COALESCE(M.LAST_READ_MSG_ID, '')) AS unreadCnt
    FROM TB_CHAT_ROOM_MBR M
   WHERE M.ROOM_ID = ? AND M.LEAVE_YN = 'N'`;

/** 대화방 현황 집계 (실시간 발신용) — roomId */
export const Query_W_Dawon_TSK_STS_REG_510200_000013 = `
  SELECT COALESCE(SUM(TASK_STS_CD = 'DONE'), 0) AS doneCnt, COALESCE(SUM(TASK_STS_CD = 'DELAYED'), 0) AS delayedCnt,
         COALESCE(SUM(TASK_STS_CD = 'INCOMPLETE'), 0) AS incompleteCnt, COALESCE(SUM(TASK_STS_CD = 'PENDING'), 0) AS pendingCnt
    FROM TB_TASK_ITEM
   WHERE ROOM_ID = ? AND DEL_YN = 'N'`;
