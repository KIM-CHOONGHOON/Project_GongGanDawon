// Query_A_Dawon_TSK_STS_DSH_020000 — 대화방 실시간 현황 대시보드 (안드로이드, 2027-01-01 D-72)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_TSK_STS_DSH_020000 (대화방 실시간 현황 대시보드).md §2 · 2027-01-01 작성 (D-63)
// Query ID 1개 = SQL 1개, Placeholder 바인딩만 씁니다. 표시 이름 = 방 대화명 → 회원 대화명 → 실명 (D-32).

/** 참여자 여부 확인과 방 이름 (1:1 방은 상대 이름) — userId ×2, roomId */
export const Query_A_Dawon_TSK_STS_DSH_020000_000001 = `
  SELECT COALESCE(R.ROOM_NM, (SELECT COALESCE(NULLIF(M.ROOM_NICK_NM, ''), NULLIF(U.NICK_NM, ''), U.USER_NM)
                                FROM TB_CHAT_ROOM_MBR M
                                JOIN TB_USER U ON U.USER_ID = M.USER_ID
                               WHERE M.ROOM_ID = R.ROOM_ID AND M.USER_ID <> ?
                               LIMIT 1), '대화방') AS roomNm,
         ME.LEAVE_YN AS leaveYn
    FROM TB_CHAT_ROOM R
    LEFT JOIN TB_CHAT_ROOM_MBR ME ON ME.ROOM_ID = R.ROOM_ID AND ME.USER_ID = ?
   WHERE R.ROOM_ID = ?`;

/** 상태별 건수 집계 (유형·팀 필터) — roomId, taskTypeCd ×2, teamId ×2 */
export const Query_A_Dawon_TSK_STS_DSH_020000_000002 = `
  SELECT COUNT(*) AS totalCnt,
         COALESCE(SUM(T.TASK_STS_CD = 'DONE'), 0)       AS doneCnt,
         COALESCE(SUM(T.TASK_STS_CD = 'DELAYED'), 0)    AS delayedCnt,
         COALESCE(SUM(T.TASK_STS_CD = 'INCOMPLETE'), 0) AS incompleteCnt,
         COALESCE(SUM(T.TASK_STS_CD = 'PENDING'), 0)    AS pendingCnt
    FROM TB_TASK_ITEM T
   WHERE T.ROOM_ID = ?
     AND T.DEL_YN = 'N'
     AND (? IS NULL OR T.TASK_TYPE_CD = ?)
     AND (? IS NULL OR T.TEAM_ID = ?)`;

/** 참석자·담당자별 상태 집계 (개인 상태 기준, 나간 사람 제외) — roomId, taskTypeCd ×2, teamId ×2 */
export const Query_A_Dawon_TSK_STS_DSH_020000_000003 = `
  SELECT TM.USER_ID AS userId, COALESCE(NULLIF(M.ROOM_NICK_NM, ''), NULLIF(U.NICK_NM, ''), U.USER_NM) AS dispNm,
         SUM(TM.TASK_STS_CD = 'DONE') AS doneCnt, SUM(TM.TASK_STS_CD = 'DELAYED') AS delayedCnt,
         SUM(TM.TASK_STS_CD = 'INCOMPLETE') AS incompleteCnt, SUM(TM.TASK_STS_CD = 'PENDING') AS pendingCnt
    FROM TB_TASK_ITEM T
    JOIN TB_TASK_MBR TM ON TM.TASK_ID = T.TASK_ID AND TM.DEL_YN = 'N'
    JOIN TB_CHAT_ROOM_MBR M ON M.ROOM_ID = T.ROOM_ID AND M.USER_ID = TM.USER_ID AND M.LEAVE_YN = 'N'
    JOIN TB_USER U ON U.USER_ID = TM.USER_ID
   WHERE T.ROOM_ID = ?
     AND T.DEL_YN = 'N'
     AND (? IS NULL OR T.TASK_TYPE_CD = ?)
     AND (? IS NULL OR T.TEAM_ID = ?)
   GROUP BY TM.USER_ID, dispNm
   ORDER BY incompleteCnt DESC, delayedCnt DESC, pendingCnt DESC, dispNm`;

