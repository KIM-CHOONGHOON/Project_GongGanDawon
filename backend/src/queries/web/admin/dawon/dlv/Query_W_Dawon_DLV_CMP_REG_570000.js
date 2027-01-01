// Query_W_Dawon_DLV_CMP_REG_570000 — 배송업체 승인·정지 관리 (WEB 관리자, 2026-12-26, D-36)
// 거래별 MD: docs/Web/Dawon/W_Dawon_DLV_CMP_REG_570000 (배송업체 승인·정지 관리).md §2
// Query ID 1개 = SQL 1개, Placeholder 바인딩만. 휴대전화는 암호문만 읽고 Service 가 마스킹합니다. 대화 본문은 조회하지 않습니다.

/** 업체 목록 (상태·키워드, 구성원·거래처·이번 달 요청 수, 페이징) — companyStsCd ×2, keyword ×2, bizDigits ×2, size, offset */
export const Query_W_Dawon_DLV_CMP_REG_570000_000001 = `
  SELECT C.COMPANY_ID     AS companyId,
         C.COMPANY_NM     AS companyNm,
         C.BIZ_REG_NO     AS bizRegNo,
         C.COMPANY_STS_CD AS companyStsCd,
         IF(C.COMPANY_STS_CD = 'PENDING' AND C.STS_REASON_CN IS NOT NULL, 'Y', 'N') AS supplementYn,
         C.REG_DT         AS regDt,
         (SELECT GROUP_CONCAT(U.USER_NM ORDER BY M.JOIN_DT SEPARATOR ', ')
            FROM TB_DLV_COMPANY_MBR M
            JOIN TB_USER U ON U.USER_ID = M.USER_ID
           WHERE M.COMPANY_ID = C.COMPANY_ID AND M.COMPANY_ROLE_CD = 'OWNER'
             AND M.ACTIVE_YN = 'Y' AND M.JOIN_STS_CD = 'ACCEPTED') AS ownerNm,
         (SELECT COUNT(*) FROM TB_DLV_COMPANY_MBR M
           WHERE M.COMPANY_ID = C.COMPANY_ID AND M.ACTIVE_YN = 'Y' AND M.JOIN_STS_CD = 'ACCEPTED') AS mbrCnt,
         (SELECT COUNT(*) FROM TB_DLV_PARTNER P
           WHERE P.COMPANY_ID = C.COMPANY_ID AND P.USE_YN = 'Y' AND P.DEL_YN = 'N') AS partnerCnt,
         (SELECT COUNT(*) FROM TB_DLV_REQ R
           WHERE R.COMPANY_ID = C.COMPANY_ID AND R.DEL_YN = 'N'
             AND R.DLV_DT BETWEEN DATE_FORMAT(CURDATE(), '%Y-%m-01') AND LAST_DAY(CURDATE())) AS monthReqCnt
    FROM TB_DLV_COMPANY C
   WHERE C.DEL_YN = 'N'
     AND (? IS NULL OR C.COMPANY_STS_CD = ?)
     AND (? IS NULL OR C.COMPANY_NM LIKE CONCAT('%', ?, '%')
          OR (? IS NOT NULL AND REPLACE(C.BIZ_REG_NO, '-', '') LIKE CONCAT(?, '%')))
   ORDER BY FIELD(C.COMPANY_STS_CD, 'PENDING', 'SUSPENDED', 'ACTIVE'), C.REG_DT DESC, C.COMPANY_ID DESC
   LIMIT ? OFFSET ?`;

/** 업체 건수 (승인 대기 전체 건수 포함) — companyStsCd ×2, keyword ×2, bizDigits ×2 */
export const Query_W_Dawon_DLV_CMP_REG_570000_000002 = `
  SELECT COUNT(*) AS totalCnt,
         (SELECT COUNT(*) FROM TB_DLV_COMPANY X WHERE X.DEL_YN = 'N' AND X.COMPANY_STS_CD = 'PENDING') AS pendingCnt
    FROM TB_DLV_COMPANY C
   WHERE C.DEL_YN = 'N'
     AND (? IS NULL OR C.COMPANY_STS_CD = ?)
     AND (? IS NULL OR C.COMPANY_NM LIKE CONCAT('%', ?, '%')
          OR (? IS NOT NULL AND REPLACE(C.BIZ_REG_NO, '-', '') LIKE CONCAT(?, '%')))`;

