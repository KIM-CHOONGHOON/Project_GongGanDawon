// Query_A_Dawon_CHT_ROM_DTL_020000 — 실시간 대화방 메인 (안드로이드, 2027-01-01 D-72)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_CHT_ROM_DTL_020000 (실시간 대화방 메인).md §2
// Query ID 1개 = SQL 1개, Placeholder 바인딩만 씁니다.
// 2026-12-25 1단계(대화) 구현: _000001~_000008 + 신규 _000032~_000036 (D-32 대화명·나가기·재연결 보충).
// 2027-01-01 D-63: 할 일 탭(_000027), 나간 사람을 뺀 상태 재계산(_000062·_000063). 알림 단계·초대·파일(_000009~_000011, _000029~_000031)은 해당 기능 개발 때 구현합니다.
// 배송 Query(_000012~_000026, _000028, _000037~_000056, _000058~_000061)는 2027-01-01 폐지했습니다(D-53). 번호는 다시 쓰지 않습니다.
// 표시 이름 = 방 대화명 → 회원 대화명 → 실명 (D-32). 이 방에 들어온 적 없는 보낸 사람은 업무를 배정한 관리자이므로 이름 대신 '공간다원 관리자'(adminYn='Y', 2027-01-01 D-67).

/** 참여자 여부 확인 — 방 운영(DEL_YN)·내 행(LEAVE_YN)을 함께 돌려줍니다. userId, roomId */
export const Query_A_Dawon_CHT_ROM_DTL_020000_000001 = `
  SELECT R.ROOM_ID         AS roomId,
         R.ROOM_TYPE_CD    AS roomTypeCd,
         R.ROOM_NM         AS roomNm,
         R.DEL_YN          AS delYn,
         R.LAST_MSG_ID     AS lastMsgId,
         M.USER_ID         AS mbrUserId,
         M.LEAVE_YN        AS leaveYn,
         M.ROOM_ROLE_CD    AS roomRoleCd,
         M.LAST_READ_MSG_ID AS lastReadMsgId
    FROM TB_CHAT_ROOM R
    LEFT JOIN TB_CHAT_ROOM_MBR M
      ON M.ROOM_ID = R.ROOM_ID
     AND M.USER_ID = ?
   WHERE R.ROOM_ID = ?`;

/** 대화방 참여자 목록 (퇴장 회원 포함, Service 가 나눔) — roomId */
export const Query_A_Dawon_CHT_ROM_DTL_020000_000002 = `
  SELECT M.USER_ID          AS userId,
         M.ROOM_ROLE_CD     AS roomRoleCd,
         M.ROOM_NICK_NM     AS roomNickNm,
         U.NICK_NM          AS nickNm,
         U.USER_NM          AS userNm,
         U.USER_TYPE_CD     AS userTypeCd,
         M.LAST_READ_MSG_ID AS lastReadMsgId,
         M.NOTI_LEVEL_CD    AS notiLevelCd,
         M.LEAVE_YN         AS leaveYn,
         M.JOIN_DT          AS joinDt
    FROM TB_CHAT_ROOM_MBR M
    JOIN TB_USER U
      ON U.USER_ID = M.USER_ID
   WHERE M.ROOM_ID = ?
   ORDER BY (M.ROOM_ROLE_CD = 'OWNER') DESC, M.JOIN_DT, M.USER_ID`;

/** 메시지 목록 — beforeMsgId(NULL 이면 최신) 보다 작은 31건(30건 + 더 있음 확인). roomId, beforeMsgId ×2 */
export const Query_A_Dawon_CHT_ROM_DTL_020000_000003 = `
  SELECT M.MSG_ID       AS msgId,
         M.SEND_USER_ID AS sendUserId,
         CASE WHEN RM.USER_ID IS NULL THEN '공간다원 관리자' ELSE COALESCE(NULLIF(RM.ROOM_NICK_NM, ''), NULLIF(U.NICK_NM, ''), U.USER_NM) END AS sendDispNm,
         CASE WHEN RM.USER_ID IS NULL THEN 'Y' ELSE 'N' END AS adminYn,
         M.MSG_TYPE_CD  AS msgTypeCd,
         M.MSG_CN       AS msgCn,
         M.TASK_ID      AS taskId,
         T.TASK_TYPE_CD AS taskTypeCd,
         T.TASK_TITLE   AS taskTitle,
         T.START_DT     AS startDt,
         T.DUE_DT       AS dueDt,
         T.ALL_DAY_YN   AS allDayYn,
         T.TASK_STS_CD  AS taskStsCd,
         T.DEL_YN       AS taskDelYn,
         M.REG_DT       AS regDt
    FROM TB_CHAT_MSG M
    JOIN TB_USER U
      ON U.USER_ID = M.SEND_USER_ID
    LEFT JOIN TB_CHAT_ROOM_MBR RM
      ON RM.ROOM_ID = M.ROOM_ID
     AND RM.USER_ID = M.SEND_USER_ID
    LEFT JOIN TB_TASK_ITEM T
      ON T.TASK_ID = M.TASK_ID
   WHERE M.ROOM_ID = ?
     AND M.DEL_YN = 'N'
     AND (? IS NULL OR M.MSG_ID < ?)
   ORDER BY M.MSG_ID DESC
   LIMIT 31`;