/** 지연·미완료 목록 (최신 사유 포함, 미완료 먼저, 최대 50건) — roomId, taskTypeCd ×2, teamId ×2 */
export const Query_A_Dawon_TSK_STS_DSH_020000_000004 = `
  SELECT T.TASK_ID AS taskId, T.TASK_TITLE AS taskTitle, T.TASK_STS_CD AS taskStsCd, T.DUE_DT AS dueDt, T.CHANGED_DUE_DT AS changedDueDt,
         COALESCE(NULLIF(M.ROOM_NICK_NM, ''), NULLIF(U.NICK_NM, ''), U.USER_NM) AS assigneeDispNm, L.REASON_CD AS reasonCd, L.REASON_CN AS reasonCn, L.REG_DT AS lastLogDt
    FROM TB_TASK_ITEM T
    JOIN TB_USER U ON U.USER_ID = T.ASSIGNEE_USER_ID
    LEFT JOIN TB_CHAT_ROOM_MBR M ON M.ROOM_ID = T.ROOM_ID AND M.USER_ID = T.ASSIGNEE_USER_ID
    LEFT JOIN TB_TASK_STATUS_LOG L
      ON L.STS_LOG_ID = (SELECT MAX(X.STS_LOG_ID) FROM TB_TASK_STATUS_LOG X WHERE X.TASK_ID = T.TASK_ID AND X.AFTER_STS_CD = T.TASK_STS_CD)
   WHERE T.ROOM_ID = ?
     AND T.DEL_YN = 'N'
     AND (? IS NULL OR T.TASK_TYPE_CD = ?)
     AND (? IS NULL OR T.TEAM_ID = ?)
     AND T.TASK_STS_CD IN ('INCOMPLETE', 'DELAYED')
   ORDER BY (T.TASK_STS_CD = 'INCOMPLETE') DESC, T.DUE_DT
   LIMIT 50`;

/** 마감 임박 목록 (24시간 이내와 마감이 지난 대기, 최대 50건) — roomId, taskTypeCd ×2, teamId ×2 */
export const Query_A_Dawon_TSK_STS_DSH_020000_000005 = `
  SELECT T.TASK_ID AS taskId, T.TASK_TITLE AS taskTitle, T.DUE_DT AS dueDt, COALESCE(NULLIF(M.ROOM_NICK_NM, ''), NULLIF(U.NICK_NM, ''), U.USER_NM) AS assigneeDispNm, IF(T.DUE_DT < NOW(), 'Y', 'N') AS overYn
    FROM TB_TASK_ITEM T
    JOIN TB_USER U ON U.USER_ID = T.ASSIGNEE_USER_ID
    LEFT JOIN TB_CHAT_ROOM_MBR M ON M.ROOM_ID = T.ROOM_ID AND M.USER_ID = T.ASSIGNEE_USER_ID
   WHERE T.ROOM_ID = ?
     AND T.DEL_YN = 'N'
     AND (? IS NULL OR T.TASK_TYPE_CD = ?)
     AND (? IS NULL OR T.TEAM_ID = ?)
     AND T.TASK_STS_CD = 'PENDING'
     AND T.DUE_DT <= DATE_ADD(NOW(), INTERVAL 24 HOUR)
   ORDER BY T.DUE_DT
   LIMIT 50`;

/** 팀 목록 (필터용) — roomId */
export const Query_A_Dawon_TSK_STS_DSH_020000_000006 = `
  SELECT TEAM_ID AS teamId, TEAM_NM AS teamNm
    FROM TB_CHAT_ROOM_TEAM
   WHERE ROOM_ID = ? AND DEL_YN = 'N'
   ORDER BY SORT_ORD, TEAM_ID`;

/** 참석 확인 현황 (끝나지 않은 일정 중 미확인·불참이 있는 것, 최대 50건) — roomId, taskTypeCd ×2, teamId ×2 */
export const Query_A_Dawon_TSK_STS_DSH_020000_000007 = `
  SELECT T.TASK_ID AS taskId, T.TASK_TITLE AS taskTitle, T.DUE_DT AS dueDt,
         SUM(TM.CONFIRM_STS_CD = 'WAIT') AS waitCnt, SUM(TM.CONFIRM_STS_CD = 'DECLINE') AS declineCnt
    FROM TB_TASK_ITEM T
    JOIN TB_TASK_MBR TM ON TM.TASK_ID = T.TASK_ID AND TM.DEL_YN = 'N'
    JOIN TB_CHAT_ROOM_MBR M ON M.ROOM_ID = T.ROOM_ID AND M.USER_ID = TM.USER_ID AND M.LEAVE_YN = 'N'
   WHERE T.ROOM_ID = ?
     AND T.DEL_YN = 'N'
     AND (? IS NULL OR T.TASK_TYPE_CD = ?)
     AND (? IS NULL OR T.TEAM_ID = ?)
     AND T.TASK_STS_CD <> 'DONE'
     AND T.DUE_DT >= NOW()
   GROUP BY T.TASK_ID, T.TASK_TITLE, T.DUE_DT
  HAVING waitCnt > 0 OR declineCnt > 0
   ORDER BY T.DUE_DT
   LIMIT 50`;
