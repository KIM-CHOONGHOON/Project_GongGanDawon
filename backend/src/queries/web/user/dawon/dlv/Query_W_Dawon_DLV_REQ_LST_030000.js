// Query_W_Dawon_DLV_REQ_LST_030000 — 배송 요청 통합 목록 (WEB 일반 사용자, 2026-12-26, D-40)
// 거래별 MD: docs/Web/Dawon/W_Dawon_DLV_REQ_LST_030000 (배송 요청 통합 목록).md §2
// 모든 Query 는 requireCompanyRole 이 확인한 COMPANY_ID 로 조건을 겁니다.
// _000003(품목)·_000011(종류)은 목록 Query 에 합쳐 폐지했습니다.

// 조건 값: COMPANY_ID, DLV_DT, 소매점|null ×2, 도매점|null ×2, 상태들|null ×2, 유형|null ×2, 전표|null ×2
const WHERE_LIST = `
   WHERE R.COMPANY_ID = ?
     AND R.DLV_DT = ?
     AND (? IS NULL OR R.GROUP_BASE_PARTNER_ID = ?)
     AND (? IS NULL OR IF(R.DLV_TYPE_CD = 'RETURN', R.TO_PARTNER_ID, R.FROM_PARTNER_ID) = ?)
     AND (? IS NULL OR FIND_IN_SET(R.DLV_STS_CD, ?))
     AND (? IS NULL OR R.DLV_TYPE_CD = ?)
     AND (? IS NULL OR R.SLIP_NO = ?)
     AND R.DEL_YN = 'N'`;

const REQ_COLUMNS = `
         R.DLV_REQ_ID      AS dlvReqId,
         R.SLIP_NO         AS slipNo,
         R.DLV_DT          AS dlvDt,
         R.DLV_TYPE_CD     AS dlvTypeCd,
         R.DLV_STS_CD      AS dlvStsCd,
         R.REQ_SIDE_CD     AS reqSideCd,
         R.VERSION_NO      AS versionNo,
         R.REG_DT          AS regDt,
         F.PARTNER_NM      AS fromPartnerNm,
         T.PARTNER_NM      AS toPartnerNm,
         D.USER_NM         AS driverUserNm,
         COALESCE(NULLIF(U.NICK_NM, ''), U.USER_NM) AS reqUserDispNm,
         EXISTS (SELECT 1 FROM TB_DLV_STATUS_LOG L
                  WHERE L.DLV_REQ_ID = R.DLV_REQ_ID
                    AND L.BEFORE_STS_CD IS NULL
                    AND L.STS_MEMO LIKE '%· 마감 후 요청%') AS lateYn,
         (SELECT GROUP_CONCAT(CONCAT(I.BAG_SIZE_CD, ':', I.BAG_QTY) ORDER BY I.ITEM_SEQ SEPARATOR ',')
            FROM TB_DLV_REQ_ITEM I WHERE I.DLV_REQ_ID = R.DLV_REQ_ID) AS itemsTxt,
         (SELECT GROUP_CONCAT(X.PRODUCT_TYPE_CD ORDER BY X.SORT_ORD SEPARATOR ',')
            FROM TB_DLV_REQ_PRODUCT X WHERE X.DLV_REQ_ID = R.DLV_REQ_ID) AS productsTxt`;

const REQ_JOINS = `
    JOIN TB_DLV_PARTNER F ON F.PARTNER_ID = R.FROM_PARTNER_ID
    JOIN TB_DLV_PARTNER T ON T.PARTNER_ID = R.TO_PARTNER_ID
    LEFT JOIN TB_USER D ON D.USER_ID = R.DRIVER_USER_ID
    LEFT JOIN TB_USER U ON U.USER_ID = R.REQ_USER_ID`;

/** 요청 목록 — 새 전표부터 (WHERE_LIST 값, LIMIT, OFFSET) */
export const Query_W_Dawon_DLV_REQ_LST_030000_000001 = `
  SELECT ${REQ_COLUMNS}
    FROM TB_DLV_REQ R ${REQ_JOINS} ${WHERE_LIST}
   ORDER BY R.SLIP_NO DESC
   LIMIT ? OFFSET ?`;

/** 요청 건수 (WHERE_LIST 값) */
export const Query_W_Dawon_DLV_REQ_LST_030000_000002 = `
  SELECT COUNT(*) AS totalCnt
    FROM TB_DLV_REQ R ${WHERE_LIST}`;

const PARTNER_SUMMARY = `
         P.PARTNER_NM AS partnerNm,
         COUNT(*)     AS reqCnt,
         SUM(R.DLV_STS_CD = 'REQUESTED') AS requestedCnt,
         SUM(R.DLV_STS_CD IN ('REQUESTED', 'ACCEPTED')) AS unassignedCnt,
         SUM(R.TOTAL_BAG_QTY) AS bagQty`;