/** 메시지 등록 (TEXT·FILE·SYSTEM) — msgId, roomId, sendUserId, msgTypeCd, msgCn, regUserId, modUserId */
export const Query_A_Dawon_CHT_ROM_DTL_020000_000004 = `
  INSERT INTO TB_CHAT_MSG (MSG_ID, ROOM_ID, SEND_USER_ID, MSG_TYPE_CD, MSG_CN, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, ?, ?, ?, ?, ?)`;

/** 대화방 최근 메시지 갱신 — lastMsgId, modUserId, roomId */
export const Query_A_Dawon_CHT_ROM_DTL_020000_000005 = `
  UPDATE TB_CHAT_ROOM
     SET LAST_MSG_ID = ?,
         LAST_MSG_DT = NOW(),
         MOD_USER_ID = ?
   WHERE ROOM_ID = ?`;

/**
 * 읽음 위치 갱신 — 지금 값보다 크고 방의 최근 메시지를 넘지 않을 때만
 * lastReadMsgId, modUserId, roomId, userId, lastReadMsgId, lastReadMsgId, roomId
 */
export const Query_A_Dawon_CHT_ROM_DTL_020000_000006 = `
  UPDATE TB_CHAT_ROOM_MBR
     SET LAST_READ_MSG_ID = ?,
         MOD_USER_ID = ?
   WHERE ROOM_ID = ?
     AND USER_ID = ?
     AND LEAVE_YN = 'N'
     AND (LAST_READ_MSG_ID IS NULL OR LAST_READ_MSG_ID < ?)
     AND ? <= (SELECT R.LAST_MSG_ID FROM TB_CHAT_ROOM R WHERE R.ROOM_ID = ?)`;

/** 현황 요약 바 집계 — roomId */
export const Query_A_Dawon_CHT_ROM_DTL_020000_000007 = `
  SELECT COALESCE(SUM(TASK_STS_CD = 'DONE'), 0)       AS doneCnt,
         COALESCE(SUM(TASK_STS_CD = 'DELAYED'), 0)    AS delayedCnt,
         COALESCE(SUM(TASK_STS_CD = 'INCOMPLETE'), 0) AS incompleteCnt,
         COALESCE(SUM(TASK_STS_CD = 'PENDING'), 0)    AS pendingCnt
    FROM TB_TASK_ITEM
   WHERE ROOM_ID = ?
     AND DEL_YN = 'N'`;

/** 친구 여부 확인 (1:1 발신) — 내 행·상대 행 상태. userId, peerUserId, peerUserId, userId */
export const Query_A_Dawon_CHT_ROM_DTL_020000_000008 = `
  SELECT (SELECT F.FRIEND_STS_CD FROM TB_USER_FRIEND F
           WHERE F.USER_ID = ? AND F.FRIEND_USER_ID = ? AND F.DEL_YN = 'N') AS myStsCd,
         (SELECT B.FRIEND_STS_CD FROM TB_USER_FRIEND B
           WHERE B.USER_ID = ? AND B.FRIEND_USER_ID = ? AND B.DEL_YN = 'N') AS peerStsCd`;

/** 내 방 대화명 갱신 (D-32, NULL 이면 지움) — roomNickNm, modUserId, roomId, userId */
export const Query_A_Dawon_CHT_ROM_DTL_020000_000032 = `
  UPDATE TB_CHAT_ROOM_MBR
     SET ROOM_NICK_NM = ?,
         MOD_USER_ID = ?
   WHERE ROOM_ID = ?
     AND USER_ID = ?
     AND LEAVE_YN = 'N'`;

