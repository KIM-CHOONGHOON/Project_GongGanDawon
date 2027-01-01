// Query_W_Dawon_DLV_GRP_MNG_040000 — 배송 묶음 조정·기사 배정 (WEB 일반 사용자, 2026-12-26, D-41)
// 거래별 MD: docs/Web/Dawon/W_Dawon_DLV_GRP_MNG_040000 (배송 묶음 조정·기사 배정).md §2
// 모든 Query 는 requireCompanyRole 이 확인한 COMPANY_ID 로 조건을 겁니다.
// _000003·_000020 은 _000002 에, _000014·_000015 는 _000012 에 합쳤고, _000019(현황 집계)는 소켓 현황을 만들 때 씁니다.

/** 묶음 목록 (COMPANY_ID, DLV_DT) */
export const Query_W_Dawon_DLV_GRP_MNG_040000_000001 = `
  SELECT G.DLV_GROUP_ID   AS dlvGroupId,
         G.GROUP_NM       AS groupNm,
         G.ZONE_ID        AS zoneId,
         G.GROUP_STS_CD   AS groupStsCd,
         G.DRIVER_USER_ID AS driverUserId,
         U.USER_NM        AS driverUserNm,
         G.VERSION_NO     AS versionNo
    FROM TB_DLV_GROUP G
    LEFT JOIN TB_USER U ON U.USER_ID = G.DRIVER_USER_ID
   WHERE G.COMPANY_ID = ?
     AND G.DLV_DT = ?
     AND G.DEL_YN = 'N'
   ORDER BY G.SORT_ORD, G.DLV_GROUP_ID`;

/** 그날의 요청 — 분배 기준(B)은 물건을 최종으로 받는 도착 거래처(D-48). 취소·판매점 확인 전 매입 제외, 묶음에 없는 것(미배정) 포함 (COMPANY_ID, DLV_DT) */
export const Query_W_Dawon_DLV_GRP_MNG_040000_000002 = `
  SELECT R.DLV_REQ_ID    AS dlvReqId,
         R.SLIP_NO       AS slipNo,
         R.DLV_DT        AS dlvDt,
         R.DLV_TYPE_CD   AS dlvTypeCd,
         R.DLV_STS_CD    AS dlvStsCd,
         R.DLV_GROUP_ID  AS dlvGroupId,
         R.TOTAL_BAG_QTY AS totalBagQty,
         R.VERSION_NO    AS versionNo,
         B.PARTNER_ID    AS basePartnerId,
         B.PARTNER_NM    AS basePartnerNm,
         B.LAT           AS lat,
         B.LNG           AS lng,
         Z.ZONE_ID       AS zoneId,
         Z.ZONE_NM       AS zoneNm,
         Z.SORT_ORD      AS zoneSortOrd,
         F.PARTNER_NM    AS fromPartnerNm,
         T.PARTNER_NM    AS toPartnerNm,
         (SELECT GROUP_CONCAT(CONCAT(I.BAG_SIZE_CD, ':', I.BAG_QTY) ORDER BY I.ITEM_SEQ SEPARATOR ',')
            FROM TB_DLV_REQ_ITEM I WHERE I.DLV_REQ_ID = R.DLV_REQ_ID) AS itemsTxt,
         (SELECT GROUP_CONCAT(X.PRODUCT_TYPE_CD ORDER BY X.SORT_ORD SEPARATOR ',')
            FROM TB_DLV_REQ_PRODUCT X WHERE X.DLV_REQ_ID = R.DLV_REQ_ID) AS productsTxt
    FROM TB_DLV_REQ R
    JOIN TB_DLV_PARTNER B ON B.PARTNER_ID = R.TO_PARTNER_ID
    JOIN TB_DLV_PARTNER F ON F.PARTNER_ID = R.FROM_PARTNER_ID
    JOIN TB_DLV_PARTNER T ON T.PARTNER_ID = R.TO_PARTNER_ID
    LEFT JOIN TB_DLV_ZONE Z ON Z.ZONE_ID = B.ZONE_ID AND Z.USE_YN = 'Y'
   WHERE R.COMPANY_ID = ?
     AND R.DLV_DT = ?
     AND R.DLV_STS_CD NOT IN ('CANCELED', 'WAIT_SELLER')
     AND R.DEL_YN = 'N'
   ORDER BY B.PARTNER_NM, B.PARTNER_ID, R.SLIP_NO`;

