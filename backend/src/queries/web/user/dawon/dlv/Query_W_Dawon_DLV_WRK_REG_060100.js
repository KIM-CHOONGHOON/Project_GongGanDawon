// Query_W_Dawon_DLV_WRK_REG_060100 — 수거·배송 확인 등록 (WEB 일반 사용자, 2026-12-26, D-42)
// 거래별 MD: docs/Web/Dawon/W_Dawon_DLV_WRK_REG_060100 (수거·배송 확인 등록).md §2
// 모든 Query 는 requireCompanyRole 이 확인한 COMPANY_ID 로 조건을 겁니다.
// _000001·_000005·_000017 은 증빙 사진(2026-12-27, D-47), _000011(현황 집계)은 소켓 현황을 만들 때 씁니다.

/** 요청 잠금 조회 — 본인 배정 (DLV_REQ_ID, COMPANY_ID, 기사) */
export const Query_W_Dawon_DLV_WRK_REG_060100_000002 = `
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
     AND R.DRIVER_USER_ID = ?
     AND R.DEL_YN = 'N'
     FOR UPDATE`;

/** 수거·배송 완료 처리 (상태, 상태, 상태, 수정자, DLV_REQ_ID, COMPANY_ID) */
export const Query_W_Dawon_DLV_WRK_REG_060100_000003 = `
  UPDATE TB_DLV_REQ
     SET DLV_STS_CD = ?,
         PICKUP_DT = IF(? = 'PICKED_UP', NOW(), PICKUP_DT),
         DELIVERED_DT = IF(? = 'DELIVERED', NOW(), DELIVERED_DT),
         VERSION_NO = VERSION_NO + 1,
         MOD_USER_ID = ?
   WHERE DLV_REQ_ID = ?
     AND COMPANY_ID = ?`;