/** 내 기본 대화명 갱신 (D-32, 모든 방, NULL 이면 지움) — nickNm, modUserId, userId */
export const Query_A_Dawon_CHT_ROM_DTL_020000_000033 = `
  UPDATE TB_USER
     SET NICK_NM = ?,
         MOD_USER_ID = ?
   WHERE USER_ID = ?
     AND DEL_YN = 'N'`;

/** 이후 메시지 (재연결 보충, 최대 200건) — roomId, afterMsgId */
export const Query_A_Dawon_CHT_ROM_DTL_020000_000034 = `
  SELECT M.MSG_ID       AS msgId,
         M.SEND_USER_ID AS sendUserId,
         CASE WHEN RM.USER_ID IS NULL THEN '공간다원 관리자' ELSE COALESCE(NULLIF(RM.ROOM_NICK_NM, ''), NULLIF(U.NICK_NM, ''), U.USER_NM) END AS sendDispNm,
         CASE WHEN RM.USER_ID IS NULL THEN 'Y' ELSE 'N' END AS adminYn,
         M.MSG_TYPE_CD  AS msgTypeCd,
         M.MSG_CN       AS msgCn,
         M.TASK_ID      AS taskId,
         T.TASK_TYPE_CD AS taskTypeCd,
         T.TASK_TITLE   AS taskTitle,
         T.START_DT     AS startDt,
         T.DUE_DT       AS dueDt,
         T.ALL_DAY_YN   AS allDayYn,
         T.TASK_STS_CD  AS taskStsCd,
         T.DEL_YN       AS taskDelYn,
         M.REG_DT       AS regDt
    FROM TB_CHAT_MSG M
    JOIN TB_USER U
      ON U.USER_ID = M.SEND_USER_ID
    LEFT JOIN TB_CHAT_ROOM_MBR RM
      ON RM.ROOM_ID = M.ROOM_ID
     AND RM.USER_ID = M.SEND_USER_ID
    LEFT JOIN TB_TASK_ITEM T
      ON T.TASK_ID = M.TASK_ID
   WHERE M.ROOM_ID = ?
     AND M.DEL_YN = 'N'
     AND M.MSG_ID > ?
   ORDER BY M.MSG_ID ASC
   LIMIT 200`;

/** 참여자별 안 읽은 수 (room:updated 발신용) — roomId */
export const Query_A_Dawon_CHT_ROM_DTL_020000_000035 = `
  SELECT M.USER_ID AS userId,
         (SELECT COUNT(*) FROM TB_CHAT_MSG X
           WHERE X.ROOM_ID = M.ROOM_ID
             AND X.DEL_YN = 'N'
             AND X.SEND_USER_ID <> M.USER_ID
             AND X.MSG_ID > COALESCE(M.LAST_READ_MSG_ID, '')) AS unreadCnt
    FROM TB_CHAT_ROOM_MBR M
   WHERE M.ROOM_ID = ?
     AND M.LEAVE_YN = 'N'`;

/** 대화방 나가기 (D-32, 회원 그룹방·직원 상담방만) — modUserId, roomId, userId */
export const Query_A_Dawon_CHT_ROM_DTL_020000_000036 = `
  UPDATE TB_CHAT_ROOM_MBR
     SET LEAVE_YN = 'Y',
         LEAVE_DT = NOW(),
         MOD_USER_ID = ?
   WHERE ROOM_ID = ?
     AND USER_ID = ?
     AND LEAVE_YN = 'N'`;

/** 방 이름 변경 — roomNm, modUserId, roomId */
export const Query_A_Dawon_CHT_ROM_DTL_020000_000057 = `
  UPDATE TB_CHAT_ROOM
     SET ROOM_NM = ?,
         MOD_USER_ID = ?
   WHERE ROOM_ID = ?
     AND DEL_YN = 'N'`;

