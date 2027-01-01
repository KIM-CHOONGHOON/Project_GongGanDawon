// Query_W_Dawon_PRJ_INF_LST_010000 — 프로젝트 목록 (WEB 직원 전용, PRJ, 2027-01-01)
// 거래별 MD: docs/Web/Dawon/W_Dawon_PRJ_INF_LST_010000 (프로젝트 목록).md §2

/** 프로젝트 목록 (최신 프롬프트 버전·상태, 시험 통과 수) — 검색어 ×3, 유형 ×2, 진행 상태 ×2, 프롬프트 상태 ×2, size, offset */
export const Query_W_Dawon_PRJ_INF_LST_010000_000001 = `
  SELECT P.PRJ_ID AS prjId, P.PRJ_CD AS prjCd, P.PRJ_NM AS prjNm, P.PRJ_TYPE_CD AS prjTypeCd, P.PRJ_STS_CD AS prjStsCd,
         U.USER_NM AS pmUserNm, R.VER_NO AS verNo, R.PROMPT_STS_CD AS promptStsCd, P.MOD_DT AS modDt,
         (SELECT COUNT(*) FROM TB_PRJ_GATE G WHERE G.PRJ_ID = P.PRJ_ID) AS gateCnt,
         (SELECT COUNT(*) FROM TB_PRJ_GATE G WHERE G.PRJ_ID = P.PRJ_ID AND G.UT_STS_CD = 'PASSED') AS passedCnt,
         (SELECT COUNT(*) FROM TB_PRJ_GATE G WHERE G.PRJ_ID = P.PRJ_ID AND G.UT_STS_CD = 'CRIT') AS critCnt
    FROM TB_PRJ P
    JOIN TB_PRJ_PROMPT R
      ON R.PRJ_ID = P.PRJ_ID
     AND R.VER_NO = (SELECT MAX(X.VER_NO) FROM TB_PRJ_PROMPT X WHERE X.PRJ_ID = P.PRJ_ID)
    LEFT JOIN TB_USER U
      ON U.USER_ID = P.PM_USER_ID
   WHERE P.DEL_YN = 'N'
     AND (? IS NULL OR P.PRJ_NM LIKE CONCAT('%', ?, '%') OR P.PRJ_CD LIKE CONCAT('%', ?, '%'))
     AND (? IS NULL OR P.PRJ_TYPE_CD = ?)
     AND (? IS NULL OR P.PRJ_STS_CD = ?)
     AND (? IS NULL OR R.PROMPT_STS_CD = ?)
   ORDER BY FIELD(P.PRJ_STS_CD, 'ACTIVE', 'HOLD', 'CLOSED'), P.MOD_DT DESC, P.PRJ_ID DESC
   LIMIT ? OFFSET ?`;

/** 프로젝트 건수 — 검색어 ×3, 유형 ×2, 진행 상태 ×2, 프롬프트 상태 ×2 */
export const Query_W_Dawon_PRJ_INF_LST_010000_000002 = `
  SELECT COUNT(*) AS cnt
    FROM TB_PRJ P
    JOIN TB_PRJ_PROMPT R
      ON R.PRJ_ID = P.PRJ_ID
     AND R.VER_NO = (SELECT MAX(X.VER_NO) FROM TB_PRJ_PROMPT X WHERE X.PRJ_ID = P.PRJ_ID)
    LEFT JOIN TB_USER U
      ON U.USER_ID = P.PM_USER_ID
   WHERE P.DEL_YN = 'N'
     AND (? IS NULL OR P.PRJ_NM LIKE CONCAT('%', ?, '%') OR P.PRJ_CD LIKE CONCAT('%', ?, '%'))
     AND (? IS NULL OR P.PRJ_TYPE_CD = ?)
     AND (? IS NULL OR P.PRJ_STS_CD = ?)
     AND (? IS NULL OR R.PROMPT_STS_CD = ?)`;

/** 공통 코드 (이 화면이 쓰는 그룹) */
export const Query_W_Dawon_PRJ_INF_LST_010000_000003 = `
  SELECT G.GRP_CD AS grpCd, D.DTL_CD AS dtlCd, D.DTL_NM AS dtlNm
    FROM TB_COMM_CODE_GRP G
    JOIN TB_COMM_CODE_DTL D
      ON D.CODE_GRP_ID = G.CODE_GRP_ID
     AND D.USE_YN = 'Y'
   WHERE G.GRP_CD IN ('PRJ_TYPE', 'PRJ_STS', 'PROMPT_STS')
   ORDER BY G.GRP_CD, D.SORT_ORD`;
