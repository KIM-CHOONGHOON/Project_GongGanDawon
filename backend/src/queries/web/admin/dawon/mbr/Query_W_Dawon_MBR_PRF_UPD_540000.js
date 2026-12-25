// Query_W_Dawon_MBR_PRF_UPD_540000 — 사업자 정보 확인 (WEB 관리자, D-34)
// 거래별 MD: docs/Web/Dawon/W_Dawon_MBR_PRF_UPD_540000 (사업자 정보 확인).md §2
// Query ID 1개 = SQL 1개, Placeholder 바인딩만. 회원 연락처는 암호문만 읽고 Service 가 마스킹합니다.

/** 사업자 회원 목록 (회원상세구분이 없음이 아닌 회원, 상태·구분·키워드, 페이징) —
 *  bizVerifyStsCd×2, userBizTypeCd×2, keyword×4, size, offset */
export const Query_W_Dawon_MBR_PRF_UPD_540000_000001 = `
  SELECT U.USER_ID           AS userId,
         U.USER_NM           AS userNm,
         U.EMAIL_ENC         AS emailEnc,
         U.USER_BIZ_TYPE_CD  AS userBizTypeCd,
         U.BIZ_REG_NO        AS bizRegNo,
         U.CEO_NM            AS ceoNm,
         U.BIZ_ADDR          AS bizAddr,
         U.BIZ_ADDR_DTL      AS bizAddrDtl,
         U.BIZ_COND_NM       AS bizCondNm,
         U.BIZ_ITEM_NM       AS bizItemNm,
         U.BIZ_VERIFY_STS_CD AS bizVerifyStsCd,
         U.BIZ_VERIFY_DT     AS bizVerifyDt,
         U.BIZ_FILE_EXT      AS bizFileExt,
         U.MOD_DT            AS modDt
    FROM TB_USER U
   WHERE U.DEL_YN = 'N'
     AND U.USER_BIZ_TYPE_CD <> 'NONE'
     AND (? IS NULL OR U.BIZ_VERIFY_STS_CD = ?)
     AND (? IS NULL OR U.USER_BIZ_TYPE_CD = ?)
     AND (? IS NULL OR U.USER_NM LIKE CONCAT('%', ?, '%') OR U.CEO_NM LIKE CONCAT('%', ?, '%') OR U.BIZ_REG_NO = ?)
   ORDER BY FIELD(U.BIZ_VERIFY_STS_CD, 'WAIT', 'REJECTED', 'VERIFIED'), U.MOD_DT DESC
   LIMIT ? OFFSET ?`;

/** 사업자 회원 건수 — 위와 같은 조건 */
export const Query_W_Dawon_MBR_PRF_UPD_540000_000002 = `
  SELECT COUNT(*) AS totalCnt,
         SUM(U.BIZ_VERIFY_STS_CD = 'WAIT') AS waitCnt
    FROM TB_USER U
   WHERE U.DEL_YN = 'N'
     AND U.USER_BIZ_TYPE_CD <> 'NONE'
     AND (? IS NULL OR U.BIZ_VERIFY_STS_CD = ?)
     AND (? IS NULL OR U.USER_BIZ_TYPE_CD = ?)
     AND (? IS NULL OR U.USER_NM LIKE CONCAT('%', ?, '%') OR U.CEO_NM LIKE CONCAT('%', ?, '%') OR U.BIZ_REG_NO = ?)`;

/** 대상 회원 잠금 조회 — userId */
export const Query_W_Dawon_MBR_PRF_UPD_540000_000003 = `
  SELECT USER_ID            AS userId,
         USER_BIZ_TYPE_CD   AS userBizTypeCd,
         BIZ_REG_NO         AS bizRegNo,
         BIZ_VERIFY_STS_CD  AS bizVerifyStsCd,
         BIZ_FILE_SAVE_PATH AS bizFileSavePath,
         BIZ_FILE_EXT       AS bizFileExt
    FROM TB_USER
   WHERE USER_ID = ?
     AND DEL_YN = 'N'
     FOR UPDATE`;

/** 확인·반려 (확인 일시) — bizVerifyStsCd, modUserId, userId */
export const Query_W_Dawon_MBR_PRF_UPD_540000_000004 = `
  UPDATE TB_USER
     SET BIZ_VERIFY_STS_CD = ?,
         BIZ_VERIFY_DT = NOW(),
         MOD_USER_ID = ?
   WHERE USER_ID = ?
     AND DEL_YN = 'N'
     AND USER_BIZ_TYPE_CD <> 'NONE'`;

/** 대상 회원 알림 (확인 결과·사유) — noticeId, rcvUserId, title, content, refId, regUserId, modUserId */
export const Query_W_Dawon_MBR_PRF_UPD_540000_000005 = `
  INSERT INTO TB_NOTICE_MSG (NOTICE_ID, RCV_USER_ID, NOTICE_TYPE_CD, NOTICE_TITLE, NOTICE_CN, LINK_PGM_ID, REF_ID, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, 'SYSTEM', ?, ?, 'W_Dawon_MBR_PRF_UPD_040000', ?, ?, ?)`;

/** 사업자등록증 저장 파일 정보 (보기) — userId */
export const Query_W_Dawon_MBR_PRF_UPD_540000_000006 = `
  SELECT USER_ID            AS userId,
         BIZ_FILE_SAVE_PATH AS bizFileSavePath,
         BIZ_FILE_EXT       AS bizFileExt
    FROM TB_USER
   WHERE USER_ID = ?
     AND DEL_YN = 'N'
     AND USER_BIZ_TYPE_CD <> 'NONE'`;