/** 할 일 탭 목록 (팀·참석자 확인 현황, 끝나지 않은 것 먼저, 최대 200건) — userId, roomId, myYn, taskStsCd ×2 */
export const Query_A_Dawon_CHT_ROM_DTL_020000_000027 = `
  SELECT T.TASK_ID AS taskId, T.TASK_TYPE_CD AS taskTypeCd, T.TASK_TITLE AS taskTitle, T.START_DT AS startDt, T.DUE_DT AS dueDt, T.ALL_DAY_YN AS allDayYn,
         T.CHANGED_DUE_DT AS changedDueDt, T.TASK_STS_CD AS taskStsCd, TE.TEAM_NM AS teamNm, MY.CONFIRM_STS_CD AS myConfirmStsCd,
         (T.TASK_STS_CD = 'PENDING' AND T.DUE_DT <= DATE_ADD(NOW(), INTERVAL 24 HOUR)) AS soonYn,
         (SELECT GROUP_CONCAT(COALESCE(NULLIF(M.ROOM_NICK_NM, ''), NULLIF(U.NICK_NM, ''), U.USER_NM) ORDER BY U.USER_ID SEPARATOR ', ')
            FROM TB_TASK_MBR TM
            JOIN TB_USER U ON U.USER_ID = TM.USER_ID
            LEFT JOIN TB_CHAT_ROOM_MBR M ON M.ROOM_ID = T.ROOM_ID AND M.USER_ID = TM.USER_ID
           WHERE TM.TASK_ID = T.TASK_ID AND TM.DEL_YN = 'N' AND TM.TASK_MBR_ROLE_CD = 'ASSIGNEE') AS assigneeNms
    FROM TB_TASK_ITEM T
    LEFT JOIN TB_TASK_MBR MY ON MY.TASK_ID = T.TASK_ID AND MY.USER_ID = ? AND MY.DEL_YN = 'N'
    LEFT JOIN TB_CHAT_ROOM_TEAM TE ON TE.TEAM_ID = T.TEAM_ID
   WHERE T.ROOM_ID = ? AND T.DEL_YN = 'N'
     AND (? = 'N' OR MY.USER_ID IS NOT NULL)
     AND (? IS NULL OR T.TASK_STS_CD = ?)
   ORDER BY FIELD(T.TASK_STS_CD, 'INCOMPLETE', 'DELAYED', 'PENDING', 'DONE'), IF(T.TASK_STS_CD = 'DONE', NULL, T.DUE_DT), T.DUE_DT DESC
   LIMIT 200`;

/** 나간 회원이 맡은 업무의 참석자 상태 (상태 재계산용, FOR UPDATE) — roomId, userId(나간 회원) */
export const Query_A_Dawon_CHT_ROM_DTL_020000_000062 = `
  SELECT T.TASK_ID AS taskId, T.TASK_STS_CD AS taskStsCd, TM.TASK_MBR_ROLE_CD AS taskMbrRoleCd, TM.TASK_STS_CD AS mbrStsCd, COALESCE(M.LEAVE_YN, 'Y') AS leftYn
    FROM TB_TASK_ITEM T
    JOIN TB_TASK_MBR X ON X.TASK_ID = T.TASK_ID AND X.DEL_YN = 'N'
    JOIN TB_TASK_MBR TM ON TM.TASK_ID = T.TASK_ID AND TM.DEL_YN = 'N'
    LEFT JOIN TB_CHAT_ROOM_MBR M ON M.ROOM_ID = T.ROOM_ID AND M.USER_ID = TM.USER_ID
   WHERE T.ROOM_ID = ? AND X.USER_ID = ? AND T.DEL_YN = 'N'
   ORDER BY T.TASK_ID
     FOR UPDATE`;

/** 업무 전체 상태 갱신 (나간 사람을 뺀 재계산) — taskStsCd, taskStsCd, modUserId, taskId */
export const Query_A_Dawon_CHT_ROM_DTL_020000_000063 = `
  UPDATE TB_TASK_ITEM SET DONE_DT = IF(? = 'DONE', COALESCE(DONE_DT, NOW()), NULL), TASK_STS_CD = ?, MOD_USER_ID = ? WHERE TASK_ID = ?`;

/** 참여자와 나의 친구 관계 (2027-01-01, D-64) — userId, userId, roomId */
export const Query_A_Dawon_CHT_ROM_DTL_020000_000064 = `
  SELECT M.USER_ID AS userId, F.FRIEND_STS_CD AS myStsCd, B.FRIEND_STS_CD AS peerStsCd
    FROM TB_CHAT_ROOM_MBR M
    LEFT JOIN TB_USER_FRIEND F ON F.USER_ID = ? AND F.FRIEND_USER_ID = M.USER_ID AND F.DEL_YN = 'N'
    LEFT JOIN TB_USER_FRIEND B ON B.USER_ID = M.USER_ID AND B.FRIEND_USER_ID = ? AND B.DEL_YN = 'N'
   WHERE M.ROOM_ID = ? AND M.LEAVE_YN = 'N'`;
