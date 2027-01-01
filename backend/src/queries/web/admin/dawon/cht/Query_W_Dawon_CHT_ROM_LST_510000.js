// Query_W_Dawon_CHT_ROM_LST_510000 — 전체 대화방 목록 (WEB 관리자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_CHT_ROM_LST_510000 (전체 대화방 목록).md §2 · 2027-01-01 작성 (D-67)
// 메시지 본문(MSG_CN)은 조회하지 않습니다. 배송에서 쓰던 방(PARTNER·COMPANY)은 제외합니다(D-53).

// closedYn, roomTypeCd ×2, fromDt ×2, toDt ×2, like ×3
const WHERE = `
   WHERE R.ROOM_TYPE_CD IN ('DIRECT', 'GROUP', 'STAFF') AND R.DEL_YN = ?
     AND (? IS NULL OR R.ROOM_TYPE_CD = ?)
     AND (? IS NULL OR R.REG_DT >= ?) AND (? IS NULL OR R.REG_DT < DATE_ADD(?, INTERVAL 1 DAY))
     AND (? IS NULL OR R.ROOM_NM LIKE ?
          OR EXISTS (SELECT 1 FROM TB_CHAT_ROOM_MBR X JOIN TB_USER XU ON XU.USER_ID = X.USER_ID WHERE X.ROOM_ID = R.ROOM_ID AND XU.USER_NM LIKE ?))`;

/** 전체 대화방 목록 (유형·상태·개설 기간·방 이름/참여자 이름, 참여자·메시지·진행 중 업무 수, 정렬, 페이징) — 조건 10개, sort ×2, size, offset */
export const Query_W_Dawon_CHT_ROM_LST_510000_000001 = `
  SELECT R.ROOM_ID AS roomId, R.ROOM_TYPE_CD AS roomTypeCd, R.REG_DT AS regDt, R.LAST_MSG_DT AS lastMsgDt, R.DEL_YN AS delYn,
         COALESCE(R.ROOM_NM, (SELECT GROUP_CONCAT(U.USER_NM ORDER BY M.JOIN_DT, M.USER_ID SEPARATOR ' ↔ ')
                                FROM TB_CHAT_ROOM_MBR M JOIN TB_USER U ON U.USER_ID = M.USER_ID WHERE M.ROOM_ID = R.ROOM_ID), '이름 없는 대화방') AS roomNm,
         (SELECT COUNT(*) FROM TB_CHAT_ROOM_MBR M WHERE M.ROOM_ID = R.ROOM_ID AND M.LEAVE_YN = 'N') AS mbrCnt,
         (SELECT COUNT(*) FROM TB_CHAT_MSG C WHERE C.ROOM_ID = R.ROOM_ID AND C.DEL_YN = 'N') AS msgCnt,
         (SELECT COUNT(*) FROM TB_TASK_ITEM T WHERE T.ROOM_ID = R.ROOM_ID AND T.DEL_YN = 'N' AND T.TASK_STS_CD <> 'DONE') AS openTaskCnt,
         CASE WHEN COALESCE(R.LAST_MSG_DT, R.REG_DT) >= DATE_SUB(NOW(), INTERVAL 30 DAY) THEN 'N' ELSE 'Y' END AS dormantYn
    FROM TB_CHAT_ROOM R${WHERE}
   ORDER BY CASE WHEN ? = 'MSG_CNT' THEN msgCnt ELSE 0 END DESC, CASE WHEN ? = 'REG_DT' THEN R.REG_DT ELSE COALESCE(R.LAST_MSG_DT, R.REG_DT) END DESC, R.ROOM_ID DESC
   LIMIT ? OFFSET ?`;

/** 전체 대화방 건수 — 조건 10개 */
export const Query_W_Dawon_CHT_ROM_LST_510000_000002 = `
  SELECT COUNT(*) AS totalCnt FROM TB_CHAT_ROOM R${WHERE}`;

/** 대화방 참여자 목록 — roomId */
export const Query_W_Dawon_CHT_ROM_LST_510000_000003 = `
  SELECT M.USER_ID AS userId, U.USER_NM AS userNm, M.ROOM_ROLE_CD AS roomRoleCd, M.JOIN_DT AS joinDt, M.LEAVE_YN AS leaveYn, M.LEAVE_DT AS leaveDt
    FROM TB_CHAT_ROOM_MBR M
    JOIN TB_USER U ON U.USER_ID = M.USER_ID
   WHERE M.ROOM_ID = ?
   ORDER BY M.LEAVE_YN, (M.ROOM_ROLE_CD = 'OWNER') DESC, M.JOIN_DT, M.USER_ID`;
