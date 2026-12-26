// Query_W_Dawon_DLV_PRT_LST_010000 — 거래처 목록 (WEB 일반 사용자, 2026-12-26, D-38)
// 거래별 MD: docs/Web/Dawon/W_Dawon_DLV_PRT_LST_010000 (거래처 목록).md §2
// Query ID 1개 = SQL 1개, Placeholder 바인딩만 씁니다. COMPANY_ID 는 권한 미들웨어(requireCompanyRole)가 확인한 값만 씁니다.

/** 목록·건수가 같이 쓰는 조건 — companyId, partnerTypeCd ×2, useYn ×2, noGeoYn, zoneId ×3('NONE' = 권역 없음), keyword ×3 */
const WHERE = `
   WHERE P.COMPANY_ID = ?
     AND P.DEL_YN = 'N'
     AND (? IS NULL OR P.PARTNER_TYPE_CD = ?)
     AND (? IS NULL OR P.USE_YN = ?)
     AND (? <> 'Y' OR P.LAT IS NULL OR P.LNG IS NULL)
     AND (? IS NULL OR P.ZONE_ID = ? OR (? = 'NONE' AND P.ZONE_ID IS NULL))
     AND (? IS NULL OR INSTR(P.PARTNER_NM, ?) > 0
          OR EXISTS (SELECT 1 FROM TB_DLV_PARTNER_ALIAS A
                      WHERE A.PARTNER_ID = P.PARTNER_ID AND A.DEL_YN = 'N' AND INSTR(A.ALIAS_NM, ?) > 0))`;

/** 거래처 목록 (유형·권역·키워드·위치 미확인, 페이징, 별칭 수·활동·수락 소속 사용자 수) — 조건 12개, size, offset */
export const Query_W_Dawon_DLV_PRT_LST_010000_000001 = `
  SELECT P.PARTNER_ID      AS partnerId,
         P.PARTNER_TYPE_CD AS partnerTypeCd,
         P.PARTNER_NM      AS partnerNm,
         P.ADDR            AS addr,
         P.ADDR_DTL        AS addrDtl,
         P.ZONE_ID         AS zoneId,
         Z.ZONE_NM         AS zoneNm,
         IF(P.LAT IS NOT NULL AND P.LNG IS NOT NULL, 'Y', 'N') AS geoYn,
         IF(P.ROOM_ID IS NULL, 'N', 'Y') AS roomYn,
         P.USE_YN          AS useYn,
         (SELECT COUNT(*) FROM TB_DLV_PARTNER_ALIAS A
           WHERE A.PARTNER_ID = P.PARTNER_ID AND A.DEL_YN = 'N') AS aliasCnt,
         (SELECT COUNT(*) FROM TB_DLV_PARTNER_MBR M
           WHERE M.PARTNER_ID = P.PARTNER_ID AND M.JOIN_STS_CD = 'ACCEPTED' AND M.ACTIVE_YN = 'Y') AS mbrCnt
    FROM TB_DLV_PARTNER P
    LEFT JOIN TB_DLV_ZONE Z
      ON Z.ZONE_ID = P.ZONE_ID
     AND Z.COMPANY_ID = P.COMPANY_ID${WHERE}
   ORDER BY P.USE_YN DESC, P.PARTNER_NM, P.PARTNER_ID
   LIMIT ? OFFSET ?`;

/** 거래처 건수 — 조건 12개 */
export const Query_W_Dawon_DLV_PRT_LST_010000_000002 = `
  SELECT COUNT(*) AS totalCnt
    FROM TB_DLV_PARTNER P${WHERE}`;

/** 권역 목록 (거래처 수) — companyId. 사용 중인 권역만 */
export const Query_W_Dawon_DLV_PRT_LST_010000_000003 = `
  SELECT Z.ZONE_ID  AS zoneId,
         Z.ZONE_NM  AS zoneNm,
         Z.SORT_ORD AS sortOrd,
         (SELECT COUNT(*) FROM TB_DLV_PARTNER P
           WHERE P.COMPANY_ID = Z.COMPANY_ID AND P.ZONE_ID = Z.ZONE_ID AND P.USE_YN = 'Y' AND P.DEL_YN = 'N') AS partnerCnt
    FROM TB_DLV_ZONE Z
   WHERE Z.COMPANY_ID = ?
     AND Z.USE_YN = 'Y'
   ORDER BY Z.SORT_ORD, Z.ZONE_ID`;

/** 내 업체 목록 (사장·관리자, 업체 선택용) — userId */
export const Query_W_Dawon_DLV_PRT_LST_010000_000004 = `
  SELECT C.COMPANY_ID      AS companyId,
         C.COMPANY_NM      AS companyNm,
         M.COMPANY_ROLE_CD AS companyRoleCd,
         C.COMPANY_STS_CD  AS companyStsCd
    FROM TB_DLV_COMPANY_MBR M
    JOIN TB_DLV_COMPANY C
      ON C.COMPANY_ID = M.COMPANY_ID
     AND C.DEL_YN = 'N'
   WHERE M.USER_ID = ?
     AND M.ACTIVE_YN = 'Y'
     AND M.JOIN_STS_CD = 'ACCEPTED'
     AND M.COMPANY_ROLE_CD IN ('OWNER', 'MANAGER')
   ORDER BY FIELD(C.COMPANY_STS_CD, 'ACTIVE', 'PENDING', 'SUSPENDED'), C.COMPANY_NM, C.COMPANY_ID`;
