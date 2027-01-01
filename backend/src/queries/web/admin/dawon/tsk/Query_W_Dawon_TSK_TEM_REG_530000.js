// Query_W_Dawon_TSK_TEM_REG_530000 — 전체 팀 관리 (WEB 관리자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_TSK_TEM_REG_530000 (전체 팀 관리).md §2 · 2027-01-01 작성 (D-67)

// like ×3
const WHERE = `
   WHERE T.DEL_YN = 'N' AND (? IS NULL OR T.TEAM_NM LIKE ? OR R.ROOM_NM LIKE ?)`;

/** 전체 팀 목록 (팀 이름·대화방 이름, 팀장·지금 있는 팀원 수·일정 수, 페이징) — 조건 3개, size, offset */
export const Query_W_Dawon_TSK_TEM_REG_530000_000001 = `
  SELECT T.TEAM_ID AS teamId, T.TEAM_NM AS teamNm, T.TEAM_DESC AS teamDesc, T.REG_DT AS regDt, COALESCE(R.ROOM_NM, (SELECT GROUP_CONCAT(XU.USER_NM ORDER BY XM.JOIN_DT, XM.USER_ID SEPARATOR ' ↔ ')
                                FROM TB_CHAT_ROOM_MBR XM JOIN TB_USER XU ON XU.USER_ID = XM.USER_ID WHERE XM.ROOM_ID = R.ROOM_ID), '이름 없는 대화방') AS roomNm,
         (SELECT MAX(U.USER_NM) FROM TB_CHAT_ROOM_TEAM_MBR X JOIN TB_USER U ON U.USER_ID = X.USER_ID WHERE X.TEAM_ID = T.TEAM_ID AND X.DEL_YN = 'N' AND X.TEAM_ROLE_CD = 'LEADER') AS leaderUserNm,
         (SELECT COUNT(*) FROM TB_CHAT_ROOM_TEAM_MBR X JOIN TB_CHAT_ROOM_MBR M ON M.ROOM_ID = T.ROOM_ID AND M.USER_ID = X.USER_ID AND M.LEAVE_YN = 'N' WHERE X.TEAM_ID = T.TEAM_ID AND X.DEL_YN = 'N') AS mbrCnt,
         (SELECT COUNT(*) FROM TB_TASK_ITEM I WHERE I.TEAM_ID = T.TEAM_ID AND I.DEL_YN = 'N') AS taskCnt
    FROM TB_CHAT_ROOM_TEAM T
    JOIN TB_CHAT_ROOM R ON R.ROOM_ID = T.ROOM_ID AND R.DEL_YN = 'N'${WHERE}
   ORDER BY T.REG_DT DESC, T.TEAM_ID DESC
   LIMIT ? OFFSET ?`;

/** 전체 팀 건수 — 조건 3개 */
export const Query_W_Dawon_TSK_TEM_REG_530000_000002 = `
  SELECT COUNT(*) AS totalCnt FROM TB_CHAT_ROOM_TEAM T JOIN TB_CHAT_ROOM R ON R.ROOM_ID = T.ROOM_ID AND R.DEL_YN = 'N'${WHERE}`;

/** 팀원 목록 — teamId */
export const Query_W_Dawon_TSK_TEM_REG_530000_000003 = `
  SELECT X.USER_ID AS userId, U.USER_NM AS userNm, X.TEAM_ROLE_CD AS teamRoleCd, COALESCE(M.LEAVE_YN, 'Y') AS leftYn
    FROM TB_CHAT_ROOM_TEAM_MBR X
    JOIN TB_CHAT_ROOM_TEAM T ON T.TEAM_ID = X.TEAM_ID
    JOIN TB_USER U ON U.USER_ID = X.USER_ID
    LEFT JOIN TB_CHAT_ROOM_MBR M ON M.ROOM_ID = T.ROOM_ID AND M.USER_ID = X.USER_ID
   WHERE X.TEAM_ID = ? AND X.DEL_YN = 'N'
   ORDER BY leftYn, (X.TEAM_ROLE_CD = 'LEADER') DESC, U.USER_NM`;

