// Query_W_Dawon_SYS_PGM_MNG_510000 — 회원 구분별 화면 권한 관리 (WEB 관리자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_SYS_PGM_MNG_510000 (회원 구분별 화면 권한 관리).md §2
// Query ID 1개 = SQL 1개, Placeholder 바인딩만 씁니다.

// 목록·건수 공통 조건 — 바인딩 순서: channelCd×2, areaCd×2, lrgCd×2, keyword×3, unassignedYn
const FILTER = `
   WHERE M.PGM_TYPE_CD = 'FE'
     AND M.PGM_STS_CD <> 'DELETED'
     AND (? IS NULL OR M.CHANNEL_CD = ?)
     AND (? IS NULL OR M.PGM_AREA_CD = ?)
     AND (? IS NULL OR M.LRG_CD = ?)
     AND (? IS NULL OR M.PGM_ID LIKE ? OR M.PGM_NM LIKE ?)
     AND (? <> 'Y' OR NOT EXISTS (
           SELECT 1 FROM TB_PGM_AUTH X
            WHERE X.PGM_ID = M.PGM_ID AND X.PGM_TYPE_CD = M.PGM_TYPE_CD AND X.USE_YN = 'Y'))`;

/** 화면 목록과 구분별 권한 (채널·영역·대분류·키워드·미지정, 페이징) — FILTER 바인딩 + size, offset */
export const Query_W_Dawon_SYS_PGM_MNG_510000_000001 = `
  SELECT M.PGM_ID       AS pgmId,
         M.PGM_NM       AS pgmNm,
         M.CHANNEL_CD   AS channelCd,
         M.PGM_AREA_CD  AS pgmAreaCd,
         M.LRG_CD       AS lrgCd,
         M.PGM_STS_CD   AS pgmStsCd,
         MAX(CASE WHEN A.USER_TYPE_CD = 'GENERAL'          AND A.USE_YN = 'Y' THEN A.AUTH_EFFECT_CD END) AS generalAuth,
         MAX(CASE WHEN A.USER_TYPE_CD = 'STAFF'            AND A.USE_YN = 'Y' THEN A.AUTH_EFFECT_CD END) AS staffAuth,
         MAX(CASE WHEN A.USER_TYPE_CD = 'PLATFORM_PARTNER' AND A.USE_YN = 'Y' THEN A.AUTH_EFFECT_CD END) AS partnerAuth
    FROM TB_PGM_MGMT M
    LEFT JOIN TB_PGM_AUTH A
      ON A.PGM_ID = M.PGM_ID AND A.PGM_TYPE_CD = M.PGM_TYPE_CD
  ${FILTER}
   GROUP BY M.PGM_ID, M.PGM_NM, M.CHANNEL_CD, M.PGM_AREA_CD, M.LRG_CD, M.PGM_SEQ, M.PGM_STS_CD
   ORDER BY M.CHANNEL_CD DESC, M.PGM_AREA_CD DESC, M.LRG_CD, M.PGM_SEQ, M.PGM_ID
   LIMIT ? OFFSET ?`;

/** 화면 건수 — FILTER 바인딩 */
export const Query_W_Dawon_SYS_PGM_MNG_510000_000002 = `
  SELECT COUNT(*) AS totalCnt
    FROM TB_PGM_MGMT M
  ${FILTER}`;

/** 구분별 권한 잠금 조회 (대상 화면 목록, FOR UPDATE) — userTypeCd, pgmId 목록(JSON 배열 문자열) */
export const Query_W_Dawon_SYS_PGM_MNG_510000_000003 = `
  SELECT M.PGM_ID         AS pgmId,
         M.PGM_STS_CD     AS pgmStsCd,
         A.AUTH_EFFECT_CD AS authEffectCd,
         A.USE_YN         AS useYn
    FROM TB_PGM_MGMT M
    LEFT JOIN TB_PGM_AUTH A
      ON A.PGM_ID = M.PGM_ID AND A.PGM_TYPE_CD = M.PGM_TYPE_CD AND A.USER_TYPE_CD = ?
   WHERE M.PGM_TYPE_CD = 'FE'
     AND M.PGM_STS_CD <> 'DELETED'
     AND JSON_CONTAINS(?, JSON_QUOTE(M.PGM_ID))
     FOR UPDATE`;

/** 구분별 권한 등록·변경 (허용·차단·사용 여부, 없으면 등록) — userTypeCd, pgmId, authEffectCd, useYn, 관리자ID×2 */
export const Query_W_Dawon_SYS_PGM_MNG_510000_000004 = `
  INSERT INTO TB_PGM_AUTH (USER_TYPE_CD, PGM_ID, PGM_TYPE_CD, AUTH_EFFECT_CD, USE_YN, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, 'FE', ?, ?, ?, ?)
  ON DUPLICATE KEY UPDATE
         AUTH_EFFECT_CD = VALUES(AUTH_EFFECT_CD),
         USE_YN         = VALUES(USE_YN),
         MOD_USER_ID    = VALUES(MOD_USER_ID),
         MOD_DT         = CURRENT_TIMESTAMP`;

/** 권한 미지정 화면 건수 (FE인데 사용 중인 구분 권한 행이 없는 화면) */
export const Query_W_Dawon_SYS_PGM_MNG_510000_000005 = `
  SELECT COUNT(*) AS unassignedCnt
    FROM TB_PGM_MGMT M
   WHERE M.PGM_TYPE_CD = 'FE'
     AND M.PGM_STS_CD <> 'DELETED'
     AND NOT EXISTS (
           SELECT 1 FROM TB_PGM_AUTH X
            WHERE X.PGM_ID = M.PGM_ID AND X.PGM_TYPE_CD = M.PGM_TYPE_CD AND X.USE_YN = 'Y')`;

/** 직원 관리자 목록 (ADMIN·STAFF·ACTIVE, 변경 알림 대상) — 요청 관리자ID(제외) */
export const Query_W_Dawon_SYS_PGM_MNG_510000_000006 = `
  SELECT USER_ID AS userId
    FROM TB_USER
   WHERE USER_ROLE_CD = 'ADMIN'
     AND USER_TYPE_CD = 'STAFF'
     AND USER_STS_CD  = 'ACTIVE'
     AND DEL_YN       = 'N'
     AND USER_ID     <> ?`;

/** 직원 관리자 알림 등록 (변경 내용·사유) — noticeId, rcvUserId, title, cn, 관리자ID×2 */
export const Query_W_Dawon_SYS_PGM_MNG_510000_000007 = `
  INSERT INTO TB_NOTICE_MSG (NOTICE_ID, RCV_USER_ID, NOTICE_TYPE_CD, NOTICE_TITLE, NOTICE_CN, LINK_PGM_ID,
                             READ_YN, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, 'SYSTEM', ?, ?, 'W_Dawon_SYS_PGM_MNG_510000', 'N', ?, ?)`;