/** 업체 상세·구성원 (소속 수락 상태, MOBILE_ENC) — companyId. 구성원마다 1행, 업체 정보는 행마다 같음 */
export const Query_W_Dawon_DLV_CMP_REG_570000_000003 = `
  SELECT C.COMPANY_ID          AS companyId,
         C.COMPANY_NM          AS companyNm,
         C.BIZ_REG_NO          AS bizRegNo,
         C.TEL_NO              AS telNo,
         C.ADDR                AS addr,
         C.COMPANY_STS_CD      AS companyStsCd,
         C.STS_REASON_CN       AS stsReasonCn,
         C.STS_CHG_DT          AS stsChgDt,
         A.USER_NM             AS stsChgUserNm,
         C.CUTOFF_TM           AS cutoffTm,
         C.AUTO_ACCEPT_YN      AS autoAcceptYn,
         C.GROUP_RADIUS_M      AS groupRadiusM,
         C.GROUP_MAX_BAG       AS groupMaxBag,
         C.FILE_RETENTION_DAYS AS fileRetentionDays,
         C.PARSE_LLM_YN        AS parseLlmYn,
         IF(C.ROOM_ID IS NULL, 'N', 'Y') AS roomYn,
         C.REG_DT              AS regDt,
         C.MOD_DT              AS modDt,
         M.USER_ID             AS userId,
         U.USER_NM             AS userNm,
         U.MOBILE_ENC          AS mobileEnc,
         M.COMPANY_ROLE_CD     AS companyRoleCd,
         M.ACTIVE_YN           AS activeYn,
         M.JOIN_STS_CD         AS joinStsCd,
         IF(U.USER_BIZ_TYPE_CD = 'CARRIER' AND U.BIZ_VERIFY_STS_CD = 'VERIFIED'
            AND U.BIZ_REG_NO = REPLACE(C.BIZ_REG_NO, '-', ''), 'Y', 'N') AS bizOkYn
    FROM TB_DLV_COMPANY C
    LEFT JOIN TB_USER A ON A.USER_ID = C.STS_CHG_USER_ID
    LEFT JOIN TB_DLV_COMPANY_MBR M ON M.COMPANY_ID = C.COMPANY_ID AND M.JOIN_STS_CD <> 'CANCELED'
    LEFT JOIN TB_USER U ON U.USER_ID = M.USER_ID
   WHERE C.COMPANY_ID = ?
     AND C.DEL_YN = 'N'
   ORDER BY FIELD(M.COMPANY_ROLE_CD, 'OWNER', 'MANAGER', 'DRIVER'), M.ACTIVE_YN DESC, U.USER_NM`;

/** 업체 잠금 조회 (FOR UPDATE) — companyId */
export const Query_W_Dawon_DLV_CMP_REG_570000_000004 = `
  SELECT COMPANY_ID     AS companyId,
         COMPANY_NM     AS companyNm,
         COMPANY_STS_CD AS companyStsCd,
         REG_USER_ID    AS regUserId
    FROM TB_DLV_COMPANY
   WHERE COMPANY_ID = ?
     AND DEL_YN = 'N'
     FOR UPDATE`;

/** 업체 상태 변경 (사유·일시·처리자, 보완 요청은 상태 유지) — companyStsCd, reasonCn, adminUserId ×2, companyId */
export const Query_W_Dawon_DLV_CMP_REG_570000_000005 = `
  UPDATE TB_DLV_COMPANY
     SET COMPANY_STS_CD  = ?,
         STS_REASON_CN   = ?,
         STS_CHG_DT      = NOW(),
         STS_CHG_USER_ID = ?,
         MOD_USER_ID     = ?,
         MOD_DT          = CURRENT_TIMESTAMP
   WHERE COMPANY_ID = ?`;

/** 업체 사장 목록 (활동·수락 구성원만) — companyId. bizOkYn: 업체와 같은 번호로 확인 완료된 배송사 회원 */
export const Query_W_Dawon_DLV_CMP_REG_570000_000006 = `
  SELECT M.USER_ID AS userId,
         IF(U.USER_BIZ_TYPE_CD = 'CARRIER' AND U.BIZ_VERIFY_STS_CD = 'VERIFIED'
            AND U.BIZ_REG_NO = REPLACE(C.BIZ_REG_NO, '-', ''), 'Y', 'N') AS bizOkYn
    FROM TB_DLV_COMPANY_MBR M
    JOIN TB_DLV_COMPANY C ON C.COMPANY_ID = M.COMPANY_ID
    JOIN TB_USER U ON U.USER_ID = M.USER_ID AND U.USER_STS_CD = 'ACTIVE' AND U.DEL_YN = 'N'
   WHERE M.COMPANY_ID = ?
     AND M.COMPANY_ROLE_CD = 'OWNER'
     AND M.ACTIVE_YN = 'Y'
     AND M.JOIN_STS_CD = 'ACCEPTED'`;

/** 사장 알림 등록 (사유) — noticeId, rcvUserId, title, cn, refId, regUserId, modUserId */
export const Query_W_Dawon_DLV_CMP_REG_570000_000007 = `
  INSERT INTO TB_NOTICE_MSG (NOTICE_ID, RCV_USER_ID, NOTICE_TYPE_CD, NOTICE_TITLE, NOTICE_CN, LINK_PGM_ID, REF_ID, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, 'DLV', ?, ?, 'W_Dawon_DLV_CMP_REG_070000', ?, ?, ?)`;

/** 진행 중 배송 건수 (요청~수거)·내 소속 여부 — userId(관리자), companyId */
export const Query_W_Dawon_DLV_CMP_REG_570000_000008 = `
  SELECT (SELECT COUNT(*) FROM TB_DLV_REQ R
           WHERE R.COMPANY_ID = C.COMPANY_ID AND R.DEL_YN = 'N'
             AND R.DLV_STS_CD IN ('WAIT_SELLER', 'REQUESTED', 'ACCEPTED', 'ASSIGNED', 'PICKED_UP')) AS openReqCnt,
         IF(EXISTS (SELECT 1 FROM TB_DLV_COMPANY_MBR M
                     WHERE M.COMPANY_ID = C.COMPANY_ID AND M.USER_ID = ?
                       AND M.JOIN_STS_CD IN ('ACCEPTED', 'REQUESTED')), 'Y', 'N') AS selfYn
    FROM TB_DLV_COMPANY C
   WHERE C.COMPANY_ID = ?`;
