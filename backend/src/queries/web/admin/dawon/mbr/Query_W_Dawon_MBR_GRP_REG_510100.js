// Query_W_Dawon_MBR_GRP_REG_510100 — 회원·그룹 대리 및 일괄 등록 (WEB 관리자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_MBR_GRP_REG_510100 (회원·그룹 대리 및 일괄 등록).md §2
// Query ID 1개 = SQL 1개, Placeholder 바인딩만 씁니다.
// 2026-12-25 구현 범위: 회원 탭(직원 등록=구분 변경, 관리자 지정=권한 변경, 상태 변경) — _000005·_000006·_000009~_000013.
// 그룹 탭용 _000001·_000003·_000004·_000007·_000008 은 상위 목록 화면(W_Dawon_MBR_GRP_LST_510000) 개발 때 작성합니다(_000002 폐지).

/** 회원 상태 변경 — userStsCd, 관리자ID, userId */
export const Query_W_Dawon_MBR_GRP_REG_510100_000005 = `
  UPDATE TB_USER
     SET USER_STS_CD = ?,
         MOD_USER_ID = ?,
         MOD_DT = CURRENT_TIMESTAMP
   WHERE USER_ID = ?
     AND DEL_YN = 'N'`;

/** 회원 권한 변경 — userRoleCd, 관리자ID, userId */
export const Query_W_Dawon_MBR_GRP_REG_510100_000006 = `
  UPDATE TB_USER
     SET USER_ROLE_CD = ?,
         MOD_USER_ID = ?,
         MOD_DT = CURRENT_TIMESTAMP
   WHERE USER_ID = ?
     AND DEL_YN = 'N'`;

/** 대상 회원 알림 등록 (변경 사유) — noticeId, rcvUserId, title, cn, 관리자ID×2 */
export const Query_W_Dawon_MBR_GRP_REG_510100_000009 = `
  INSERT INTO TB_NOTICE_MSG (NOTICE_ID, RCV_USER_ID, NOTICE_TYPE_CD, NOTICE_TITLE, NOTICE_CN, READ_YN,
                             REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, 'SYSTEM', ?, ?, 'N', ?, ?)`;

/** 회원 구분 변경 (USER_TYPE_CD) — userTypeCd, 관리자ID, userId */
export const Query_W_Dawon_MBR_GRP_REG_510100_000010 = `
  UPDATE TB_USER
     SET USER_TYPE_CD = ?,
         MOD_USER_ID = ?,
         MOD_DT = CURRENT_TIMESTAMP
   WHERE USER_ID = ?
     AND DEL_YN = 'N'`;

/** 직원 관리자 수 (ADMIN·STAFF·ACTIVE, 마지막 직원 관리자 보호) — 잠금 후 조회 */
export const Query_W_Dawon_MBR_GRP_REG_510100_000011 = `
  SELECT COUNT(*) AS staffAdminCnt
    FROM TB_USER
   WHERE USER_ROLE_CD = 'ADMIN'
     AND USER_TYPE_CD = 'STAFF'
     AND USER_STS_CD  = 'ACTIVE'
     AND DEL_YN       = 'N'
     FOR UPDATE`;

/**
 * (2026-12-25 신규) 회원 검색 — 이름 부분·이메일/휴대전화 해시 일치, 구분·권한·상태, 페이징, 전체 건수(COUNT OVER)
 * 바인딩: keyword×2, emailHash×2, mobileHash×2, userTypeCd×2, userRoleCd×2, userStsCd×2, size, offset
 */
export const Query_W_Dawon_MBR_GRP_REG_510100_000012 = `
  SELECT U.USER_ID      AS userId,
         U.USER_NM      AS userNm,
         U.EMAIL_ENC    AS emailEnc,
         U.MOBILE_ENC   AS mobileEnc,
         U.USER_TYPE_CD AS userTypeCd,
         U.USER_ROLE_CD AS userRoleCd,
         U.USER_STS_CD  AS userStsCd,
         U.REG_DT       AS regDt,
         U.LAST_LOGIN_DT AS lastLoginDt,
         COUNT(*) OVER () AS totalCnt
    FROM TB_USER U
   WHERE U.DEL_YN = 'N'
     AND (? IS NULL OR U.USER_NM LIKE ?)
     AND (? IS NULL OR U.EMAIL_HASH = ?)
     AND (? IS NULL OR U.MOBILE_HASH = ?)
     AND (? IS NULL OR U.USER_TYPE_CD = ?)
     AND (? IS NULL OR U.USER_ROLE_CD = ?)
     AND (? IS NULL OR U.USER_STS_CD = ?)
   ORDER BY U.REG_DT DESC, U.USER_ID DESC
   LIMIT ? OFFSET ?`;

/** (2026-12-25 신규) 대상 회원 잠금 조회 (구분·권한·상태, FOR UPDATE) — userId 목록(JSON 배열 문자열) */
export const Query_W_Dawon_MBR_GRP_REG_510100_000013 = `
  SELECT USER_ID      AS userId,
         USER_NM      AS userNm,
         USER_TYPE_CD AS userTypeCd,
         USER_ROLE_CD AS userRoleCd,
         USER_STS_CD  AS userStsCd
    FROM TB_USER
   WHERE DEL_YN = 'N'
     AND JSON_CONTAINS(?, JSON_QUOTE(USER_ID))
     FOR UPDATE`;
