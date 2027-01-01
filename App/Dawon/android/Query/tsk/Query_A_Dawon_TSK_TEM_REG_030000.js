// Query_A_Dawon_TSK_TEM_REG_030000 — 대화방 팀 등록 (안드로이드, 2027-01-01 D-72)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_TSK_TEM_REG_030000 (대화방 팀 등록).md §2 · 2027-01-01 작성 (D-63)
// Query ID 1개 = SQL 1개, Placeholder 바인딩만 씁니다. 표시 이름 = 방 대화명 → 회원 대화명 → 실명 (D-32).

/** 대화방과 내 역할 확인 (방장 여부) — userId, roomId */
export const Query_A_Dawon_TSK_TEM_REG_030000_000001 = `
  SELECT R.ROOM_TYPE_CD AS roomTypeCd, R.ROOM_NM AS roomNm, R.DEL_YN AS closedYn, M.LEAVE_YN AS leaveYn, M.ROOM_ROLE_CD AS roomRoleCd
    FROM TB_CHAT_ROOM R
    LEFT JOIN TB_CHAT_ROOM_MBR M ON M.ROOM_ID = R.ROOM_ID AND M.USER_ID = ?
   WHERE R.ROOM_ID = ?`;

/** 대화방 참여자 목록 — roomId */
export const Query_A_Dawon_TSK_TEM_REG_030000_000002 = `
  SELECT M.USER_ID AS userId, COALESCE(NULLIF(M.ROOM_NICK_NM, ''), NULLIF(U.NICK_NM, ''), U.USER_NM) AS dispNm
    FROM TB_CHAT_ROOM_MBR M
    JOIN TB_USER U ON U.USER_ID = M.USER_ID
   WHERE M.ROOM_ID = ? AND M.LEAVE_YN = 'N'
   ORDER BY dispNm, M.USER_ID`;

/** 팀 목록 — roomId */
export const Query_A_Dawon_TSK_TEM_REG_030000_000003 = `
  SELECT TEAM_ID AS teamId, TEAM_NM AS teamNm, TEAM_DESC AS teamDesc, SORT_ORD AS sortOrd
    FROM TB_CHAT_ROOM_TEAM
   WHERE ROOM_ID = ? AND DEL_YN = 'N'
   ORDER BY SORT_ORD, TEAM_ID`;

/** 팀원 목록 (지금 대화방에 있는 사람만) — roomId */
export const Query_A_Dawon_TSK_TEM_REG_030000_000004 = `
  SELECT TM.TEAM_ID AS teamId, TM.USER_ID AS userId, TM.TEAM_ROLE_CD AS teamRoleCd, COALESCE(NULLIF(M.ROOM_NICK_NM, ''), NULLIF(U.NICK_NM, ''), U.USER_NM) AS dispNm
    FROM TB_CHAT_ROOM_TEAM T
    JOIN TB_CHAT_ROOM_TEAM_MBR TM ON TM.TEAM_ID = T.TEAM_ID AND TM.DEL_YN = 'N'
    JOIN TB_CHAT_ROOM_MBR M ON M.ROOM_ID = T.ROOM_ID AND M.USER_ID = TM.USER_ID AND M.LEAVE_YN = 'N'
    JOIN TB_USER U ON U.USER_ID = TM.USER_ID
   WHERE T.ROOM_ID = ? AND T.DEL_YN = 'N'
   ORDER BY (TM.TEAM_ROLE_CD = 'LEADER') DESC, dispNm`;

/** 팀 등록 — teamId, roomId, teamNm, teamDesc, sortOrd, regUserId, modUserId */
export const Query_A_Dawon_TSK_TEM_REG_030000_000005 = `
  INSERT INTO TB_CHAT_ROOM_TEAM (TEAM_ID, ROOM_ID, TEAM_NM, TEAM_DESC, SORT_ORD, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, ?, ?, ?, ?, ?)`;

/** 팀 수정 — teamNm, teamDesc, modUserId, teamId */
export const Query_A_Dawon_TSK_TEM_REG_030000_000006 = `
  UPDATE TB_CHAT_ROOM_TEAM SET TEAM_NM = ?, TEAM_DESC = ?, MOD_USER_ID = ? WHERE TEAM_ID = ?`;

/** 팀 삭제 (논리 삭제) — modUserId, teamId */
export const Query_A_Dawon_TSK_TEM_REG_030000_000007 = `
  UPDATE TB_CHAT_ROOM_TEAM SET DEL_YN = 'Y', MOD_USER_ID = ? WHERE TEAM_ID = ?`;

/** 팀원 등록 (중복 시 복원·역할 변경) — teamId, userId, teamRoleCd, regUserId, modUserId */
export const Query_A_Dawon_TSK_TEM_REG_030000_000008 = `
  INSERT INTO TB_CHAT_ROOM_TEAM_MBR (TEAM_ID, USER_ID, TEAM_ROLE_CD, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, ?, ?, ?)
  ON DUPLICATE KEY UPDATE TEAM_ROLE_CD = VALUES(TEAM_ROLE_CD), DEL_YN = 'N', MOD_USER_ID = VALUES(MOD_USER_ID)`;

/** 팀원 모두 제외 (논리 삭제, 이어서 _000008 로 다시 채움) — modUserId, teamId */
export const Query_A_Dawon_TSK_TEM_REG_030000_000009 = `
  UPDATE TB_CHAT_ROOM_TEAM_MBR SET DEL_YN = 'Y', MOD_USER_ID = ? WHERE TEAM_ID = ? AND DEL_YN = 'N'`;

/** 팀 일정의 팀 연결 해제 — modUserId, teamId */
export const Query_A_Dawon_TSK_TEM_REG_030000_000010 = `
  UPDATE TB_TASK_ITEM SET TEAM_ID = NULL, MOD_USER_ID = ? WHERE TEAM_ID = ?`;

/** 팀 안내 시스템 메시지 등록 — msgId, roomId, sendUserId, msgCn, regUserId, modUserId */
export const Query_A_Dawon_TSK_TEM_REG_030000_000011 = `
  INSERT INTO TB_CHAT_MSG (MSG_ID, ROOM_ID, SEND_USER_ID, MSG_TYPE_CD, MSG_CN, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, ?, 'SYSTEM', ?, ?, ?)`;

/** 대화방 최근 메시지 갱신 — msgId, modUserId, roomId */
export const Query_A_Dawon_TSK_TEM_REG_030000_000012 = `
  UPDATE TB_CHAT_ROOM SET LAST_MSG_ID = ?, LAST_MSG_DT = NOW(), MOD_USER_ID = ? WHERE ROOM_ID = ?`;

/** 참여자별 안 읽은 수 (실시간 발신용) — roomId */
export const Query_A_Dawon_TSK_TEM_REG_030000_000013 = `
  SELECT M.USER_ID AS userId,
         (SELECT COUNT(*) FROM TB_CHAT_MSG X
           WHERE X.ROOM_ID = M.ROOM_ID AND X.DEL_YN = 'N' AND X.SEND_USER_ID <> M.USER_ID
             AND X.MSG_ID > COALESCE(M.LAST_READ_MSG_ID, '')) AS unreadCnt
    FROM TB_CHAT_ROOM_MBR M
   WHERE M.ROOM_ID = ? AND M.LEAVE_YN = 'N'`;

/** 대화방 잠금 (팀 변경을 한 줄로 세움, FOR UPDATE) — roomId */
export const Query_A_Dawon_TSK_TEM_REG_030000_000014 = `
  SELECT ROOM_ID AS roomId FROM TB_CHAT_ROOM WHERE ROOM_ID = ? FOR UPDATE`;
