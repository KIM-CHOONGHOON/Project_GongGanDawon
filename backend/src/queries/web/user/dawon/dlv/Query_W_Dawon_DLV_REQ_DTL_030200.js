// Query_W_Dawon_DLV_REQ_DTL_030200 — 배송 요청 상세·취소 (WEB 일반 사용자, 2026-12-26, D-43)
// 거래별 MD: docs/Web/Dawon/W_Dawon_DLV_REQ_DTL_030200 (배송 요청 상세·취소).md §2
// 모든 Query 는 COMPANY_ID 로 조건을 겁니다. 업체 안에서의 권한(사장·관리자, 거래처, 배정 기사)은 Service 가 확인합니다.
// _000002·_000013 은 _000001 에 합쳤고, _000014 는 폐지. _000004·_000023 은 증빙 사진(D-47), _000010(현황 집계)은 소켓 현황을 만들 때 씁니다.

/** 요청 상세 (DLV_REQ_ID, COMPANY_ID) */
export const Query_W_Dawon_DLV_REQ_DTL_030200_000001 = `
  SELECT R.DLV_REQ_ID      AS dlvReqId,
         R.SLIP_NO         AS slipNo,
         R.DLV_DT          AS dlvDt,
         R.DLV_TYPE_CD     AS dlvTypeCd,
         R.DLV_STS_CD      AS dlvStsCd,
         R.REQ_SIDE_CD     AS reqSideCd,
         R.REQ_MEMO        AS reqMemo,
         R.CANCEL_REASON   AS cancelReason,
         R.VERSION_NO      AS versionNo,
         R.REG_DT          AS regDt,
         R.FROM_PARTNER_ID AS fromPartnerId, F.PARTNER_NM AS fromPartnerNm, F.ADDR AS fromAddr, F.ADDR_DTL AS fromAddrDtl, F.TEL_NO AS fromTelNo,
         R.TO_PARTNER_ID   AS toPartnerId,   T.PARTNER_NM AS toPartnerNm,   T.ADDR AS toAddr,   T.ADDR_DTL AS toAddrDtl,   T.TEL_NO AS toTelNo,
         R.DRIVER_USER_ID  AS driverUserId,
         D.USER_NM         AS driverUserNm,
         V.VEHICLE_NO      AS vehicleNo,
         G.GROUP_NM        AS groupNm,
         COALESCE(NULLIF(U.NICK_NM, ''), U.USER_NM) AS reqUserDispNm,
         O.SLIP_NO         AS orgSlipNo,
         O.DLV_DT          AS orgDlvDt,
         (SELECT GROUP_CONCAT(CONCAT(I.BAG_SIZE_CD, ':', I.BAG_QTY) ORDER BY I.ITEM_SEQ SEPARATOR ',')
            FROM TB_DLV_REQ_ITEM I WHERE I.DLV_REQ_ID = R.DLV_REQ_ID) AS itemsTxt,
         (SELECT GROUP_CONCAT(X.PRODUCT_TYPE_CD ORDER BY X.SORT_ORD SEPARATOR ',')
            FROM TB_DLV_REQ_PRODUCT X WHERE X.DLV_REQ_ID = R.DLV_REQ_ID) AS productsTxt
    FROM TB_DLV_REQ R
    JOIN TB_DLV_PARTNER F ON F.PARTNER_ID = R.FROM_PARTNER_ID
    JOIN TB_DLV_PARTNER T ON T.PARTNER_ID = R.TO_PARTNER_ID
    LEFT JOIN TB_USER D ON D.USER_ID = R.DRIVER_USER_ID
    LEFT JOIN TB_DLV_COMPANY_MBR V ON V.COMPANY_ID = R.COMPANY_ID AND V.USER_ID = R.DRIVER_USER_ID
    LEFT JOIN TB_DLV_GROUP G ON G.DLV_GROUP_ID = R.DLV_GROUP_ID AND G.DEL_YN = 'N'
    LEFT JOIN TB_USER U ON U.USER_ID = R.REQ_USER_ID
    LEFT JOIN TB_DLV_REQ O ON O.DLV_REQ_ID = R.ORG_DLV_REQ_ID
   WHERE R.DLV_REQ_ID = ?
     AND R.COMPANY_ID = ?
     AND R.DEL_YN = 'N'`;