/** 상태 이력 등록 */
export const Query_W_Dawon_DLV_WRK_REG_060100_000004 = `
  INSERT INTO TB_DLV_STATUS_LOG (DLV_STS_LOG_ID, COMPANY_ID, DLV_REQ_ID, BEFORE_STS_CD, AFTER_STS_CD, DLV_GROUP_ID, DRIVER_USER_ID, STS_MEMO, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

/** 되돌릴 이력 — 본인이 남긴 그 요청의 마지막 이력, 5분 이내 여부 (DLV_STS_LOG_ID, COMPANY_ID, 기사) */
export const Query_W_Dawon_DLV_WRK_REG_060100_000006 = `
  SELECT L.DLV_REQ_ID    AS dlvReqId,
         L.BEFORE_STS_CD AS beforeStsCd,
         L.AFTER_STS_CD  AS afterStsCd,
         L.REG_DT > NOW() - INTERVAL 5 MINUTE AS inTimeYn,
         L.DLV_STS_LOG_ID = (SELECT MAX(M.DLV_STS_LOG_ID) FROM TB_DLV_STATUS_LOG M WHERE M.DLV_REQ_ID = L.DLV_REQ_ID) AS lastYn
    FROM TB_DLV_STATUS_LOG L
   WHERE L.DLV_STS_LOG_ID = ?
     AND L.COMPANY_ID = ?
     AND L.REG_USER_ID = ?`;

/** 상태 되돌리기 (상태, 상태, 수정자, DLV_REQ_ID, COMPANY_ID) */
export const Query_W_Dawon_DLV_WRK_REG_060100_000007 = `
  UPDATE TB_DLV_REQ
     SET DLV_STS_CD = ?,
         DELIVERED_DT = NULL,
         PICKUP_DT = IF(? = 'ASSIGNED', NULL, PICKUP_DT),
         VERSION_NO = VERSION_NO + 1,
         MOD_USER_ID = ?
   WHERE DLV_REQ_ID = ?
     AND COMPANY_ID = ?`;

/** 요청자 알림 등록 */
export const Query_W_Dawon_DLV_WRK_REG_060100_000010 = `
  INSERT INTO TB_NOTICE_MSG (NOTICE_ID, RCV_USER_ID, NOTICE_TYPE_CD, NOTICE_TITLE, NOTICE_CN, LINK_PGM_ID, REF_ID, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, 'DLV', ?, ?, 'W_Dawon_DLV_REQ_DTL_030200', ?, ?, ?)`;

/** 묶음 잠금 조회 (DLV_GROUP_ID, COMPANY_ID) */
export const Query_W_Dawon_DLV_WRK_REG_060100_000014 = `
  SELECT DLV_GROUP_ID   AS dlvGroupId,
         GROUP_STS_CD   AS groupStsCd,
         DRIVER_USER_ID AS driverUserId
    FROM TB_DLV_GROUP
   WHERE DLV_GROUP_ID = ?
     AND COMPANY_ID = ?
     AND DEL_YN = 'N'
     FOR UPDATE`;

/** 묶음 안 요청 상태 — 취소 제외, 잠금 (DLV_GROUP_ID, COMPANY_ID) */
export const Query_W_Dawon_DLV_WRK_REG_060100_000008 = `
  SELECT DLV_STS_CD AS dlvStsCd
    FROM TB_DLV_REQ
   WHERE DLV_GROUP_ID = ?
     AND COMPANY_ID = ?
     AND DLV_STS_CD <> 'CANCELED'
     AND DEL_YN = 'N'
     FOR UPDATE`;

/** 묶음 상태 갱신 (상태, 기사, 수정자, DLV_GROUP_ID, COMPANY_ID) */
export const Query_W_Dawon_DLV_WRK_REG_060100_000009 = `
  UPDATE TB_DLV_GROUP
     SET GROUP_STS_CD = ?,
         DRIVER_USER_ID = ?,
         VERSION_NO = VERSION_NO + 1,
         MOD_USER_ID = ?
   WHERE DLV_GROUP_ID = ?
     AND COMPANY_ID = ?`;

/** 거래처 방 배송 카드 메시지 */
export const Query_W_Dawon_DLV_WRK_REG_060100_000012 = `
  INSERT INTO TB_CHAT_MSG (MSG_ID, ROOM_ID, SEND_USER_ID, MSG_TYPE_CD, MSG_CN, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, ?, 'DLV', ?, ?, ?)`;

/** 대화방 최근 메시지 갱신 */
export const Query_W_Dawon_DLV_WRK_REG_060100_000013 = `
  UPDATE TB_CHAT_ROOM
     SET LAST_MSG_ID = ?,
         LAST_MSG_DT = NOW(),
         MOD_USER_ID = ?
   WHERE ROOM_ID = ?`;

/** 거래처 방 참여자별 안 읽은 수 — room:updated 발신용 (ROOM_ID) */
export const Query_W_Dawon_DLV_WRK_REG_060100_000015 = `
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
export const Query_W_Dawon_DLV_WRK_REG_060100_000016 = `
  SELECT COALESCE(NULLIF(M.ROOM_NICK_NM, ''), NULLIF(U.NICK_NM, ''), U.USER_NM) AS dispNm
    FROM TB_USER U
    LEFT JOIN TB_CHAT_ROOM_MBR M
      ON M.USER_ID = U.USER_ID
     AND M.ROOM_ID = ?
   WHERE U.USER_ID = ?`;

/** 배송 사진 보관 일수 (COMPANY_ID) — D-47 */
export const Query_W_Dawon_DLV_WRK_REG_060100_000001 = `
  SELECT FILE_RETENTION_DAYS AS fileRetentionDays
    FROM TB_DLV_COMPANY
   WHERE COMPANY_ID = ?`;

/** 배송 증빙 사진 등록 (파일ID, 업체, 요청, 이력, 용도, 원본명, 저장 폴더, 저장 파일명, 크기, 보관 일수, 등록자, 수정자) — D-47 */
export const Query_W_Dawon_DLV_WRK_REG_060100_000005 = `
  INSERT INTO TB_DLV_FILE (DLV_FILE_ID, COMPANY_ID, DLV_REQ_ID, DLV_STS_LOG_ID, DLV_FILE_TYPE_CD, FILE_TYPE_CD, ORG_FILE_NM, FILE_EXT, SAVE_PATH, SAVE_FILE_NM, MIME_TYPE, FILE_SIZE, EXPIRE_DT, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, ?, ?, ?, 'IMAGE', ?, 'jpg', ?, ?, 'image/jpeg', ?, NOW() + INTERVAL ? DAY, ?, ?)`;

/** 되돌린 확인의 사진 삭제 표시 — 저장 파일은 정리 배치가 지웁니다 (수정자, DLV_STS_LOG_ID, COMPANY_ID) — D-47 */
export const Query_W_Dawon_DLV_WRK_REG_060100_000017 = `
  UPDATE TB_DLV_FILE
     SET FILE_STS_CD = 'DELETED',
         DEL_YN = 'Y',
         MOD_USER_ID = ?
   WHERE DLV_STS_LOG_ID = ?
     AND COMPANY_ID = ?`;
