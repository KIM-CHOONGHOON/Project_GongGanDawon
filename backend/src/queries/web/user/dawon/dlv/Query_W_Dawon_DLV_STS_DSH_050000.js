// Query_W_Dawon_DLV_STS_DSH_050000 — 당일 실시간 배송 현황 (WEB 일반 사용자, 2026-12-26, D-44)
// 거래별 MD: docs/Web/Dawon/W_Dawon_DLV_STS_DSH_050000 (당일 실시간 배송 현황).md §2
// 모든 Query 는 requireCompanyRole 이 확인한 COMPANY_ID 로 조건을 겁니다. 값: COMPANY_ID, DLV_DT

/** 요청 건수 — 수거에는 배송 완료도 포함 */
export const Query_W_Dawon_DLV_STS_DSH_050000_000001 = `
  SELECT COALESCE(SUM(R.DLV_STS_CD <> 'CANCELED'), 0) AS total,
         COALESCE(SUM(R.DLV_STS_CD <> 'CANCELED' AND R.DLV_TYPE_CD = 'DELIVERY'), 0) AS delivery,
         COALESCE(SUM(R.DLV_STS_CD <> 'CANCELED' AND R.DLV_TYPE_CD = 'PURCHASE'), 0) AS purchase,
         COALESCE(SUM(R.DLV_STS_CD <> 'CANCELED' AND R.DLV_TYPE_CD = 'RETURN'), 0) AS returnCnt,
         COALESCE(SUM(R.DLV_STS_CD = 'WAIT_SELLER'), 0) AS waitSeller,
         COALESCE(SUM(R.DLV_STS_CD = 'CANCELED'), 0) AS canceled,
         COALESCE(SUM(R.DLV_STS_CD IN ('REQUESTED', 'ACCEPTED')), 0) AS unassigned,
         COALESCE(SUM(R.DLV_STS_CD IN ('PICKED_UP', 'DELIVERED')), 0) AS pickedUp,
         COALESCE(SUM(R.DLV_STS_CD = 'DELIVERED'), 0) AS delivered
    FROM TB_DLV_REQ R
   WHERE R.COMPANY_ID = ?
     AND R.DLV_DT = ?
     AND R.DEL_YN = 'N'`;

/** 크기별 요청·수거·배송 완료 봉투 */
export const Query_W_Dawon_DLV_STS_DSH_050000_000002 = `
  SELECT I.BAG_SIZE_CD AS bagSizeCd,
         SUM(I.BAG_QTY) AS requested,
         SUM(IF(R.DLV_STS_CD IN ('PICKED_UP', 'DELIVERED'), I.BAG_QTY, 0)) AS pickedUp,
         SUM(IF(R.DLV_STS_CD = 'DELIVERED', I.BAG_QTY, 0)) AS delivered
    FROM TB_DLV_REQ R
    JOIN TB_DLV_REQ_ITEM I ON I.DLV_REQ_ID = R.DLV_REQ_ID
   WHERE R.COMPANY_ID = ?
     AND R.DLV_DT = ?
     AND R.DEL_YN = 'N'
     AND R.DLV_STS_CD <> 'CANCELED'
   GROUP BY I.BAG_SIZE_CD`;

/** 기사별 맡은 건·수거·배송 완료 */
export const Query_W_Dawon_DLV_STS_DSH_050000_000003 = `
  SELECT U.USER_NM AS driverNm,
         R.DRIVER_USER_ID AS driverUserId,
         COUNT(*) AS assigned,
         SUM(R.DLV_STS_CD IN ('PICKED_UP', 'DELIVERED')) AS pickedUp,
         SUM(R.DLV_STS_CD = 'DELIVERED') AS delivered
    FROM TB_DLV_REQ R
    JOIN TB_USER U ON U.USER_ID = R.DRIVER_USER_ID
   WHERE R.COMPANY_ID = ?
     AND R.DLV_DT = ?
     AND R.DEL_YN = 'N'
     AND R.DLV_STS_CD IN ('ASSIGNED', 'PICKED_UP', 'DELIVERED')
   GROUP BY R.DRIVER_USER_ID, U.USER_NM
   ORDER BY U.USER_NM, R.DRIVER_USER_ID`;

/** 미배차 목록 — 오래된 순 20건 */
export const Query_W_Dawon_DLV_STS_DSH_050000_000004 = `
  SELECT R.DLV_REQ_ID    AS dlvReqId,
         R.SLIP_NO       AS slipNo,
         R.DLV_DT        AS dlvDt,
         R.DLV_TYPE_CD   AS dlvTypeCd,
         R.DLV_STS_CD    AS dlvStsCd,
         R.TOTAL_BAG_QTY AS totalBagQty,
         R.REG_DT        AS regDt,
         F.PARTNER_NM    AS fromPartnerNm,
         T.PARTNER_NM    AS toPartnerNm
    FROM TB_DLV_REQ R
    JOIN TB_DLV_PARTNER F ON F.PARTNER_ID = R.FROM_PARTNER_ID
    JOIN TB_DLV_PARTNER T ON T.PARTNER_ID = R.TO_PARTNER_ID
   WHERE R.COMPANY_ID = ?
     AND R.DLV_DT = ?
     AND R.DEL_YN = 'N'
     AND R.DLV_STS_CD IN ('REQUESTED', 'ACCEPTED')
   ORDER BY R.REG_DT, R.DLV_REQ_ID
   LIMIT 20`;

/** 시간대별 요청·배송 완료 — 완료는 그날 안에 끝난 건만 (값 ×2) */
export const Query_W_Dawon_DLV_STS_DSH_050000_000005 = `
  SELECT hr, SUM(req) AS requested, SUM(dlv) AS delivered
    FROM (SELECT HOUR(R.REG_DT) AS hr, 1 AS req, 0 AS dlv
            FROM TB_DLV_REQ R
   WHERE R.COMPANY_ID = ?
     AND R.DLV_DT = ?
     AND R.DEL_YN = 'N'
             AND R.DLV_STS_CD <> 'CANCELED'
           UNION ALL
          SELECT HOUR(R.DELIVERED_DT), 0, 1
            FROM TB_DLV_REQ R
   WHERE R.COMPANY_ID = ?
     AND R.DLV_DT = ?
     AND R.DEL_YN = 'N'
             AND R.DLV_STS_CD = 'DELIVERED'
             AND DATE(R.DELIVERED_DT) = R.DLV_DT) H
   GROUP BY hr
   ORDER BY hr`;

/** 내가 사장·관리자인 업체 (USER_ID) */
export const Query_W_Dawon_DLV_STS_DSH_050000_000006 = `
  SELECT C.COMPANY_ID     AS companyId,
         C.COMPANY_NM     AS companyNm,
         C.COMPANY_STS_CD AS companyStsCd
    FROM TB_DLV_COMPANY_MBR M
    JOIN TB_DLV_COMPANY C
      ON C.COMPANY_ID = M.COMPANY_ID
     AND C.DEL_YN = 'N'
   WHERE M.USER_ID = ?
     AND M.ACTIVE_YN = 'Y'
     AND M.JOIN_STS_CD = 'ACCEPTED'
     AND M.COMPANY_ROLE_CD IN ('OWNER', 'MANAGER')
   ORDER BY FIELD(C.COMPANY_STS_CD, 'ACTIVE', 'PENDING', 'SUSPENDED'), C.COMPANY_NM, C.COMPANY_ID`;