/** 상태 이력 (DLV_REQ_ID, COMPANY_ID) */
export const Query_W_Dawon_DLV_REQ_DTL_030200_000003 = `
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

/** 내 거래처인지 — 수락·활동 소속 또는 확인된 사업자 회원의 같은 번호 거래처 (USER_ID, USER_ID, COMPANY_ID, 출발, 도착) */
export const Query_W_Dawon_DLV_REQ_DTL_030200_000005 = `
  SELECT P.PARTNER_ID AS partnerId
    FROM TB_DLV_PARTNER P
   WHERE (EXISTS (SELECT 1 FROM TB_DLV_PARTNER_MBR M
                   WHERE M.PARTNER_ID = P.PARTNER_ID AND M.USER_ID = ? AND M.JOIN_STS_CD = 'ACCEPTED' AND M.ACTIVE_YN = 'Y')
          OR EXISTS (SELECT 1 FROM TB_USER U
                      WHERE U.USER_ID = ? AND U.DEL_YN = 'N' AND U.BIZ_VERIFY_STS_CD = 'VERIFIED'
                        AND U.BIZ_REG_NO = REPLACE(P.BIZ_REG_NO, '-', '')
                        AND P.PARTNER_TYPE_CD = CASE U.USER_BIZ_TYPE_CD WHEN 'SELLER' THEN 'WHOLESALE' WHEN 'BUYER' THEN 'RETAIL' END))
     AND P.COMPANY_ID = ?
     AND P.PARTNER_ID IN (?, ?)
     AND P.USE_YN = 'Y'
     AND P.DEL_YN = 'N'`;

/** 요청 잠금 조회 (DLV_REQ_ID, COMPANY_ID) */
export const Query_W_Dawon_DLV_REQ_DTL_030200_000006 = `
  SELECT R.DLV_REQ_ID     AS dlvReqId,
         R.SLIP_NO        AS slipNo,
         R.DLV_DT         AS dlvDt,
         R.DLV_TYPE_CD    AS dlvTypeCd,
         R.DLV_STS_CD     AS dlvStsCd,
         R.DLV_GROUP_ID   AS dlvGroupId,
         R.DRIVER_USER_ID AS driverUserId,
         R.REQ_USER_ID    AS reqUserId,
         R.VERSION_NO     AS versionNo,
         R.ROOM_ID        AS roomId,
         R.FROM_PARTNER_ID AS fromPartnerId,
         R.TO_PARTNER_ID   AS toPartnerId,
         F.PARTNER_NM     AS fromPartnerNm,
         T.PARTNER_NM     AS toPartnerNm,
         (SELECT C.ROOM_ID FROM TB_CHAT_ROOM C WHERE C.ROOM_ID = F.ROOM_ID AND C.DEL_YN = 'N') AS fromRoomId,
         (SELECT C.ROOM_ID FROM TB_CHAT_ROOM C WHERE C.ROOM_ID = T.ROOM_ID AND C.DEL_YN = 'N') AS toRoomId
    FROM TB_DLV_REQ R
    JOIN TB_DLV_PARTNER F ON F.PARTNER_ID = R.FROM_PARTNER_ID
    JOIN TB_DLV_PARTNER T ON T.PARTNER_ID = R.TO_PARTNER_ID
   WHERE R.DLV_REQ_ID = ?
     AND R.COMPANY_ID = ?
     AND R.DEL_YN = 'N'
     FOR UPDATE`;

/** 요청 취소 (사유, 수정자, DLV_REQ_ID, COMPANY_ID) */
export const Query_W_Dawon_DLV_REQ_DTL_030200_000007 = `
  UPDATE TB_DLV_REQ
     SET DLV_STS_CD = 'CANCELED',
         CANCEL_DT = NOW(),
         CANCEL_REASON = ?,
         VERSION_NO = VERSION_NO + 1,
         MOD_USER_ID = ?
   WHERE DLV_REQ_ID = ?
     AND COMPANY_ID = ?`;

/** 상태 이력 등록 — 취소 */
export const Query_W_Dawon_DLV_REQ_DTL_030200_000008 = `
  INSERT INTO TB_DLV_STATUS_LOG (DLV_STS_LOG_ID, COMPANY_ID, DLV_REQ_ID, BEFORE_STS_CD, AFTER_STS_CD, DLV_GROUP_ID, DRIVER_USER_ID, STS_MEMO, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, ?, ?, 'CANCELED', ?, ?, ?, ?, ?)`;

/** 기사·요청자 알림 등록 */
export const Query_W_Dawon_DLV_REQ_DTL_030200_000009 = `
  INSERT INTO TB_NOTICE_MSG (NOTICE_ID, RCV_USER_ID, NOTICE_TYPE_CD, NOTICE_TITLE, NOTICE_CN, LINK_PGM_ID, REF_ID, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, 'DLV', ?, ?, 'W_Dawon_DLV_REQ_DTL_030200', ?, ?, ?)`;

/** 이 업체에서 내 역할과 업체 상태 (USER_ID, COMPANY_ID) */
export const Query_W_Dawon_DLV_REQ_DTL_030200_000015 = `
  SELECT C.COMPANY_STS_CD  AS companyStsCd,
         C.AUTO_ACCEPT_YN  AS autoAcceptYn,
         M.COMPANY_ROLE_CD AS companyRoleCd
    FROM TB_DLV_COMPANY C
    LEFT JOIN TB_DLV_COMPANY_MBR M
      ON M.COMPANY_ID = C.COMPANY_ID
     AND M.USER_ID = ?
     AND M.ACTIVE_YN = 'Y'
     AND M.JOIN_STS_CD = 'ACCEPTED'
   WHERE C.COMPANY_ID = ?
     AND C.DEL_YN = 'N'`;

/** 묶음 잠금 조회 (DLV_GROUP_ID, COMPANY_ID) */
export const Query_W_Dawon_DLV_REQ_DTL_030200_000016 = `
  SELECT DLV_GROUP_ID   AS dlvGroupId,
         GROUP_STS_CD   AS groupStsCd,
         DRIVER_USER_ID AS driverUserId
    FROM TB_DLV_GROUP
   WHERE DLV_GROUP_ID = ?
     AND COMPANY_ID = ?
     AND DEL_YN = 'N'
     FOR UPDATE`;

/** 묶음 안 요청 상태 — 취소 제외, 잠금 (DLV_GROUP_ID, COMPANY_ID) */
export const Query_W_Dawon_DLV_REQ_DTL_030200_000017 = `
  SELECT DLV_STS_CD AS dlvStsCd
    FROM TB_DLV_REQ
   WHERE DLV_GROUP_ID = ?
     AND COMPANY_ID = ?
     AND DLV_STS_CD <> 'CANCELED'
     AND DEL_YN = 'N'
     FOR UPDATE`;

/** 묶음 상태 갱신 (상태, 기사, 수정자, DLV_GROUP_ID, COMPANY_ID) */
export const Query_W_Dawon_DLV_REQ_DTL_030200_000018 = `
  UPDATE TB_DLV_GROUP
     SET GROUP_STS_CD = ?,
         DRIVER_USER_ID = ?,
         VERSION_NO = VERSION_NO + 1,
         MOD_USER_ID = ?
   WHERE DLV_GROUP_ID = ?
     AND COMPANY_ID = ?`;

/** 거래처 방 배송 카드 메시지 */
export const Query_W_Dawon_DLV_REQ_DTL_030200_000011 = `
  INSERT INTO TB_CHAT_MSG (MSG_ID, ROOM_ID, SEND_USER_ID, MSG_TYPE_CD, MSG_CN, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, ?, 'DLV', ?, ?, ?)`;

/** 대화방 최근 메시지 갱신 */
export const Query_W_Dawon_DLV_REQ_DTL_030200_000012 = `
  UPDATE TB_CHAT_ROOM
     SET LAST_MSG_ID = ?,
         LAST_MSG_DT = NOW(),
         MOD_USER_ID = ?
   WHERE ROOM_ID = ?`;

/** 거래처 방 참여자별 안 읽은 수 — room:updated 발신용 (ROOM_ID) */
export const Query_W_Dawon_DLV_REQ_DTL_030200_000019 = `
  SELECT M.USER_ID AS userId,
         (SELECT COUNT(*) FROM TB_CHAT_MSG X
           WHERE X.ROOM_ID = M.ROOM_ID
             AND X.DEL_YN = 'N'
             AND X.SEND_USER_ID <> M.USER_ID
             AND X.MSG_ID > COALESCE(M.LAST_READ_MSG_ID, '')) AS unreadCnt
    FROM TB_CHAT_ROOM_MBR M
   WHERE M.ROOM_ID = ?
     AND M.LEAVE_YN = 'N'`;

/** 방에서 보일 내 이름 — 방 대화명 → 기본 대화명 → 실명 (ROOM_ID, USER_ID) */
export const Query_W_Dawon_DLV_REQ_DTL_030200_000020 = `
  SELECT COALESCE(NULLIF(M.ROOM_NICK_NM, ''), NULLIF(U.NICK_NM, ''), U.USER_NM) AS dispNm
    FROM TB_USER U
    LEFT JOIN TB_CHAT_ROOM_MBR M
      ON M.USER_ID = U.USER_ID
     AND M.ROOM_ID = ?
   WHERE U.USER_ID = ?`;

/** 매입 요청 판매점 확인 — 요청 또는 자동 접수로 (상태, 상태, 수정자, DLV_REQ_ID, COMPANY_ID) — D-45 */
export const Query_W_Dawon_DLV_REQ_DTL_030200_000021 = `
  UPDATE TB_DLV_REQ
     SET DLV_STS_CD = ?,
         ACCEPT_DT = IF(? = 'ACCEPTED', NOW(), ACCEPT_DT),
         VERSION_NO = VERSION_NO + 1,
         MOD_USER_ID = ?
   WHERE DLV_REQ_ID = ?
     AND COMPANY_ID = ?
     AND DLV_STS_CD = 'WAIT_SELLER'`;

/** 상태 이력 등록 — 판매점 확인 (이력ID, COMPANY_ID, DLV_REQ_ID, 바뀐 상태, 메모, 등록자, 수정자) */
export const Query_W_Dawon_DLV_REQ_DTL_030200_000022 = `
  INSERT INTO TB_DLV_STATUS_LOG (DLV_STS_LOG_ID, COMPANY_ID, DLV_REQ_ID, BEFORE_STS_CD, AFTER_STS_CD, STS_MEMO, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, ?, 'WAIT_SELLER', ?, ?, ?, ?)`;

/** 증빙 사진 목록 — 만료된 것도 자리 표시용으로 (DLV_REQ_ID, COMPANY_ID) — D-47 */
export const Query_W_Dawon_DLV_REQ_DTL_030200_000004 = `
  SELECT DLV_FILE_ID      AS dlvFileId,
         DLV_FILE_TYPE_CD AS dlvFileTypeCd,
         IF(FILE_STS_CD = 'ACTIVE' AND EXPIRE_DT > NOW(), 'ACTIVE', 'EXPIRED') AS fileStsCd,
         EXPIRE_DT        AS expireDt,
         REG_DT           AS regDt
    FROM TB_DLV_FILE
   WHERE DLV_REQ_ID = ?
     AND COMPANY_ID = ?
     AND FILE_STS_CD <> 'DELETED'
     AND DEL_YN = 'N'
   ORDER BY DLV_FILE_ID`;

/** 증빙 사진 한 장 (DLV_FILE_ID, DLV_REQ_ID, COMPANY_ID) — D-47 */
export const Query_W_Dawon_DLV_REQ_DTL_030200_000023 = `
  SELECT SAVE_PATH    AS savePath,
         SAVE_FILE_NM AS saveFileNm,
         IF(FILE_STS_CD = 'ACTIVE' AND EXPIRE_DT > NOW(), 'Y', 'N') AS usableYn
    FROM TB_DLV_FILE
   WHERE DLV_FILE_ID = ?
     AND DLV_REQ_ID = ?
     AND COMPANY_ID = ?
     AND FILE_STS_CD <> 'DELETED'
     AND DEL_YN = 'N'`;