/** 팀 잠금 조회 (FOR UPDATE) — teamId */
export const Query_W_Dawon_TSK_TEM_REG_530000_000004 = `
  SELECT TEAM_ID AS teamId, ROOM_ID AS roomId, TEAM_NM AS teamNm FROM TB_CHAT_ROOM_TEAM WHERE TEAM_ID = ? AND DEL_YN = 'N' FOR UPDATE`;

/** 팀 정리 (논리 삭제) — 관리자ID, teamId */
export const Query_W_Dawon_TSK_TEM_REG_530000_000005 = `
  UPDATE TB_CHAT_ROOM_TEAM SET DEL_YN = 'Y', MOD_USER_ID = ? WHERE TEAM_ID = ?`;

/** 팀 일정의 팀 연결 해제 — 관리자ID, teamId */
export const Query_W_Dawon_TSK_TEM_REG_530000_000006 = `
  UPDATE TB_TASK_ITEM SET TEAM_ID = NULL, MOD_USER_ID = ? WHERE TEAM_ID = ?`;

/** 운영 안내 시스템 메시지 등록 — msgId, roomId, 관리자ID, msgCn, 관리자ID ×2 */
export const Query_W_Dawon_TSK_TEM_REG_530000_000007 = `
  INSERT INTO TB_CHAT_MSG (MSG_ID, ROOM_ID, SEND_USER_ID, MSG_TYPE_CD, MSG_CN, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, ?, 'SYSTEM', ?, ?, ?)`;

/** 대화방 최근 메시지 갱신 — msgId, 관리자ID, roomId */
export const Query_W_Dawon_TSK_TEM_REG_530000_000008 = `
  UPDATE TB_CHAT_ROOM SET LAST_MSG_ID = ?, LAST_MSG_DT = NOW(), MOD_USER_ID = ? WHERE ROOM_ID = ?`;

/** 대화방 이름과 방장 조회 — roomId */
export const Query_W_Dawon_TSK_TEM_REG_530000_000009 = `
  SELECT COALESCE(R.ROOM_NM, (SELECT GROUP_CONCAT(XU.USER_NM ORDER BY XM.JOIN_DT, XM.USER_ID SEPARATOR ' ↔ ')
                                FROM TB_CHAT_ROOM_MBR XM JOIN TB_USER XU ON XU.USER_ID = XM.USER_ID WHERE XM.ROOM_ID = R.ROOM_ID), '이름 없는 대화방') AS roomNm, M.USER_ID AS ownerUserId
    FROM TB_CHAT_ROOM R
    LEFT JOIN TB_CHAT_ROOM_MBR M ON M.ROOM_ID = R.ROOM_ID AND M.ROOM_ROLE_CD = 'OWNER' AND M.LEAVE_YN = 'N'
   WHERE R.ROOM_ID = ?`;

/** 방장 알림 등록 (사유) — noticeId, rcvUserId, title, cn, 관리자ID ×2 */
export const Query_W_Dawon_TSK_TEM_REG_530000_000010 = `
  INSERT INTO TB_NOTICE_MSG (NOTICE_ID, RCV_USER_ID, NOTICE_TYPE_CD, NOTICE_TITLE, NOTICE_CN, LINK_PGM_ID, READ_YN, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, 'TASK', ?, ?, 'W_Dawon_TSK_CAL_LST_040000', 'N', ?, ?)`;

/** 참여자별 안 읽은 수 (실시간 발신용) — roomId */
export const Query_W_Dawon_TSK_TEM_REG_530000_000011 = `
  SELECT M.USER_ID AS userId,
         (SELECT COUNT(*) FROM TB_CHAT_MSG X
           WHERE X.ROOM_ID = M.ROOM_ID AND X.DEL_YN = 'N' AND X.SEND_USER_ID <> M.USER_ID AND X.MSG_ID > COALESCE(M.LAST_READ_MSG_ID, '')) AS unreadCnt
    FROM TB_CHAT_ROOM_MBR M
   WHERE M.ROOM_ID = ? AND M.LEAVE_YN = 'N'`;