/** 소매점별 집계 — 취소 제외 (COMPANY_ID, DLV_DT) */
export const Query_W_Dawon_DLV_REQ_LST_030000_000004 = `
  SELECT P.PARTNER_ID AS partnerId, ${PARTNER_SUMMARY}
    FROM TB_DLV_REQ R
    JOIN TB_DLV_PARTNER P ON P.PARTNER_ID = R.GROUP_BASE_PARTNER_ID
   WHERE R.COMPANY_ID = ?
     AND R.DLV_DT = ?
     AND R.DLV_STS_CD <> 'CANCELED'
     AND R.DEL_YN = 'N'
   GROUP BY P.PARTNER_ID, P.PARTNER_NM
   ORDER BY P.PARTNER_NM, P.PARTNER_ID`;

/** 도매점별 집계 — 배송은 출발지, 반품은 도착지, 취소 제외 (COMPANY_ID, DLV_DT) */
export const Query_W_Dawon_DLV_REQ_LST_030000_000005 = `
  SELECT P.PARTNER_ID AS partnerId, ${PARTNER_SUMMARY}
    FROM TB_DLV_REQ R
    JOIN TB_DLV_PARTNER P ON P.PARTNER_ID = IF(R.DLV_TYPE_CD = 'RETURN', R.TO_PARTNER_ID, R.FROM_PARTNER_ID)
   WHERE R.COMPANY_ID = ?
     AND R.DLV_DT = ?
     AND R.DLV_STS_CD <> 'CANCELED'
     AND R.DEL_YN = 'N'
   GROUP BY P.PARTNER_ID, P.PARTNER_NM
   ORDER BY P.PARTNER_NM, P.PARTNER_ID`;

/** 접수 대상 잠금 조회 (DLV_REQ_ID, COMPANY_ID) */
export const Query_W_Dawon_DLV_REQ_LST_030000_000006 = `
  SELECT DLV_REQ_ID  AS dlvReqId,
         SLIP_NO     AS slipNo,
         DLV_DT      AS dlvDt,
         DLV_STS_CD  AS dlvStsCd,
         VERSION_NO  AS versionNo,
         REQ_USER_ID AS reqUserId,
         ROOM_ID     AS roomId
    FROM TB_DLV_REQ
   WHERE DLV_REQ_ID = ?
     AND COMPANY_ID = ?
     AND DEL_YN = 'N'
     FOR UPDATE`;

/** 요청 접수 (수정자, DLV_REQ_ID, COMPANY_ID, VERSION_NO) */
export const Query_W_Dawon_DLV_REQ_LST_030000_000007 = `
  UPDATE TB_DLV_REQ
     SET DLV_STS_CD = 'ACCEPTED',
         ACCEPT_DT = NOW(),
         VERSION_NO = VERSION_NO + 1,
         MOD_USER_ID = ?
   WHERE DLV_REQ_ID = ?
     AND COMPANY_ID = ?
     AND VERSION_NO = ?
     AND DLV_STS_CD = 'REQUESTED'`;

/** 상태 이력 등록 — 접수 */
export const Query_W_Dawon_DLV_REQ_LST_030000_000008 = `
  INSERT INTO TB_DLV_STATUS_LOG (DLV_STS_LOG_ID, COMPANY_ID, DLV_REQ_ID, BEFORE_STS_CD, AFTER_STS_CD, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, ?, 'REQUESTED', 'ACCEPTED', ?, ?)`;

