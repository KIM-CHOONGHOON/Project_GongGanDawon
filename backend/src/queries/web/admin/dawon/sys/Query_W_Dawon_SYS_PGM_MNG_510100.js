// Query_W_Dawon_SYS_PGM_MNG_510100 — 회원별 권한 예외 관리 (WEB 관리자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_SYS_PGM_MNG_510100 (회원별 권한 예외 관리).md §2
// Query ID 1개 = SQL 1개, Placeholder 바인딩만 씁니다. 해시·비밀번호 컬럼은 응답용으로 조회하지 않습니다.

// 검색 공통 조건 — 바인딩 순서: keyword×2, emailHash×2, mobileHash×2, userTypeCd×2, userStsCd×2
const FILTER = `
   WHERE U.DEL_YN = 'N'
     AND (? IS NULL OR U.USER_NM LIKE ?)
     AND (? IS NULL OR U.EMAIL_HASH = ?)
     AND (? IS NULL OR U.MOBILE_HASH = ?)
     AND (? IS NULL OR U.USER_TYPE_CD = ?)
     AND (? IS NULL OR U.USER_STS_CD = ?)`;

/** 회원 검색 (이름 부분·이메일/휴대전화 해시 일치, 구분·권한·상태, 예외 수, 페이징) — FILTER + size, offset */
export const Query_W_Dawon_SYS_PGM_MNG_510100_000001 = `
  SELECT U.USER_ID      AS userId,
         U.USER_NM      AS userNm,
         U.EMAIL_ENC    AS emailEnc,
         U.MOBILE_ENC   AS mobileEnc,
         U.USER_TYPE_CD AS userTypeCd,
         U.USER_ROLE_CD AS userRoleCd,
         U.USER_STS_CD  AS userStsCd,
         (SELECT COUNT(*) FROM TB_USER_PGM_AUTH E
           WHERE E.USER_ID = U.USER_ID AND E.DEL_YN = 'N'
             AND (E.END_DT IS NULL OR E.END_DT > NOW())) AS exceptionCnt
    FROM TB_USER U
  ${FILTER}
   ORDER BY U.USER_NM, U.USER_ID
   LIMIT ? OFFSET ?`;

/** 회원 건수 — FILTER */
export const Query_W_Dawon_SYS_PGM_MNG_510100_000002 = `
  SELECT COUNT(*) AS totalCnt
    FROM TB_USER U
  ${FILTER}`;

/** 회원 조회 (구분·권한·상태, FOR UPDATE) — userId */
export const Query_W_Dawon_SYS_PGM_MNG_510100_000003 = `
  SELECT USER_ID      AS userId,
         USER_NM      AS userNm,
         USER_TYPE_CD AS userTypeCd,
         USER_ROLE_CD AS userRoleCd,
         USER_STS_CD  AS userStsCd
    FROM TB_USER
   WHERE USER_ID = ?
     AND DEL_YN = 'N'
     FOR UPDATE`;

/** 구분 기본 권한 목록 (회원 구분 기준, 삭제 제외 FE 화면 전체) — userTypeCd */
export const Query_W_Dawon_SYS_PGM_MNG_510100_000004 = `
  SELECT M.PGM_ID         AS pgmId,
         M.PGM_NM         AS pgmNm,
         M.CHANNEL_CD     AS channelCd,
         M.PGM_AREA_CD    AS pgmAreaCd,
         A.AUTH_EFFECT_CD AS typeAuth
    FROM TB_PGM_MGMT M
    LEFT JOIN TB_PGM_AUTH A
      ON A.PGM_ID = M.PGM_ID AND A.PGM_TYPE_CD = M.PGM_TYPE_CD
     AND A.USER_TYPE_CD = ? AND A.USE_YN = 'Y'
   WHERE M.PGM_TYPE_CD = 'FE'
     AND M.PGM_STS_CD = 'ACTIVE'
   ORDER BY M.CHANNEL_CD DESC, M.PGM_AREA_CD DESC, M.LRG_CD, M.PGM_SEQ, M.PGM_ID`;

/** 회원별 예외 목록 (유효·예정·만료·해제 포함) — userId */
export const Query_W_Dawon_SYS_PGM_MNG_510100_000005 = `
  SELECT E.PGM_ID         AS pgmId,
         M.PGM_NM         AS pgmNm,
         E.AUTH_EFFECT_CD AS authEffectCd,
         E.START_DT       AS startDt,
         E.END_DT         AS endDt,
         E.REASON_CN      AS reasonCn,
         CASE WHEN E.DEL_YN = 'Y' THEN 'REMOVED'
              WHEN E.END_DT IS NOT NULL AND E.END_DT <= NOW() THEN 'EXPIRED'
              WHEN E.START_DT IS NOT NULL AND E.START_DT > NOW() THEN 'SCHEDULED'
              ELSE 'VALID' END AS stsCd,
         MU.USER_NM       AS modUserNm,
         E.MOD_DT         AS modDt
    FROM TB_USER_PGM_AUTH E
    JOIN TB_PGM_MGMT M ON M.PGM_ID = E.PGM_ID AND M.PGM_TYPE_CD = E.PGM_TYPE_CD
    LEFT JOIN TB_USER MU ON MU.USER_ID = E.MOD_USER_ID
   WHERE E.USER_ID = ?
   ORDER BY E.DEL_YN, E.MOD_DT DESC`;

/** 예외 등록·변경 (해제 행은 재사용) — userId, pgmId, authEffectCd, startDt, endDt, reasonCn, 관리자ID×2 */
export const Query_W_Dawon_SYS_PGM_MNG_510100_000006 = `
  INSERT INTO TB_USER_PGM_AUTH (USER_ID, PGM_ID, PGM_TYPE_CD, AUTH_EFFECT_CD, START_DT, END_DT, REASON_CN, DEL_YN,
                                REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, 'FE', ?, ?, ?, ?, 'N', ?, ?)
  ON DUPLICATE KEY UPDATE
         AUTH_EFFECT_CD = VALUES(AUTH_EFFECT_CD),
         START_DT       = VALUES(START_DT),
         END_DT         = VALUES(END_DT),
         REASON_CN      = VALUES(REASON_CN),
         DEL_YN         = 'N',
         MOD_USER_ID    = VALUES(MOD_USER_ID),
         MOD_DT         = CURRENT_TIMESTAMP`;

/** 예외 해제 (논리 삭제) — 관리자ID, userId, pgmId 목록(JSON 배열 문자열) */
export const Query_W_Dawon_SYS_PGM_MNG_510100_000007 = `
  UPDATE TB_USER_PGM_AUTH
     SET DEL_YN = 'Y',
         MOD_USER_ID = ?,
         MOD_DT = CURRENT_TIMESTAMP
   WHERE USER_ID = ?
     AND DEL_YN = 'N'
     AND JSON_CONTAINS(?, JSON_QUOTE(PGM_ID))`;

/** 대상 회원 알림 등록 (사유) — noticeId, rcvUserId, title, cn, 관리자ID×2 */
export const Query_W_Dawon_SYS_PGM_MNG_510100_000008 = `
  INSERT INTO TB_NOTICE_MSG (NOTICE_ID, RCV_USER_ID, NOTICE_TYPE_CD, NOTICE_TITLE, NOTICE_CN, READ_YN,
                             REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, 'SYSTEM', ?, ?, 'N', ?, ?)`;
