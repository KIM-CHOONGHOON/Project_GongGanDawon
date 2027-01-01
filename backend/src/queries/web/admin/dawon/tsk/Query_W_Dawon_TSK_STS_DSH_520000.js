// Query_W_Dawon_TSK_STS_DSH_520000 — 전체 업무 현황 대시보드 (WEB 관리자, 조회만)
// 거래별 MD: docs/Web/Dawon/W_Dawon_TSK_STS_DSH_520000 (전체 업무 현황 대시보드).md §2 · 2027-01-01 작성 (D-67)
// 취소한 업무와 종료된 대화방의 업무는 빼고, 마감일 기준으로 셉니다.

// fromDt, toDt(그날 끝까지), taskTypeCd ×2
const BASE = `
    FROM TB_TASK_ITEM T
    JOIN TB_CHAT_ROOM R ON R.ROOM_ID = T.ROOM_ID AND R.DEL_YN = 'N'`;
const WHERE = `
   WHERE T.DEL_YN = 'N' AND T.DUE_DT >= ? AND T.DUE_DT < DATE_ADD(?, INTERVAL 1 DAY) AND (? IS NULL OR T.TASK_TYPE_CD = ?)`;
const COUNTS = `COUNT(*) AS totalCnt, COALESCE(SUM(T.TASK_STS_CD = 'DONE'), 0) AS doneCnt, COALESCE(SUM(T.TASK_STS_CD = 'DELAYED'), 0) AS delayedCnt,
         COALESCE(SUM(T.TASK_STS_CD = 'INCOMPLETE'), 0) AS incompleteCnt, COALESCE(SUM(T.TASK_STS_CD = 'PENDING'), 0) AS pendingCnt`;
const ROOM_NM = `COALESCE(R.ROOM_NM, (SELECT GROUP_CONCAT(XU.USER_NM ORDER BY XM.JOIN_DT, XM.USER_ID SEPARATOR ' ↔ ')
                                FROM TB_CHAT_ROOM_MBR XM JOIN TB_USER XU ON XU.USER_ID = XM.USER_ID WHERE XM.ROOM_ID = R.ROOM_ID), '이름 없는 대화방')`;

/** 전체 상태별 건수 (기간·유형) — 조건 4개 */
export const Query_W_Dawon_TSK_STS_DSH_520000_000001 = `
  SELECT ${COUNTS}${BASE}${WHERE}`;

/** 대화방별 상태 집계 (미완료·지연이 있는 곳, 많은 순 20개) — 조건 4개 */
export const Query_W_Dawon_TSK_STS_DSH_520000_000002 = `
  SELECT R.ROOM_ID AS roomId, ${ROOM_NM} AS roomNm, ${COUNTS}${BASE}${WHERE}
   GROUP BY R.ROOM_ID, R.ROOM_NM
  HAVING incompleteCnt + delayedCnt > 0
   ORDER BY incompleteCnt DESC, delayedCnt DESC, totalCnt DESC
   LIMIT 20`;

/** 담당자별 상태 집계 (개인 상태 기준, 대화방을 나간 사람 제외, 많은 순 20명) — 조건 4개 */
export const Query_W_Dawon_TSK_STS_DSH_520000_000003 = `
  SELECT TM.USER_ID AS userId, U.USER_NM AS userNm, COUNT(*) AS totalCnt, SUM(TM.TASK_STS_CD = 'DONE') AS doneCnt, SUM(TM.TASK_STS_CD = 'DELAYED') AS delayedCnt, SUM(TM.TASK_STS_CD = 'INCOMPLETE') AS incompleteCnt${BASE}
    JOIN TB_TASK_MBR TM ON TM.TASK_ID = T.TASK_ID AND TM.DEL_YN = 'N'
    JOIN TB_CHAT_ROOM_MBR M ON M.ROOM_ID = T.ROOM_ID AND M.USER_ID = TM.USER_ID AND M.LEAVE_YN = 'N'
    JOIN TB_USER U ON U.USER_ID = TM.USER_ID${WHERE}
   GROUP BY TM.USER_ID, U.USER_NM
  HAVING incompleteCnt + delayedCnt > 0
   ORDER BY incompleteCnt DESC, delayedCnt DESC, totalCnt DESC
   LIMIT 20`;

