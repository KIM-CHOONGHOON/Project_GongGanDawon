// Query_A_Dawon_TSK_CAL_LST_040000 — 팀 일정 달력 (안드로이드, 2027-01-01 D-72)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_TSK_CAL_LST_040000 (팀 일정 달력).md §2 · 2027-01-01 작성 (D-63)
// Query ID 1개 = SQL 1개, Placeholder 바인딩만 씁니다. 표시 이름 = 방 대화명 → 회원 대화명 → 실명 (D-32).

/** 대화방 참여자 확인 — userId, roomId */
export const Query_A_Dawon_TSK_CAL_LST_040000_000001 = `
  SELECT M.LEAVE_YN AS leaveYn
    FROM TB_CHAT_ROOM R
    LEFT JOIN TB_CHAT_ROOM_MBR M ON M.ROOM_ID = R.ROOM_ID AND M.USER_ID = ?
   WHERE R.ROOM_ID = ?`;

/** 팀 목록 — roomId */
export const Query_A_Dawon_TSK_CAL_LST_040000_000002 = `
  SELECT TEAM_ID AS teamId, TEAM_NM AS teamNm
    FROM TB_CHAT_ROOM_TEAM
   WHERE ROOM_ID = ? AND DEL_YN = 'N'
   ORDER BY SORT_ORD, TEAM_ID`;

/** 기간 일정 목록 (대화방·팀·내 일정·상태 필터, 확인·완료 인원) — userId, userId, roomId ×2, teamId ×2, myYn, taskStsCds ×2, toDt(끝 날짜), fromDt */
export const Query_A_Dawon_TSK_CAL_LST_040000_000003 = `
  SELECT T.TASK_ID AS taskId, T.ROOM_ID AS roomId, T.TASK_TYPE_CD AS taskTypeCd, T.TASK_TITLE AS taskTitle, T.PLACE_NM AS placeNm,
         T.START_DT AS startDt, T.DUE_DT AS dueDt, T.CHANGED_DUE_DT AS changedDueDt, T.ALL_DAY_YN AS allDayYn, T.TASK_STS_CD AS taskStsCd,
         T.TEAM_ID AS teamId, TE.TEAM_NM AS teamNm, MY.CONFIRM_STS_CD AS myConfirmStsCd,
         C.mbrCnt, C.acceptCnt, C.waitCnt, C.doneCnt
    FROM TB_TASK_ITEM T
    JOIN TB_CHAT_ROOM R ON R.ROOM_ID = T.ROOM_ID
    JOIN TB_CHAT_ROOM_MBR RM ON RM.ROOM_ID = T.ROOM_ID AND RM.USER_ID = ? AND RM.LEAVE_YN = 'N'
    LEFT JOIN TB_TASK_MBR MY ON MY.TASK_ID = T.TASK_ID AND MY.USER_ID = ? AND MY.DEL_YN = 'N'
    LEFT JOIN TB_CHAT_ROOM_TEAM TE ON TE.TEAM_ID = T.TEAM_ID
    LEFT JOIN (SELECT TM.TASK_ID, COUNT(*) AS mbrCnt, SUM(TM.CONFIRM_STS_CD = 'ACCEPT') AS acceptCnt, SUM(TM.CONFIRM_STS_CD = 'WAIT') AS waitCnt, SUM(TM.TASK_STS_CD = 'DONE') AS doneCnt
                 FROM TB_TASK_MBR TM
                 JOIN TB_TASK_ITEM TI ON TI.TASK_ID = TM.TASK_ID
                 JOIN TB_CHAT_ROOM_MBR CM ON CM.ROOM_ID = TI.ROOM_ID AND CM.USER_ID = TM.USER_ID AND CM.LEAVE_YN = 'N'
                WHERE TM.DEL_YN = 'N'
                GROUP BY TM.TASK_ID) C ON C.TASK_ID = T.TASK_ID
   WHERE T.DEL_YN = 'N'
     AND (? IS NULL OR T.ROOM_ID = ?)
     AND (? IS NULL OR T.TEAM_ID = ?)
     AND (? = 'N' OR (MY.USER_ID IS NOT NULL AND R.DEL_YN = 'N'))
     AND (? IS NULL OR FIND_IN_SET(T.TASK_STS_CD, ?) > 0)
     AND COALESCE(T.START_DT, T.DUE_DT) < DATE_ADD(?, INTERVAL 1 DAY)
     AND COALESCE(T.CHANGED_DUE_DT, T.DUE_DT) >= ?
   ORDER BY T.ALL_DAY_YN DESC, COALESCE(T.START_DT, T.DUE_DT), T.TASK_ID
   LIMIT 501`;

/** 내 대화방 목록 (필터용, 1:1 방은 상대 이름) — userId ×2 */
export const Query_A_Dawon_TSK_CAL_LST_040000_000007 = `
  SELECT R.ROOM_ID AS roomId,
         COALESCE(R.ROOM_NM, (SELECT COALESCE(NULLIF(M.ROOM_NICK_NM, ''), NULLIF(U.NICK_NM, ''), U.USER_NM)
                                FROM TB_CHAT_ROOM_MBR M
                                JOIN TB_USER U ON U.USER_ID = M.USER_ID
                               WHERE M.ROOM_ID = R.ROOM_ID AND M.USER_ID <> ?
                               LIMIT 1), '대화방') AS roomNm
    FROM TB_CHAT_ROOM R
    JOIN TB_CHAT_ROOM_MBR ME ON ME.ROOM_ID = R.ROOM_ID AND ME.USER_ID = ? AND ME.LEAVE_YN = 'N'
   ORDER BY R.DEL_YN, R.LAST_MSG_DT DESC`;
