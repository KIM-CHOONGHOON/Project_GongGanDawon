// Query_W_Dawon_CHT_ROM_LST_010000 — 대화방 목록 (WEB 일반 사용자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_CHT_ROM_LST_010000 (대화방 목록).md §2
// Query ID 1개 = SQL 1개, Placeholder 바인딩만 씁니다. 로그인한 회원 본인이 참여 중인 방만 다룹니다.
// 표시 이름 = 방 대화명 → 회원 대화명 → 실명 (D-32). 1:1 방(DIRECT, 방 이름 없는 STAFF)은 상대 표시 이름.
// 차단한 상대와의 1:1(DIRECT) 방은 숨깁니다(11_FRIEND_CHAT.md §4.1).

/**
 * 내 대화방 목록 — 최근 메시지·안 읽은 수·지연/미완료 업무 수·1:1 상대
 * params: userId, tabCd ×4, keyword(NULL 가능), likeKw ×3, isStaffYn, likeKw
 */
export const Query_W_Dawon_CHT_ROM_LST_010000_000001 = `
  SELECT R.ROOM_ID         AS roomId,
         R.ROOM_TYPE_CD    AS roomTypeCd,
         R.ROOM_NM         AS roomNm,
         R.LAST_MSG_ID     AS lastMsgId,
         R.LAST_MSG_DT     AS lastMsgDt,
         R.REG_DT          AS regDt,
         ME.NOTI_LEVEL_CD  AS notiLevelCd,
         ME.ROOM_ROLE_CD   AS myRoomRoleCd,
         (SELECT COUNT(*) FROM TB_CHAT_ROOM_MBR X
           WHERE X.ROOM_ID = R.ROOM_ID AND X.LEAVE_YN = 'N') AS mbrCnt,
         LM.MSG_TYPE_CD    AS lastMsgTypeCd,
         LEFT(LM.MSG_CN, 60) AS lastMsgCn,
         (SELECT COUNT(*) FROM TB_CHAT_MSG M
           WHERE M.ROOM_ID = R.ROOM_ID
             AND M.DEL_YN = 'N'
             AND M.SEND_USER_ID <> ME.USER_ID
             AND M.MSG_ID > COALESCE(ME.LAST_READ_MSG_ID, '')) AS unreadCnt,
         (SELECT COUNT(*) FROM TB_TASK_ITEM T
           WHERE T.ROOM_ID = R.ROOM_ID
             AND T.DEL_YN = 'N'
             AND T.TASK_STS_CD IN ('DELAYED', 'INCOMPLETE')) AS alertTaskCnt,
         COALESCE(NULLIF(OPM.ROOM_NICK_NM, ''), NULLIF(OP.NICK_NM, ''), OP.USER_NM) AS peerDispNm,
         OPM.LEAVE_YN      AS peerLeaveYn
    FROM TB_CHAT_ROOM_MBR ME
    JOIN TB_CHAT_ROOM R
      ON R.ROOM_ID = ME.ROOM_ID
     AND R.DEL_YN = 'N'
    LEFT JOIN TB_CHAT_MSG LM
      ON LM.MSG_ID = R.LAST_MSG_ID
    LEFT JOIN TB_CHAT_ROOM_MBR OPM
      ON OPM.ROOM_ID = R.ROOM_ID
     AND OPM.USER_ID <> ME.USER_ID
     AND (R.ROOM_TYPE_CD = 'DIRECT' OR (R.ROOM_TYPE_CD = 'STAFF' AND R.ROOM_NM IS NULL))
    LEFT JOIN TB_USER OP
      ON OP.USER_ID = OPM.USER_ID
   WHERE ME.USER_ID = ?
     AND ME.LEAVE_YN = 'N'
     AND NOT (R.ROOM_TYPE_CD = 'DIRECT' AND EXISTS (
           SELECT 1 FROM TB_USER_FRIEND F
            WHERE F.USER_ID = ME.USER_ID
              AND F.FRIEND_USER_ID = OPM.USER_ID
              AND F.FRIEND_STS_CD = 'BLOCKED'
              AND F.DEL_YN = 'N'))
     AND (? = 'ALL'
       OR (? = 'WORK' AND R.ROOM_TYPE_CD IN ('PARTNER', 'COMPANY'))
       OR (? = 'PERSONAL' AND R.ROOM_TYPE_CD IN ('DIRECT', 'GROUP'))
       OR (? = 'STAFF' AND R.ROOM_TYPE_CD = 'STAFF'))
     AND (? IS NULL
       OR R.ROOM_NM LIKE ?
       OR EXISTS (
           SELECT 1 FROM TB_CHAT_ROOM_MBR K
             JOIN TB_USER KU ON KU.USER_ID = K.USER_ID
            WHERE K.ROOM_ID = R.ROOM_ID
              AND K.LEAVE_YN = 'N'
              AND K.USER_ID <> ME.USER_ID
              AND (K.ROOM_NICK_NM LIKE ? OR KU.NICK_NM LIKE ?
                OR (? = 'Y' AND KU.USER_NM LIKE ?))))
   ORDER BY COALESCE(R.LAST_MSG_DT, R.REG_DT) DESC, R.ROOM_ID DESC
   LIMIT 200`;

/**
 * 탭별 안 읽은 방 수·메시지 수 — 방 종류별로 묶어 Service 가 탭(ALL·WORK·PERSONAL·STAFF)으로 합칩니다
 * params: userId
 */
export const Query_W_Dawon_CHT_ROM_LST_010000_000002 = `
  SELECT R.ROOM_TYPE_CD AS roomTypeCd,
         COUNT(*)       AS roomCnt,
         SUM(U.cnt)     AS msgCnt
    FROM TB_CHAT_ROOM_MBR ME
    JOIN TB_CHAT_ROOM R
      ON R.ROOM_ID = ME.ROOM_ID
     AND R.DEL_YN = 'N'
    JOIN (SELECT M.ROOM_ID, ME2.USER_ID, COUNT(*) AS cnt
            FROM TB_CHAT_ROOM_MBR ME2
            JOIN TB_CHAT_MSG M
              ON M.ROOM_ID = ME2.ROOM_ID
             AND M.DEL_YN = 'N'
             AND M.SEND_USER_ID <> ME2.USER_ID
             AND M.MSG_ID > COALESCE(ME2.LAST_READ_MSG_ID, '')
           WHERE ME2.USER_ID = ?
             AND ME2.LEAVE_YN = 'N'
           GROUP BY M.ROOM_ID, ME2.USER_ID) U
      ON U.ROOM_ID = ME.ROOM_ID
     AND U.USER_ID = ME.USER_ID
   WHERE ME.USER_ID = ?
     AND ME.LEAVE_YN = 'N'
     AND NOT (R.ROOM_TYPE_CD = 'DIRECT' AND EXISTS (
           SELECT 1 FROM TB_CHAT_ROOM_MBR O
             JOIN TB_USER_FRIEND F
               ON F.USER_ID = ME.USER_ID
              AND F.FRIEND_USER_ID = O.USER_ID
              AND F.FRIEND_STS_CD = 'BLOCKED'
              AND F.DEL_YN = 'N'
            WHERE O.ROOM_ID = R.ROOM_ID
              AND O.USER_ID <> ME.USER_ID))
   GROUP BY R.ROOM_TYPE_CD`;