/** 일자별 상태 변경 추이 (최근 30일) — taskTypeCd ×2 */
export const Query_W_Dawon_TSK_STS_DSH_520000_000004 = `
  SELECT DATE_FORMAT(L.REG_DT, '%Y-%m-%d') AS dt, SUM(L.AFTER_STS_CD = 'DONE') AS doneCnt, SUM(L.AFTER_STS_CD = 'DELAYED') AS delayedCnt, SUM(L.AFTER_STS_CD = 'INCOMPLETE') AS incompleteCnt${BASE}
    JOIN TB_TASK_STATUS_LOG L ON L.TASK_ID = T.TASK_ID
   WHERE T.DEL_YN = 'N' AND L.REG_DT >= DATE_SUB(CURRENT_DATE, INTERVAL 29 DAY) AND (? IS NULL OR T.TASK_TYPE_CD = ?)
   GROUP BY dt`;

/** 지연·미완료 사유별 집계 — 조건 4개 */
export const Query_W_Dawon_TSK_STS_DSH_520000_000005 = `
  SELECT L.REASON_CD AS reasonCd, SUM(L.AFTER_STS_CD = 'DELAYED') AS delayedCnt, SUM(L.AFTER_STS_CD = 'INCOMPLETE') AS incompleteCnt${BASE}
    JOIN TB_TASK_STATUS_LOG L ON L.TASK_ID = T.TASK_ID AND L.AFTER_STS_CD IN ('DELAYED', 'INCOMPLETE') AND L.REASON_CD IS NOT NULL${WHERE}
   GROUP BY L.REASON_CD
   ORDER BY COUNT(*) DESC`;

/** 전체 지연·미완료 목록 (최신 사유, 미완료 먼저, 전체 건수, 페이징) — 조건 4개, taskStsCd ×2, size, offset */
export const Query_W_Dawon_TSK_STS_DSH_520000_000006 = `
  SELECT T.TASK_ID AS taskId, T.TASK_STS_CD AS taskStsCd, T.TASK_TITLE AS taskTitle, ${ROOM_NM} AS roomNm, U.USER_NM AS assigneeUserNm, T.DUE_DT AS dueDt, T.ALL_DAY_YN AS allDayYn, T.CHANGED_DUE_DT AS changedDueDt,
         L.REASON_CD AS reasonCd, L.REASON_CN AS reasonCn, GREATEST(DATEDIFF(CURRENT_DATE, T.DUE_DT), 0) AS elapsedDays, COUNT(*) OVER () AS totalCnt${BASE}
    JOIN TB_USER U ON U.USER_ID = T.ASSIGNEE_USER_ID
    LEFT JOIN TB_TASK_STATUS_LOG L ON L.STS_LOG_ID = (SELECT MAX(Y.STS_LOG_ID) FROM TB_TASK_STATUS_LOG Y WHERE Y.TASK_ID = T.TASK_ID AND Y.AFTER_STS_CD = T.TASK_STS_CD)${WHERE}
     AND T.TASK_STS_CD IN ('INCOMPLETE', 'DELAYED') AND (? IS NULL OR T.TASK_STS_CD = ?)
   ORDER BY (T.TASK_STS_CD = 'INCOMPLETE') DESC, T.DUE_DT, T.TASK_ID
   LIMIT ? OFFSET ?`;

/** 팀별 상태 집계 (미완료·지연이 있는 팀, 많은 순 20팀) — 조건 4개 */
export const Query_W_Dawon_TSK_STS_DSH_520000_000007 = `
  SELECT TE.TEAM_ID AS teamId, TE.TEAM_NM AS teamNm, ${ROOM_NM} AS roomNm, ${COUNTS}${BASE}
    JOIN TB_CHAT_ROOM_TEAM TE ON TE.TEAM_ID = T.TEAM_ID AND TE.DEL_YN = 'N'${WHERE}
   GROUP BY TE.TEAM_ID, TE.TEAM_NM, R.ROOM_ID, R.ROOM_NM
  HAVING incompleteCnt + delayedCnt > 0
   ORDER BY incompleteCnt DESC, delayedCnt DESC, totalCnt DESC
   LIMIT 20`;
