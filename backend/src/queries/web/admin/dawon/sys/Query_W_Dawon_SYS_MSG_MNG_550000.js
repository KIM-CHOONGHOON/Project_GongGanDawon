// Query_W_Dawon_SYS_MSG_MNG_550000 — 공통 메시지 관리 (WEB 관리자 전용, SYS)
// 거래별 MD: docs/Web/Dawon/W_Dawon_SYS_MSG_MNG_550000 (공통 메시지 관리).md §2

const WHERE = `
   WHERE (? IS NULL OR M.LRG_CD = ?)
     AND (? IS NULL OR M.MSG_LVL_CD = ?)
     AND (? IS NULL OR M.MSG_CD LIKE ? OR M.MSG_CN LIKE ?)`;

/** 메시지 목록 (페이징) — lrgCd ×2, msgLvlCd ×2, like ×3, size, offset */
export const Query_W_Dawon_SYS_MSG_MNG_550000_000001 = `
  SELECT M.MSG_CD AS msgCd, M.MSG_LVL_CD AS msgLvlCd, M.LRG_CD AS lrgCd, M.MSG_CN AS msgCn, M.USE_YN AS useYn,
         M.MOD_DT AS modDt, U.USER_NM AS modUserNm
    FROM TB_MESSAGE_MASTER M
    LEFT JOIN TB_USER U ON U.USER_ID = M.MOD_USER_ID${WHERE}
   ORDER BY M.MSG_CD
   LIMIT ? OFFSET ?`;

/** 메시지 건수 — lrgCd ×2, msgLvlCd ×2, like ×3 */
export const Query_W_Dawon_SYS_MSG_MNG_550000_000002 = `
  SELECT COUNT(*) AS totalCnt
    FROM TB_MESSAGE_MASTER M${WHERE}`;

/** 등록된 대분류 (검색 조건) */
export const Query_W_Dawon_SYS_MSG_MNG_550000_000003 = `
  SELECT DISTINCT LRG_CD AS lrgCd
    FROM TB_MESSAGE_MASTER
   ORDER BY LRG_CD`;

/** 메시지 잠금 조회 — msgCd */
export const Query_W_Dawon_SYS_MSG_MNG_550000_000004 = `
  SELECT MSG_CD AS msgCd, MSG_CN AS msgCn, MOD_DT AS modDt
    FROM TB_MESSAGE_MASTER
   WHERE MSG_CD = ?
     FOR UPDATE`;

/** 문구 수정 — msgCn, 관리자ID, msgCd */
export const Query_W_Dawon_SYS_MSG_MNG_550000_000005 = `
  UPDATE TB_MESSAGE_MASTER
     SET MSG_CN = ?, MOD_USER_ID = ?, MOD_DT = CURRENT_TIMESTAMP
   WHERE MSG_CD = ?`;

/** 다른 직원 관리자 (변경 알림 대상) — 관리자ID */
export const Query_W_Dawon_SYS_MSG_MNG_550000_000006 = `
  SELECT USER_ID AS userId
    FROM TB_USER
   WHERE USER_ROLE_CD = 'ADMIN'
     AND USER_TYPE_CD = 'STAFF'
     AND USER_STS_CD  = 'ACTIVE'
     AND DEL_YN       = 'N'
     AND USER_ID     <> ?`;

/** 변경 알림 등록 — noticeId, rcvUserId, title, cn, 관리자ID ×2 */
export const Query_W_Dawon_SYS_MSG_MNG_550000_000007 = `
  INSERT INTO TB_NOTICE_MSG (NOTICE_ID, RCV_USER_ID, NOTICE_TYPE_CD, NOTICE_TITLE, NOTICE_CN, LINK_PGM_ID,
                             READ_YN, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, 'SYSTEM', ?, ?, 'W_Dawon_SYS_MSG_MNG_550000', 'N', ?, ?)`;