/** 활동 기사와 그날 맡은 건수 (DLV_DT, COMPANY_ID) */
export const Query_W_Dawon_DLV_GRP_MNG_040000_000004 = `
  SELECT M.USER_ID    AS userId,
         U.USER_NM    AS userNm,
         M.VEHICLE_NO AS vehicleNo,
         M.COMPANY_ROLE_CD AS companyRoleCd,
         (SELECT GROUP_CONCAT(X.ZONE_ID) FROM TB_DLV_ZONE_MBR X WHERE X.COMPANY_ID = M.COMPANY_ID AND X.USER_ID = M.USER_ID) AS zoneIdsTxt,
         (SELECT COUNT(*) FROM TB_DLV_REQ R
           WHERE R.COMPANY_ID = M.COMPANY_ID
             AND R.DLV_DT = ?
             AND R.DRIVER_USER_ID = M.USER_ID
             AND R.DLV_STS_CD <> 'CANCELED'
             AND R.DEL_YN = 'N') AS assignedCnt
    FROM TB_DLV_COMPANY_MBR M
    JOIN TB_USER U ON U.USER_ID = M.USER_ID AND U.DEL_YN = 'N'
   WHERE M.COMPANY_ID = ?
     AND (M.COMPANY_ROLE_CD = 'DRIVER' OR M.DRIVE_YN = 'Y') -- 배송 담당인 사장·관리자 포함 (D-46)
     AND M.ACTIVE_YN = 'Y'
     AND M.JOIN_STS_CD = 'ACCEPTED'
   ORDER BY U.USER_NM, M.USER_ID`;

/** 업체 설정 잠금 — 같은 업체의 묶음 변경을 한 줄로 세웁니다 (COMPANY_ID) */
export const Query_W_Dawon_DLV_GRP_MNG_040000_000005 = `
  SELECT GROUP_MAX_BAG AS groupMaxBag,
         GROUP_RADIUS_M AS groupRadiusM
    FROM TB_DLV_COMPANY
   WHERE COMPANY_ID = ?
     FOR UPDATE`;

/** 권역 확인 — 사용 중 (ZONE_ID, COMPANY_ID) */
export const Query_W_Dawon_DLV_GRP_MNG_040000_000006 = `
  SELECT ZONE_ID AS zoneId
    FROM TB_DLV_ZONE
   WHERE ZONE_ID = ?
     AND COMPANY_ID = ?
     AND USE_YN = 'Y'`;

