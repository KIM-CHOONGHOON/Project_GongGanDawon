// Query_A_Dawon_MBR_PRF_UPD_040000 — 회원 정보·사업자 정보 (안드로이드, 2027-01-02 D-72)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_MBR_PRF_UPD_040000 (회원 정보·사업자 정보).md §2
// Query ID 1개 = SQL 1개, Placeholder 바인딩만 씁니다. 본인 행(토큰의 USER_ID)만 다룹니다.

/** 내 정보 (이메일·휴대전화는 암호문 — Service 가 마스킹) — userId */
export const Query_A_Dawon_MBR_PRF_UPD_040000_000001 = `
  SELECT USER_ID            AS userId,
         USER_NM            AS userNm,
         NICK_NM            AS nickNm,
         EMAIL_ENC          AS emailEnc,
         MOBILE_ENC         AS mobileEnc,
         USER_TYPE_CD       AS userTypeCd,
         USER_BIZ_TYPE_CD   AS userBizTypeCd,
         BIZ_REG_NO         AS bizRegNo,
         CEO_NM             AS ceoNm,
         BIZ_ADDR           AS bizAddr,
         BIZ_ADDR_DTL       AS bizAddrDtl,
         BIZ_COND_NM        AS bizCondNm,
         BIZ_ITEM_NM        AS bizItemNm,
         BIZ_VERIFY_STS_CD  AS bizVerifyStsCd,
         BIZ_VERIFY_DT      AS bizVerifyDt,
         BIZ_FILE_SAVE_PATH AS bizFileSavePath,
         BIZ_FILE_ORG_NM    AS bizFileOrgNm,
         BIZ_FILE_EXT       AS bizFileExt
    FROM TB_USER
   WHERE USER_ID = ?
     AND DEL_YN = 'N'`;

/** 내 행 잠금 조회 (변경 전) — userId */
export const Query_A_Dawon_MBR_PRF_UPD_040000_000002 = `
  SELECT USER_BIZ_TYPE_CD   AS userBizTypeCd,
         BIZ_REG_NO         AS bizRegNo,
         CEO_NM             AS ceoNm,
         BIZ_ADDR           AS bizAddr,
         BIZ_ADDR_DTL       AS bizAddrDtl,
         BIZ_COND_NM        AS bizCondNm,
         BIZ_ITEM_NM        AS bizItemNm,
         BIZ_VERIFY_STS_CD  AS bizVerifyStsCd,
         BIZ_FILE_SAVE_PATH AS bizFileSavePath,
         BIZ_FILE_EXT       AS bizFileExt
    FROM TB_USER
   WHERE USER_ID = ?
     AND DEL_YN = 'N'
     FOR UPDATE`;

/** 대화명·사업자 정보 갱신 (확인 상태·확인 일시 포함) —
 *  nickNm, userBizTypeCd, bizRegNo, ceoNm, bizAddr, bizAddrDtl, bizCondNm, bizItemNm, bizVerifyStsCd, resetVerifyDtYn, modUserId, userId */
export const Query_A_Dawon_MBR_PRF_UPD_040000_000003 = `
  UPDATE TB_USER
     SET NICK_NM = ?,
         USER_BIZ_TYPE_CD = ?,
         BIZ_REG_NO = ?,
         CEO_NM = ?,
         BIZ_ADDR = ?,
         BIZ_ADDR_DTL = ?,
         BIZ_COND_NM = ?,
         BIZ_ITEM_NM = ?,
         BIZ_VERIFY_STS_CD = ?,
         BIZ_VERIFY_DT = IF(? = 'Y', NULL, BIZ_VERIFY_DT),
         MOD_USER_ID = ?
   WHERE USER_ID = ?
     AND DEL_YN = 'N'`;

/** 사업자등록증 파일 정보 갱신 (사업자 회원이면 확인 대기로) — savePath, orgNm, ext, modUserId, userId */
export const Query_A_Dawon_MBR_PRF_UPD_040000_000004 = `
  UPDATE TB_USER
     SET BIZ_FILE_SAVE_PATH = ?,
         BIZ_FILE_ORG_NM = ?,
         BIZ_FILE_EXT = ?,
         BIZ_VERIFY_STS_CD = IF(USER_BIZ_TYPE_CD = 'NONE', NULL, 'WAIT'),
         BIZ_VERIFY_DT = NULL,
         MOD_USER_ID = ?
   WHERE USER_ID = ?
     AND DEL_YN = 'N'`;

/** 사업자등록증 파일 정보 지우기 (회원상세구분을 없음으로 바꿀 때) — modUserId, userId */
export const Query_A_Dawon_MBR_PRF_UPD_040000_000005 = `
  UPDATE TB_USER
     SET BIZ_FILE_SAVE_PATH = NULL,
         BIZ_FILE_ORG_NM = NULL,
         BIZ_FILE_EXT = NULL,
         MOD_USER_ID = ?
   WHERE USER_ID = ?
     AND DEL_YN = 'N'`;

/** 직원 관리자 목록 (사업자 정보 확인 요청 알림 대상) */
export const Query_A_Dawon_MBR_PRF_UPD_040000_000006 = `
  SELECT USER_ID AS userId
    FROM TB_USER
   WHERE USER_ROLE_CD = 'ADMIN'
     AND USER_TYPE_CD = 'STAFF'
     AND USER_STS_CD = 'ACTIVE'
     AND DEL_YN = 'N'`;

/** 알림 등록 (사업자 정보 확인 요청) — noticeId, rcvUserId, title, content, refId, regUserId, modUserId */
export const Query_A_Dawon_MBR_PRF_UPD_040000_000007 = `
  INSERT INTO TB_NOTICE_MSG (NOTICE_ID, RCV_USER_ID, NOTICE_TYPE_CD, NOTICE_TITLE, NOTICE_CN, LINK_PGM_ID, REF_ID, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, 'SYSTEM', ?, ?, 'W_Dawon_MBR_PRF_UPD_540000', ?, ?, ?)`;
