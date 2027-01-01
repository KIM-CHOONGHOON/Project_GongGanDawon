// Query_W_Dawon_SYS_COD_MNG_540000 — 공통 코드 관리 (WEB 관리자 전용, SYS)
// 거래별 MD: docs/Web/Dawon/W_Dawon_SYS_COD_MNG_540000 (공통 코드 관리).md §2

/** 코드 그룹 목록 (항목 수·사용 중지 수) — keyword(NULL 가능), like ×4 */
export const Query_W_Dawon_SYS_COD_MNG_540000_000001 = `
  SELECT G.GRP_CD AS grpCd, G.GRP_NM AS grpNm, G.EXT_YN AS extYn,
         COUNT(D.CODE_DTL_ID) AS dtlCnt,
         COALESCE(SUM(D.USE_YN = 'N'), 0) AS stopCnt
    FROM TB_COMM_CODE_GRP G
    LEFT JOIN TB_COMM_CODE_DTL D ON D.CODE_GRP_ID = G.CODE_GRP_ID
   WHERE G.USE_YN = 'Y'
     AND (? IS NULL OR G.GRP_CD LIKE ? OR G.GRP_NM LIKE ?
          OR EXISTS (SELECT 1 FROM TB_COMM_CODE_DTL X
                      WHERE X.CODE_GRP_ID = G.CODE_GRP_ID AND (X.DTL_CD LIKE ? OR X.DTL_NM LIKE ?)))
   GROUP BY G.CODE_GRP_ID, G.GRP_CD, G.GRP_NM, G.EXT_YN
   ORDER BY G.CODE_GRP_ID`;

/** 그룹 한 건 — grpCd */
export const Query_W_Dawon_SYS_COD_MNG_540000_000002 = `
  SELECT GRP_CD AS grpCd, GRP_NM AS grpNm, GRP_DESC AS grpDesc, EXT_YN AS extYn
    FROM TB_COMM_CODE_GRP
   WHERE GRP_CD = ?
     AND USE_YN = 'Y'`;

/** 그룹의 항목 목록 — grpCd */
export const Query_W_Dawon_SYS_COD_MNG_540000_000003 = `
  SELECT D.CODE_DTL_ID AS codeDtlId, D.DTL_CD AS dtlCd, D.DTL_NM AS dtlNm, D.SORT_ORD AS sortOrd,
         D.ATTR1 AS attr1, D.ATTR2 AS attr2, D.USE_YN AS useYn, D.MOD_DT AS modDt, U.USER_NM AS modUserNm
    FROM TB_COMM_CODE_DTL D
    JOIN TB_COMM_CODE_GRP G ON G.CODE_GRP_ID = D.CODE_GRP_ID
    LEFT JOIN TB_USER U ON U.USER_ID = D.MOD_USER_ID
   WHERE G.GRP_CD = ?
   ORDER BY D.SORT_ORD, D.CODE_DTL_ID`;

/** 그룹 잠금 조회 (같은 그룹의 변경을 한 줄로 세움) — grpCd */
export const Query_W_Dawon_SYS_COD_MNG_540000_000004 = `
  SELECT CODE_GRP_ID AS codeGrpId, GRP_CD AS grpCd, GRP_NM AS grpNm, EXT_YN AS extYn
    FROM TB_COMM_CODE_GRP
   WHERE GRP_CD = ?
     AND USE_YN = 'Y'
     FOR UPDATE`;

/** 그룹의 항목 잠금 조회 — codeGrpId */
export const Query_W_Dawon_SYS_COD_MNG_540000_000005 = `
  SELECT CODE_DTL_ID AS codeDtlId, DTL_CD AS dtlCd, DTL_NM AS dtlNm, SORT_ORD AS sortOrd, USE_YN AS useYn, MOD_DT AS modDt
    FROM TB_COMM_CODE_DTL
   WHERE CODE_GRP_ID = ?
     FOR UPDATE`;

/** 항목 이름·순서·사용 여부 수정 — dtlNm, sortOrd, useYn, 관리자ID, codeDtlId */
export const Query_W_Dawon_SYS_COD_MNG_540000_000006 = `
  UPDATE TB_COMM_CODE_DTL
     SET DTL_NM = ?, SORT_ORD = ?, USE_YN = ?, MOD_USER_ID = ?, MOD_DT = CURRENT_TIMESTAMP
   WHERE CODE_DTL_ID = ?`;

/** 항목 추가 — codeDtlId, codeGrpId, dtlCd, dtlNm, sortOrd, 관리자ID ×2 */
export const Query_W_Dawon_SYS_COD_MNG_540000_000007 = `
  INSERT INTO TB_COMM_CODE_DTL (CODE_DTL_ID, CODE_GRP_ID, DTL_CD, DTL_NM, SORT_ORD, USE_YN, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, ?, ?, ?, 'Y', ?, ?)`;

/** 다른 직원 관리자 (변경 알림 대상) — 관리자ID */
export const Query_W_Dawon_SYS_COD_MNG_540000_000008 = `
  SELECT USER_ID AS userId
    FROM TB_USER
   WHERE USER_ROLE_CD = 'ADMIN'
     AND USER_TYPE_CD = 'STAFF'
     AND USER_STS_CD  = 'ACTIVE'
     AND DEL_YN       = 'N'
     AND USER_ID     <> ?`;

/** 변경 알림 등록 — noticeId, rcvUserId, title, cn, 관리자ID ×2 */
export const Query_W_Dawon_SYS_COD_MNG_540000_000009 = `
  INSERT INTO TB_NOTICE_MSG (NOTICE_ID, RCV_USER_ID, NOTICE_TYPE_CD, NOTICE_TITLE, NOTICE_CN, LINK_PGM_ID,
                             READ_YN, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, 'SYSTEM', ?, ?, 'W_Dawon_SYS_COD_MNG_540000', 'N', ?, ?)`;