/** 묶음 등록 */
export const Query_W_Dawon_DLV_GRP_MNG_040000_000007 = `
  INSERT INTO TB_DLV_GROUP (DLV_GROUP_ID, COMPANY_ID, DLV_DT, GROUP_NM, ZONE_ID, SORT_ORD, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;

/** 묶음 잠금 조회 (DLV_GROUP_ID, COMPANY_ID) */
export const Query_W_Dawon_DLV_GRP_MNG_040000_000008 = `
  SELECT DLV_GROUP_ID   AS dlvGroupId,
         DLV_DT         AS dlvDt,
         GROUP_NM       AS groupNm,
         ZONE_ID        AS zoneId,
         GROUP_STS_CD   AS groupStsCd,
         DRIVER_USER_ID AS driverUserId,
         VERSION_NO     AS versionNo
    FROM TB_DLV_GROUP
   WHERE DLV_GROUP_ID = ?
     AND COMPANY_ID = ?
     AND DEL_YN = 'N'
     FOR UPDATE`;

/** 묶음 이름 변경 (이름, 수정자, DLV_GROUP_ID, COMPANY_ID) */
export const Query_W_Dawon_DLV_GRP_MNG_040000_000009 = `
  UPDATE TB_DLV_GROUP
     SET GROUP_NM = ?,
         VERSION_NO = VERSION_NO + 1,
         MOD_USER_ID = ?
   WHERE DLV_GROUP_ID = ?
     AND COMPANY_ID = ?`;

/** 빈 묶음 삭제 (수정자, DLV_GROUP_ID, COMPANY_ID) */
export const Query_W_Dawon_DLV_GRP_MNG_040000_000010 = `
  UPDATE TB_DLV_GROUP
     SET DEL_YN = 'Y',
         VERSION_NO = VERSION_NO + 1,
         MOD_USER_ID = ?
   WHERE DLV_GROUP_ID = ?
     AND COMPANY_ID = ?`;

/** 요청 잠금 조회 (DLV_REQ_ID, COMPANY_ID) */
export const Query_W_Dawon_DLV_GRP_MNG_040000_000011 = `
  SELECT DLV_REQ_ID            AS dlvReqId,
         SLIP_NO               AS slipNo,
         DLV_DT                AS dlvDt,
         DLV_STS_CD            AS dlvStsCd,
         DLV_GROUP_ID          AS dlvGroupId,
         DRIVER_USER_ID        AS driverUserId,
         TO_PARTNER_ID         AS basePartnerId,
         TOTAL_BAG_QTY         AS totalBagQty,
         ROOM_ID               AS roomId,
         VERSION_NO            AS versionNo
    FROM TB_DLV_REQ
   WHERE DLV_REQ_ID = ?
     AND COMPANY_ID = ?
     AND DEL_YN = 'N'
     FOR UPDATE`;

/** 요청의 묶음·상태·기사 변경 — 기사가 있으면 배차, 없으면 배차 해제 (묶음, 상태, 기사, 기사, 상태, 수정자, DLV_REQ_ID, COMPANY_ID) */
export const Query_W_Dawon_DLV_GRP_MNG_040000_000012 = `
  UPDATE TB_DLV_REQ
     SET DLV_GROUP_ID = ?,
         DLV_STS_CD = ?,
         DRIVER_USER_ID = ?,
         ASSIGN_DT = IF(? IS NULL, NULL, NOW()),
         ACCEPT_DT = IF(? = 'REQUESTED', ACCEPT_DT, COALESCE(ACCEPT_DT, NOW())),
         VERSION_NO = VERSION_NO + 1,
         MOD_USER_ID = ?
   WHERE DLV_REQ_ID = ?
     AND COMPANY_ID = ?`;

/** 묶음 상태·기사 변경 (상태, 기사, 배차 새로 확정 Y/N, 상태, 수정자, DLV_GROUP_ID, COMPANY_ID) */
export const Query_W_Dawon_DLV_GRP_MNG_040000_000013 = `
  UPDATE TB_DLV_GROUP
     SET GROUP_STS_CD = ?,
         DRIVER_USER_ID = ?,
         DISPATCH_DT = CASE WHEN ? = 'Y' THEN NOW() WHEN ? = 'DRAFT' THEN NULL ELSE DISPATCH_DT END,
         VERSION_NO = VERSION_NO + 1,
         MOD_USER_ID = ?
   WHERE DLV_GROUP_ID = ?
     AND COMPANY_ID = ?`;

/** 상태 이력 등록 */
export const Query_W_Dawon_DLV_GRP_MNG_040000_000016 = `
  INSERT INTO TB_DLV_STATUS_LOG (DLV_STS_LOG_ID, COMPANY_ID, DLV_REQ_ID, BEFORE_STS_CD, AFTER_STS_CD, DLV_GROUP_ID, DRIVER_USER_ID, STS_MEMO, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

/** 거래처 기본 권역 변경 (ZONE_ID, 수정자, PARTNER_ID, COMPANY_ID) */
export const Query_W_Dawon_DLV_GRP_MNG_040000_000017 = `
  UPDATE TB_DLV_PARTNER
     SET ZONE_ID = ?,
         MOD_USER_ID = ?
   WHERE PARTNER_ID = ?
     AND COMPANY_ID = ?`;

/** 기사 알림 등록 */
export const Query_W_Dawon_DLV_GRP_MNG_040000_000018 = `
  INSERT INTO TB_NOTICE_MSG (NOTICE_ID, RCV_USER_ID, NOTICE_TYPE_CD, NOTICE_TITLE, NOTICE_CN, LINK_PGM_ID, REF_ID, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, 'DLV', ?, ?, 'W_Dawon_DLV_WRK_LST_060000', ?, ?, ?)`;

/** 묶음 안 요청 — 취소 제외, 잠금 (DLV_GROUP_ID, COMPANY_ID) */
export const Query_W_Dawon_DLV_GRP_MNG_040000_000021 = `
  SELECT DLV_REQ_ID     AS dlvReqId,
         SLIP_NO        AS slipNo,
         DLV_DT         AS dlvDt,
         DLV_STS_CD     AS dlvStsCd,
         DRIVER_USER_ID AS driverUserId,
         TOTAL_BAG_QTY  AS totalBagQty,
         ROOM_ID        AS roomId
    FROM TB_DLV_REQ
   WHERE DLV_GROUP_ID = ?
     AND COMPANY_ID = ?
     AND DLV_STS_CD <> 'CANCELED'
     AND DEL_YN = 'N'
   ORDER BY DLV_REQ_ID
     FOR UPDATE`;

/** 기사 활동 여부 잠금 확인 — 배차하는 사이 해제되지 않게 (COMPANY_ID, USER_ID) */
export const Query_W_Dawon_DLV_GRP_MNG_040000_000022 = `
  SELECT M.USER_ID AS userId,
         U.USER_NM AS userNm
    FROM TB_DLV_COMPANY_MBR M
    JOIN TB_USER U ON U.USER_ID = M.USER_ID AND U.DEL_YN = 'N'
   WHERE M.COMPANY_ID = ?
     AND M.USER_ID = ?
     AND (M.COMPANY_ROLE_CD = 'DRIVER' OR M.DRIVE_YN = 'Y')
     AND M.ACTIVE_YN = 'Y'
     AND M.JOIN_STS_CD = 'ACCEPTED'
     FOR UPDATE`;

/** 내가 사장·관리자인 업체 (USER_ID) */
export const Query_W_Dawon_DLV_GRP_MNG_040000_000023 = `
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

/** 업체 묶음 봉투 상한 조회 — 화면 표시용 (COMPANY_ID) */
export const Query_W_Dawon_DLV_GRP_MNG_040000_000024 = `
  SELECT GROUP_MAX_BAG AS groupMaxBag,
         GROUP_RADIUS_M AS groupRadiusM
    FROM TB_DLV_COMPANY
   WHERE COMPANY_ID = ?`;

/** 사용 중인 권역 — 새 묶음 만들 때 고르기 (COMPANY_ID) */
export const Query_W_Dawon_DLV_GRP_MNG_040000_000025 = `
  SELECT ZONE_ID AS zoneId,
         ZONE_NM AS zoneNm,
         SORT_ORD AS sortOrd,
         CENTER_LAT AS lat,
         CENTER_LNG AS lng,
         RADIUS_M AS radiusM
    FROM TB_DLV_ZONE
   WHERE COMPANY_ID = ?
     AND USE_YN = 'Y'
   ORDER BY SORT_ORD, ZONE_NM, ZONE_ID`;

/** 묶음별 마지막 알림 전달 결과 (COMPANY_ID, DLV_DT) — D-49 */
export const Query_W_Dawon_DLV_GRP_MNG_040000_000026 = `
  SELECT L.DLV_GROUP_ID   AS dlvGroupId,
         L.CHANNEL_CD     AS channelCd,
         L.SEND_STS_CD    AS sendStsCd,
         L.FAIL_REASON_CD AS failReasonCd,
         L.REG_DT         AS regDt
    FROM TB_DLV_NOTI_LOG L
    JOIN (SELECT MAX(X.NOTI_LOG_ID) AS id
            FROM TB_DLV_NOTI_LOG X
            JOIN TB_DLV_GROUP G ON G.DLV_GROUP_ID = X.DLV_GROUP_ID AND G.DRIVER_USER_ID = X.RCV_USER_ID
           WHERE G.COMPANY_ID = ?
             AND G.DLV_DT = ?
             AND G.DEL_YN = 'N'
           GROUP BY X.DLV_GROUP_ID) T ON T.id = L.NOTI_LOG_ID`;

/** 알림을 다시 보낼 묶음 (DLV_GROUP_ID, COMPANY_ID) — D-49 */
export const Query_W_Dawon_DLV_GRP_MNG_040000_000027 = `
  SELECT G.GROUP_NM       AS groupNm,
         G.DRIVER_USER_ID AS driverUserId,
         G.GROUP_STS_CD   AS groupStsCd,
         (SELECT COUNT(*) FROM TB_DLV_REQ R WHERE R.DLV_GROUP_ID = G.DLV_GROUP_ID AND R.DLV_STS_CD IN ('ASSIGNED', 'PICKED_UP') AND R.DEL_YN = 'N') AS reqCnt,
         (SELECT COALESCE(SUM(R.TOTAL_BAG_QTY), 0) FROM TB_DLV_REQ R WHERE R.DLV_GROUP_ID = G.DLV_GROUP_ID AND R.DLV_STS_CD IN ('ASSIGNED', 'PICKED_UP') AND R.DEL_YN = 'N') AS bagQty
    FROM TB_DLV_GROUP G
   WHERE G.DLV_GROUP_ID = ?
     AND G.COMPANY_ID = ?
     AND G.DEL_YN = 'N'`;
