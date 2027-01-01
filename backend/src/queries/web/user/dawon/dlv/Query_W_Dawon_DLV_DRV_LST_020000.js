// Query_W_Dawon_DLV_DRV_LST_020000 — 기사 목록 (WEB 일반 사용자, 2026-12-26, D-37)
// 거래별 MD: docs/Web/Dawon/W_Dawon_DLV_DRV_LST_020000 (기사 목록).md §2
// Query ID 1개 = SQL 1개, Placeholder 바인딩만 씁니다. COMPANY_ID 는 권한 미들웨어(requireCompanyRole)가 확인한 값만 씁니다.

/**
 * 기사 목록 (활동 여부·키워드, 차량번호, 소속 수락 상태·MOBILE_ENC) — companyId, activeYn ×3, keyword ×2
 * activeYn: Y = 활동 + 수락 대기, N = 해제 + 거절, NULL = 전체. 취소한 초대는 제외
 */
export const Query_W_Dawon_DLV_DRV_LST_020000_000001 = `
  SELECT M.USER_ID     AS userId,
         U.USER_NM     AS userNm,
         U.MOBILE_ENC  AS mobileEnc,
         M.COMPANY_ROLE_CD AS companyRoleCd,
         M.VEHICLE_NO  AS vehicleNo,
         IF(M.COMPANY_ROLE_CD = 'DRIVER', 'Y', M.DRIVE_YN) AS driveYn,
         (SELECT GROUP_CONCAT(Z.ZONE_NM ORDER BY Z.SORT_ORD, Z.ZONE_NM SEPARATOR ', ')
            FROM TB_DLV_ZONE_MBR X
            JOIN TB_DLV_ZONE Z ON Z.ZONE_ID = X.ZONE_ID AND Z.USE_YN = 'Y'
           WHERE X.COMPANY_ID = M.COMPANY_ID AND X.USER_ID = M.USER_ID) AS zoneNms,
         M.ACTIVE_YN   AS activeYn,
         M.JOIN_STS_CD AS joinStsCd,
         COALESCE(M.ACCEPT_DT, M.JOIN_DT) AS joinDt
    FROM TB_DLV_COMPANY_MBR M
    JOIN TB_USER U
      ON U.USER_ID = M.USER_ID
     AND U.DEL_YN = 'N'
   WHERE M.COMPANY_ID = ?
     AND (M.COMPANY_ROLE_CD = 'DRIVER' OR (M.JOIN_STS_CD = 'ACCEPTED' AND M.ACTIVE_YN = 'Y')) -- 사장·관리자는 활동 중일 때만 (D-46)
     AND M.JOIN_STS_CD <> 'CANCELED'
     AND (? IS NULL
          OR (? = 'Y' AND ((M.JOIN_STS_CD = 'ACCEPTED' AND M.ACTIVE_YN = 'Y') OR M.JOIN_STS_CD = 'REQUESTED'))
          OR (? = 'N' AND ((M.JOIN_STS_CD = 'ACCEPTED' AND M.ACTIVE_YN = 'N') OR M.JOIN_STS_CD = 'REJECTED')))
     AND (? IS NULL OR INSTR(U.USER_NM, ?) > 0)
   ORDER BY CASE WHEN M.JOIN_STS_CD = 'ACCEPTED' AND M.ACTIVE_YN = 'Y' THEN 1
                 WHEN M.JOIN_STS_CD = 'REQUESTED' THEN 2
                 ELSE 3 END,
            FIELD(M.COMPANY_ROLE_CD, 'DRIVER', 'OWNER', 'MANAGER'),
            U.USER_NM, M.USER_ID`;

/** 기사별 배정·수거·완료 건수 (일자) — companyId, dlvDt. 취소 제외, 배정 = 맡은 전체, 수거 = 수거를 마친 건(완료 포함) */
export const Query_W_Dawon_DLV_DRV_LST_020000_000002 = `
  SELECT DRIVER_USER_ID AS userId,
         COUNT(*) AS assignedCnt,
         SUM(DLV_STS_CD IN ('PICKED_UP', 'DELIVERED')) AS pickedUpCnt,
         SUM(DLV_STS_CD = 'DELIVERED') AS deliveredCnt
    FROM TB_DLV_REQ
   WHERE COMPANY_ID = ?
     AND DLV_DT = ?
     AND DRIVER_USER_ID IS NOT NULL
     AND DLV_STS_CD IN ('ASSIGNED', 'PICKED_UP', 'DELIVERED')
     AND DEL_YN = 'N'
   GROUP BY DRIVER_USER_ID`;

/** 내 업체 목록 (사장·관리자, 업체 선택용) — userId */
export const Query_W_Dawon_DLV_DRV_LST_020000_000003 = `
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