/** 일자 현황 — 건수와 크기별 수거·배송 완료 봉투. 수거에는 배송 완료도 포함 (COMPANY_ID, DLV_DT) */
export const Query_W_Dawon_DLV_REQ_LST_030000_000009 = `
  SELECT COUNT(DISTINCT IF(R.DLV_STS_CD <> 'CANCELED', R.DLV_REQ_ID, NULL)) AS reqCnt,
         COUNT(DISTINCT IF(R.DLV_STS_CD = 'CANCELED', R.DLV_REQ_ID, NULL)) AS cancelCnt,
         COUNT(DISTINCT IF(R.DLV_STS_CD = 'REQUESTED', R.DLV_REQ_ID, NULL)) AS requestedCnt,
         COUNT(DISTINCT IF(R.DLV_STS_CD IN ('REQUESTED', 'ACCEPTED'), R.DLV_REQ_ID, NULL)) AS unassignedCnt,
         COALESCE(SUM(IF(R.DLV_STS_CD IN ('PICKED_UP', 'DELIVERED') AND I.BAG_SIZE_CD = 'L', I.BAG_QTY, 0)), 0) AS pickL,
         COALESCE(SUM(IF(R.DLV_STS_CD IN ('PICKED_UP', 'DELIVERED') AND I.BAG_SIZE_CD = 'M', I.BAG_QTY, 0)), 0) AS pickM,
         COALESCE(SUM(IF(R.DLV_STS_CD IN ('PICKED_UP', 'DELIVERED') AND I.BAG_SIZE_CD = 'S', I.BAG_QTY, 0)), 0) AS pickS,
         COALESCE(SUM(IF(R.DLV_STS_CD = 'DELIVERED' AND I.BAG_SIZE_CD = 'L', I.BAG_QTY, 0)), 0) AS doneL,
         COALESCE(SUM(IF(R.DLV_STS_CD = 'DELIVERED' AND I.BAG_SIZE_CD = 'M', I.BAG_QTY, 0)), 0) AS doneM,
         COALESCE(SUM(IF(R.DLV_STS_CD = 'DELIVERED' AND I.BAG_SIZE_CD = 'S', I.BAG_QTY, 0)), 0) AS doneS
    FROM TB_DLV_REQ R
    LEFT JOIN TB_DLV_REQ_ITEM I ON I.DLV_REQ_ID = R.DLV_REQ_ID
   WHERE R.COMPANY_ID = ?
     AND R.DLV_DT = ?
     AND R.DEL_YN = 'N'`;

/** 요청자 알림 등록 */
export const Query_W_Dawon_DLV_REQ_LST_030000_000010 = `
  INSERT INTO TB_NOTICE_MSG (NOTICE_ID, RCV_USER_ID, NOTICE_TYPE_CD, NOTICE_TITLE, NOTICE_CN, LINK_PGM_ID, REF_ID, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, 'DLV', ?, ?, ?, ?, ?, ?)`;

/** 요청 상세 + 내가 참여 중인 관련 대화방(취소하러 갈 곳) (USER_ID, DLV_REQ_ID, COMPANY_ID) */
export const Query_W_Dawon_DLV_REQ_LST_030000_000012 = `
  SELECT ${REQ_COLUMNS},
         R.REQ_MEMO      AS reqMemo,
         R.CANCEL_REASON AS cancelReason,
         (SELECT M.ROOM_ID
            FROM TB_CHAT_ROOM_MBR M
            JOIN TB_CHAT_ROOM CR ON CR.ROOM_ID = M.ROOM_ID AND CR.DEL_YN = 'N'
           WHERE M.USER_ID = ?
             AND M.LEAVE_YN = 'N'
             AND M.ROOM_ID IN (R.ROOM_ID, F.ROOM_ID, T.ROOM_ID)
           ORDER BY M.ROOM_ID <=> R.ROOM_ID DESC, M.ROOM_ID
           LIMIT 1) AS roomId
    FROM TB_DLV_REQ R ${REQ_JOINS}
   WHERE R.DLV_REQ_ID = ?
     AND R.COMPANY_ID = ?
     AND R.DEL_YN = 'N'`;

/** 상태 이력 (DLV_REQ_ID, COMPANY_ID) */
export const Query_W_Dawon_DLV_REQ_LST_030000_000013 = `
  SELECT L.DLV_STS_LOG_ID AS dlvStsLogId,
         L.BEFORE_STS_CD  AS beforeStsCd,
         L.AFTER_STS_CD   AS afterStsCd,
         L.STS_MEMO       AS stsMemo,
         L.REG_DT         AS regDt,
         COALESCE(NULLIF(U.NICK_NM, ''), U.USER_NM) AS regUserDispNm
    FROM TB_DLV_STATUS_LOG L
    LEFT JOIN TB_USER U ON U.USER_ID = L.REG_USER_ID
   WHERE L.DLV_REQ_ID = ?
     AND L.COMPANY_ID = ?
   ORDER BY L.DLV_STS_LOG_ID`;

/** 접수하지 않은 지난 날짜 (COMPANY_ID, 오늘) */
export const Query_W_Dawon_DLV_REQ_LST_030000_000014 = `
  SELECT DLV_DT   AS dlvDt,
         COUNT(*) AS cnt
    FROM TB_DLV_REQ
   WHERE COMPANY_ID = ?
     AND DLV_DT < ?
     AND DLV_STS_CD = 'REQUESTED'
     AND DEL_YN = 'N'
   GROUP BY DLV_DT
   ORDER BY DLV_DT DESC
   LIMIT 5`;

/** 내가 사장·관리자인 업체 (USER_ID) */
export const Query_W_Dawon_DLV_REQ_LST_030000_000015 = `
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
