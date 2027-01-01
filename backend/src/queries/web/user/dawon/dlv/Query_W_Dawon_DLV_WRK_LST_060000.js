// Query_W_Dawon_DLV_WRK_LST_060000 — 기사 배차 목록 (WEB 일반 사용자, 2026-12-26, D-42)
// 거래별 MD: docs/Web/Dawon/W_Dawon_DLV_WRK_LST_060000 (기사 배차 목록).md §2
// 모든 Query 는 requireCompanyRole 이 확인한 COMPANY_ID 로 조건을 겁니다. _000001·_000003~_000005 는 _000002 에 합쳤습니다.

/** 기사가 그날 맡은 요청 — 묶음·출발·도착 거래처(전화·주소는 업무용), 5분 안이면 되돌릴 이력 (COMPANY_ID, DLV_DT, 기사) */
export const Query_W_Dawon_DLV_WRK_LST_060000_000002 = `
  SELECT R.DLV_REQ_ID   AS dlvReqId,
         R.SLIP_NO      AS slipNo,
         R.DLV_DT       AS dlvDt,
         R.DLV_TYPE_CD  AS dlvTypeCd,
         R.DLV_STS_CD   AS dlvStsCd,
         R.REQ_MEMO     AS reqMemo,
         R.VERSION_NO   AS versionNo,
         R.DLV_GROUP_ID AS dlvGroupId,
         G.GROUP_NM     AS groupNm,
         F.PARTNER_ID AS fromPartnerId, F.PARTNER_NM AS fromPartnerNm, F.ADDR AS fromAddr, F.ADDR_DTL AS fromAddrDtl, F.TEL_NO AS fromTelNo, F.PARTNER_MEMO AS fromMemo,
         T.PARTNER_ID AS toPartnerId, T.PARTNER_NM AS toPartnerNm, T.ADDR AS toAddr, T.ADDR_DTL AS toAddrDtl, T.TEL_NO AS toTelNo, T.PARTNER_MEMO AS toMemo,
         (SELECT GROUP_CONCAT(CONCAT(I.BAG_SIZE_CD, ':', I.BAG_QTY) ORDER BY I.ITEM_SEQ SEPARATOR ',')
            FROM TB_DLV_REQ_ITEM I WHERE I.DLV_REQ_ID = R.DLV_REQ_ID) AS itemsTxt,
         (SELECT GROUP_CONCAT(X.PRODUCT_TYPE_CD ORDER BY X.SORT_ORD SEPARATOR ',')
            FROM TB_DLV_REQ_PRODUCT X WHERE X.DLV_REQ_ID = R.DLV_REQ_ID) AS productsTxt,
         (SELECT COUNT(*) FROM TB_DLV_FILE E
           WHERE E.DLV_REQ_ID = R.DLV_REQ_ID AND E.FILE_STS_CD = 'ACTIVE' AND E.EXPIRE_DT > NOW()) AS photoCnt,
         (SELECT L.DLV_STS_LOG_ID
            FROM TB_DLV_STATUS_LOG L
           WHERE L.DLV_STS_LOG_ID = (SELECT MAX(M.DLV_STS_LOG_ID) FROM TB_DLV_STATUS_LOG M WHERE M.DLV_REQ_ID = R.DLV_REQ_ID)
             AND L.REG_USER_ID = R.DRIVER_USER_ID
             AND L.AFTER_STS_CD = R.DLV_STS_CD
             AND ((L.BEFORE_STS_CD = 'ASSIGNED' AND L.AFTER_STS_CD = 'PICKED_UP') OR (L.BEFORE_STS_CD = 'PICKED_UP' AND L.AFTER_STS_CD = 'DELIVERED'))
             AND L.REG_DT > NOW() - INTERVAL 5 MINUTE) AS undoLogId
    FROM TB_DLV_REQ R
    JOIN TB_DLV_PARTNER F ON F.PARTNER_ID = R.FROM_PARTNER_ID
    JOIN TB_DLV_PARTNER T ON T.PARTNER_ID = R.TO_PARTNER_ID
    LEFT JOIN TB_DLV_GROUP G ON G.DLV_GROUP_ID = R.DLV_GROUP_ID
   WHERE R.COMPANY_ID = ?
     AND R.DLV_DT = ?
     AND R.DRIVER_USER_ID = ?
     AND R.DLV_STS_CD IN ('ASSIGNED', 'PICKED_UP', 'DELIVERED')
     AND R.DEL_YN = 'N'
   ORDER BY G.SORT_ORD, G.DLV_GROUP_ID, R.SLIP_NO`;

