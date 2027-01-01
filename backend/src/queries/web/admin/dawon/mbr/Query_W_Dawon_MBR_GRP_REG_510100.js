// Query_W_Dawon_MBR_GRP_REG_510100 — 회원·그룹 대리 및 일괄 등록 (WEB 관리자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_MBR_GRP_REG_510100 (회원·그룹 대리 및 일괄 등록).md §2
// Query ID 1개 = SQL 1개, Placeholder 바인딩만 씁니다.
// 2026-12-25 구현: 회원 탭(_000005·_000006·_000009~_000013) + 그룹 탭(_000001·_000003·_000004·_000007·_000008). _000002 는 폐지(F-07).
// 연락처 해시 목록은 JSON_TABLE 로 펼쳐 인덱스(UK EMAIL_HASH·MOBILE_HASH)로 찾습니다. 해시는 Service 안에서만 쓰고 응답하지 않습니다.

/** 가입 회원 일괄 조회 (EMAIL_HASH·MOBILE_HASH 목록, ACTIVE) — 이메일 해시 JSON 배열, 휴대전화 해시 JSON 배열 */
export const Query_W_Dawon_MBR_GRP_REG_510100_000001 = `
  SELECT U.USER_ID     AS userId,
         U.USER_NM     AS userNm,
         U.EMAIL_HASH  AS emailHash,
         U.MOBILE_HASH AS mobileHash
    FROM TB_USER U
   WHERE U.DEL_YN = 'N'
     AND U.USER_STS_CD = 'ACTIVE'
     AND (U.EMAIL_HASH  IN (SELECT J.h FROM JSON_TABLE(?, '$[*]' COLUMNS (h CHAR(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci PATH '$')) J)
       OR U.MOBILE_HASH IN (SELECT K.h FROM JSON_TABLE(?, '$[*]' COLUMNS (h CHAR(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci PATH '$')) K))`;

/**
 * 그룹-회원 등록 (REQUESTED, 거절·취소·제외 행은 재요청) — Service 가 ACCEPTED·REQUESTED 인 기존 행은 건너뜁니다.
 * 바인딩: grpId, userId, grpNm, grpTypeCd, grpDesc, grpRoleCd, mbrAliasNm, 관리자ID×2
 */
export const Query_W_Dawon_MBR_GRP_REG_510100_000003 = `
  INSERT INTO TB_MEMBER_GROUP (GRP_ID, USER_ID, GRP_NM, GRP_TYPE_CD, GRP_DESC, GRP_ROLE_CD, MBR_ALIAS_NM,
                               JOIN_STS_CD, ACCEPT_DT, DEL_YN, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, ?, ?, ?, ?, ?, 'REQUESTED', NULL, 'N', ?, ?)
  ON DUPLICATE KEY UPDATE
         GRP_ROLE_CD  = VALUES(GRP_ROLE_CD),
         MBR_ALIAS_NM = VALUES(MBR_ALIAS_NM),
         JOIN_STS_CD  = 'REQUESTED',
         ACCEPT_DT    = NULL,
         DEL_YN       = 'N',
         MOD_USER_ID  = VALUES(MOD_USER_ID),
         MOD_DT       = CURRENT_TIMESTAMP`;

/** 그룹 정보 조회 (그룹 전체 행 + 회원 이름·연락처 암호문, FOR UPDATE) — grpId */
export const Query_W_Dawon_MBR_GRP_REG_510100_000004 = `
  SELECT G.GRP_ID       AS grpId,
         G.USER_ID      AS userId,
         U.USER_NM      AS userNm,
         U.EMAIL_ENC    AS emailEnc,
         U.MOBILE_ENC   AS mobileEnc,
         U.USER_STS_CD  AS userStsCd,
         G.GRP_NM       AS grpNm,
         G.GRP_TYPE_CD  AS grpTypeCd,
         G.GRP_DESC     AS grpDesc,
         G.GRP_ROLE_CD  AS grpRoleCd,
         G.MBR_ALIAS_NM AS mbrAliasNm,
         G.JOIN_STS_CD  AS joinStsCd,
         G.DEL_YN       AS delYn,
         G.REG_DT       AS joinDt
    FROM TB_MEMBER_GROUP G
    JOIN TB_USER U ON U.USER_ID = G.USER_ID
   WHERE G.GRP_ID = ?
   ORDER BY FIELD(G.GRP_ROLE_CD, 'OWNER', 'ADMIN', 'MEMBER'), G.DEL_YN, U.USER_NM
     FOR UPDATE`;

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
  INSERT INTO TB_NOTICE_MSG (NOTICE_ID, RCV_USER_ID, NOTICE_TYPE_CD, NOTICE_TITLE, NOTICE_CN, LINK_PGM_ID, READ_YN,
                             REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, 'SYSTEM', ?, ?, ?, 'N', ?, ?)`;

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

/** 그룹명·유형·설명 수정 (같은 GRP_ID 전체 행) — grpNm, grpTypeCd, grpDesc, 관리자ID, grpId */
export const Query_W_Dawon_MBR_GRP_REG_510100_000007 = `
  UPDATE TB_MEMBER_GROUP
     SET GRP_NM = ?,
         GRP_TYPE_CD = ?,
         GRP_DESC = ?,
         MOD_USER_ID = ?,
         MOD_DT = CURRENT_TIMESTAMP
   WHERE GRP_ID = ?`;

/** 그룹 회원 제외 (논리 삭제, 그룹장 제외 불가) — 관리자ID, grpId, userId */
export const Query_W_Dawon_MBR_GRP_REG_510100_000008 = `
  UPDATE TB_MEMBER_GROUP
     SET DEL_YN = 'Y',
         MOD_USER_ID = ?,
         MOD_DT = CURRENT_TIMESTAMP
   WHERE GRP_ID = ?
     AND USER_ID = ?
     AND DEL_YN = 'N'
     AND GRP_ROLE_CD <> 'OWNER'`;
