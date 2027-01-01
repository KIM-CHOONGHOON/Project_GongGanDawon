// Query_W_Dawon_CHT_ROM_REG_510100 — 그룹 공지 대화방 일괄 개설 (WEB 관리자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_CHT_ROM_REG_510100 (그룹 공지 대화방 일괄 개설).md §2 · 2027-01-01 작성 (D-67)

// grpTypeCd ×2, like ×2
const GROUPS = `
    FROM TB_MEMBER_GROUP G
    JOIN TB_USER U ON U.USER_ID = G.USER_ID
   WHERE G.DEL_YN = 'N' AND (? IS NULL OR G.GRP_TYPE_CD = ?) AND (? IS NULL OR G.GRP_NM LIKE ?)
   GROUP BY G.GRP_ID`;

/** 개설 대상 그룹 목록 (대화할 수 있는 수락 회원 수·그룹장·지금 있는 그룹 대화방 수, 전체 건수, 페이징) — 조건 4개, size, offset */
export const Query_W_Dawon_CHT_ROM_REG_510100_000001 = `
  SELECT G.GRP_ID AS grpId, MAX(G.GRP_NM) AS grpNm, MAX(G.GRP_TYPE_CD) AS grpTypeCd,
         SUM(G.JOIN_STS_CD = 'ACCEPTED' AND U.USER_STS_CD = 'ACTIVE') AS mbrCnt,
         MAX(CASE WHEN G.GRP_ROLE_CD = 'OWNER' AND G.JOIN_STS_CD = 'ACCEPTED' AND U.USER_STS_CD = 'ACTIVE' THEN U.USER_NM END) AS ownerUserNm,
         (SELECT COUNT(*) FROM TB_CHAT_ROOM R WHERE R.GRP_ID = G.GRP_ID AND R.DEL_YN = 'N') AS existingRoomCnt,
         COUNT(*) OVER () AS totalCnt${GROUPS}
   ORDER BY grpNm, G.GRP_ID
   LIMIT ? OFFSET ?`;

/** 그룹 회원 조회 (가입을 수락한 활동 회원만) — grpId */
export const Query_W_Dawon_CHT_ROM_REG_510100_000002 = `
  SELECT G.USER_ID AS userId, G.GRP_NM AS grpNm, G.GRP_ROLE_CD AS grpRoleCd
    FROM TB_MEMBER_GROUP G
    JOIN TB_USER U ON U.USER_ID = G.USER_ID AND U.USER_STS_CD = 'ACTIVE' AND U.DEL_YN = 'N'
   WHERE G.GRP_ID = ? AND G.DEL_YN = 'N' AND G.JOIN_STS_CD = 'ACCEPTED'
   ORDER BY G.USER_ID`;

/** 대화방 등록 — roomId, roomNm, grpId, 관리자ID ×2 */
export const Query_W_Dawon_CHT_ROM_REG_510100_000004 = `
  INSERT INTO TB_CHAT_ROOM (ROOM_ID, ROOM_TYPE_CD, ROOM_NM, GRP_ID, REG_USER_ID, MOD_USER_ID)
  VALUES (?, 'GROUP', ?, ?, ?, ?)`;

/** 참여자 등록 — roomId, userId, roomRoleCd, 관리자ID ×2 */
export const Query_W_Dawon_CHT_ROM_REG_510100_000005 = `
  INSERT INTO TB_CHAT_ROOM_MBR (ROOM_ID, USER_ID, ROOM_ROLE_CD, JOIN_DT, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, ?, NOW(), ?, ?)`;

/** 개설 시스템 메시지 등록 — msgId, roomId, 관리자ID, msgCn, 관리자ID ×2 */
export const Query_W_Dawon_CHT_ROM_REG_510100_000006 = `
  INSERT INTO TB_CHAT_MSG (MSG_ID, ROOM_ID, SEND_USER_ID, MSG_TYPE_CD, MSG_CN, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, ?, 'SYSTEM', ?, ?, ?)`;

/** 대화방 최근 메시지 갱신 — msgId, 관리자ID, roomId */
export const Query_W_Dawon_CHT_ROM_REG_510100_000007 = `
  UPDATE TB_CHAT_ROOM SET LAST_MSG_ID = ?, LAST_MSG_DT = NOW(), MOD_USER_ID = ? WHERE ROOM_ID = ?`;