/** 활동 기사 목록 — 사장·관리자의 기사 선택용 (COMPANY_ID) */
export const Query_W_Dawon_DLV_WRK_LST_060000_000006 = `
  SELECT M.USER_ID AS userId,
         U.USER_NM AS userNm
    FROM TB_DLV_COMPANY_MBR M
    JOIN TB_USER U ON U.USER_ID = M.USER_ID AND U.DEL_YN = 'N'
   WHERE M.COMPANY_ID = ?
     AND (M.COMPANY_ROLE_CD = 'DRIVER' OR M.DRIVE_YN = 'Y') -- 배송 담당인 사장·관리자 포함 (D-46)
     AND M.ACTIVE_YN = 'Y'
     AND M.JOIN_STS_CD = 'ACCEPTED'
   ORDER BY U.USER_NM, M.USER_ID`;

/** 내가 속한 업체 — 사장·관리자·기사 (USER_ID) */
export const Query_W_Dawon_DLV_WRK_LST_060000_000007 = `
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
   ORDER BY FIELD(C.COMPANY_STS_CD, 'ACTIVE', 'PENDING', 'SUSPENDED'), FIELD(M.COMPANY_ROLE_CD, 'DRIVER', 'OWNER', 'MANAGER'), C.COMPANY_NM, C.COMPANY_ID`;

/** 끝나지 않은 지난 날짜 (COMPANY_ID, 기사, 오늘) */
export const Query_W_Dawon_DLV_WRK_LST_060000_000008 = `
  SELECT DLV_DT   AS dlvDt,
         COUNT(*) AS cnt
    FROM TB_DLV_REQ
   WHERE COMPANY_ID = ?
     AND DRIVER_USER_ID = ?
     AND DLV_DT < ?
     AND DLV_STS_CD IN ('ASSIGNED', 'PICKED_UP')
     AND DEL_YN = 'N'
   GROUP BY DLV_DT
   ORDER BY DLV_DT DESC
   LIMIT 5`;

/** 이 기기의 배송 알림(푸시) 구독 여부 (SESSION_ID, USER_ID) — D-49 */
export const Query_W_Dawon_DLV_WRK_LST_060000_000009 = `
  SELECT IF(PUSH_TOKEN LIKE '{%', 'Y', 'N') AS pushYn
    FROM TB_USER_SESSION
   WHERE SESSION_ID = ?
     AND USER_ID = ?`;

/** 이 기기의 푸시 구독 저장·해제 (구독 JSON|null, 수정자, SESSION_ID, USER_ID) — D-49 */
export const Query_W_Dawon_DLV_WRK_LST_060000_000010 = `
  UPDATE TB_USER_SESSION
     SET PUSH_TOKEN  = ?,
         MOD_USER_ID = ?
   WHERE SESSION_ID = ?
     AND USER_ID = ?
     AND SESSION_STS_CD = 'ACTIVE'`;

/** 같은 브라우저를 쓰던 다른 로그인의 구독 해제 — 남의 배송 알림이 오지 않게 (구독 JSON, SESSION_ID) — D-49 */
export const Query_W_Dawon_DLV_WRK_LST_060000_000011 = `
  UPDATE TB_USER_SESSION
     SET PUSH_TOKEN = NULL
   WHERE PUSH_TOKEN = ?
     AND SESSION_ID <> ?`;
