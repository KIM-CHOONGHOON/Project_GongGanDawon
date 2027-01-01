// Query_W_Dawon_DLV_CMP_REG_070000 — 배송업체 개설·설정 (WEB 일반 사용자, 2026-12-26, D-35)
// 거래별 MD: docs/Web/Dawon/W_Dawon_DLV_CMP_REG_070000 (배송업체 개설·설정).md §2
// Query ID 1개 = SQL 1개, Placeholder 바인딩만 씁니다. COMPANY_ID 는 권한 미들웨어(requireCompanyRole)가 확인한 값만 씁니다.

/** 내 업체 목록 (역할·상태) — userId. 이 화면은 사장·관리자만 씁니다(기사 제외) */
export const Query_W_Dawon_DLV_CMP_REG_070000_000001 = `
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
   ORDER BY C.COMPANY_NM, C.COMPANY_ID`;

/** 업체 상세·설정 — companyId */
export const Query_W_Dawon_DLV_CMP_REG_070000_000002 = `
  SELECT COMPANY_ID          AS companyId,
         COMPANY_NM          AS companyNm,
         BIZ_REG_NO          AS bizRegNo,
         TEL_NO              AS telNo,
         ADDR                AS addr,
         COMPANY_STS_CD      AS companyStsCd,
         STS_REASON_CN       AS stsReasonCn,
         STS_CHG_DT          AS stsChgDt,
         CUTOFF_TM           AS cutoffTm,
         AUTO_ACCEPT_YN      AS autoAcceptYn,
         GROUP_RADIUS_M      AS groupRadiusM,
         GROUP_MAX_BAG       AS groupMaxBag,
         FILE_RETENTION_DAYS AS fileRetentionDays,
         PARSE_LLM_YN        AS parseLlmYn,
         SMS_NOTI_YN         AS smsNotiYn,
         SMS_DAY_LIMIT       AS smsDayLimit,
         ROOM_ID             AS roomId
    FROM TB_DLV_COMPANY
   WHERE COMPANY_ID = ?
     AND DEL_YN = 'N'`;

/** 사업자등록번호 중복 확인 — bizRegNo(숫자 10자리). 개설 때는 채번 잠금을 잡은 뒤 불러 동시 개설도 걸러냄 */
export const Query_W_Dawon_DLV_CMP_REG_070000_000003 = `
  SELECT COMPANY_ID AS companyId
    FROM TB_DLV_COMPANY
   WHERE REPLACE(BIZ_REG_NO, '-', '') = ?
     AND DEL_YN = 'N'
   LIMIT 1`;

/** 업체 등록 (승인 대기) — companyId, companyNm, bizRegNo, telNo, addr, regUserId, modUserId */
export const Query_W_Dawon_DLV_CMP_REG_070000_000004 = `
  INSERT INTO TB_DLV_COMPANY (COMPANY_ID, COMPANY_NM, BIZ_REG_NO, TEL_NO, ADDR, COMPANY_STS_CD, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, ?, ?, ?, 'PENDING', ?, ?)`;

/** 개설자 사장 등록 — companyId, userId, regUserId, modUserId */
export const Query_W_Dawon_DLV_CMP_REG_070000_000005 = `
  INSERT INTO TB_DLV_COMPANY_MBR (COMPANY_ID, USER_ID, COMPANY_ROLE_CD, ACTIVE_YN, JOIN_STS_CD, ACCEPT_DT, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, 'OWNER', 'Y', 'ACCEPTED', NOW(), ?, ?)`;

/**
 * 업체 정보·설정 수정 — 보낸 항목만 바꿉니다
 * companyNm, telNo 변경 여부('Y'|'N'), telNo, addr 변경 여부, addr, cutoffTm, autoAcceptYn, groupRadiusM, groupMaxBag,
 * fileRetentionDays, parseLlmYn (NULL 이면 유지), modUserId, companyId
 */
export const Query_W_Dawon_DLV_CMP_REG_070000_000006 = `
  UPDATE TB_DLV_COMPANY
     SET COMPANY_NM          = COALESCE(?, COMPANY_NM),
         TEL_NO              = IF(? = 'Y', ?, TEL_NO),
         ADDR                = IF(? = 'Y', ?, ADDR),
         CUTOFF_TM           = COALESCE(?, CUTOFF_TM),
         AUTO_ACCEPT_YN      = COALESCE(?, AUTO_ACCEPT_YN),
         GROUP_RADIUS_M      = COALESCE(?, GROUP_RADIUS_M),
         GROUP_MAX_BAG       = COALESCE(?, GROUP_MAX_BAG),
         FILE_RETENTION_DAYS = COALESCE(?, FILE_RETENTION_DAYS),
         PARSE_LLM_YN        = COALESCE(?, PARSE_LLM_YN),
         SMS_NOTI_YN         = COALESCE(?, SMS_NOTI_YN),
         SMS_DAY_LIMIT       = COALESCE(?, SMS_DAY_LIMIT),
         MOD_USER_ID         = ?,
         MOD_DT              = CURRENT_TIMESTAMP
   WHERE COMPANY_ID = ?
     AND DEL_YN = 'N'`;

/** 구성원 목록 (사장·관리자, 소속 수락 상태·MOBILE_ENC) — companyId. 취소한 요청은 제외 */
export const Query_W_Dawon_DLV_CMP_REG_070000_000007 = `
  SELECT M.USER_ID         AS userId,
         U.USER_NM         AS userNm,
         U.MOBILE_ENC      AS mobileEnc,
         M.COMPANY_ROLE_CD AS companyRoleCd,
         M.ACTIVE_YN       AS activeYn,
         M.JOIN_STS_CD     AS joinStsCd,
         COALESCE(M.ACCEPT_DT, M.JOIN_DT) AS joinDt
    FROM TB_DLV_COMPANY_MBR M
    JOIN TB_USER U
      ON U.USER_ID = M.USER_ID
     AND U.DEL_YN = 'N'
   WHERE M.COMPANY_ID = ?
     AND M.COMPANY_ROLE_CD IN ('OWNER', 'MANAGER')
     AND M.JOIN_STS_CD <> 'CANCELED'
   ORDER BY FIELD(M.JOIN_STS_CD, 'ACCEPTED', 'REQUESTED', 'REJECTED'), M.ACTIVE_YN DESC,
            FIELD(M.COMPANY_ROLE_CD, 'OWNER', 'MANAGER'), U.USER_NM, M.USER_ID`;

/** 회원 조회 (MOBILE_HASH 일치, ACTIVE) — mobileHash */
export const Query_W_Dawon_DLV_CMP_REG_070000_000008 = `
  SELECT USER_ID AS userId
    FROM TB_USER
   WHERE MOBILE_HASH = ?
     AND USER_STS_CD = 'ACTIVE'
     AND DEL_YN = 'N'`;

/** 관리자 등록 (REQUESTED·ACTIVE_YN=N, 거절·취소·해제 행은 재요청) — companyId, userId, companyRoleCd, regUserId, modUserId */
export const Query_W_Dawon_DLV_CMP_REG_070000_000009 = `
  INSERT INTO TB_DLV_COMPANY_MBR (COMPANY_ID, USER_ID, COMPANY_ROLE_CD, ACTIVE_YN, JOIN_STS_CD, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, ?, 'N', 'REQUESTED', ?, ?)
  ON DUPLICATE KEY UPDATE
         COMPANY_ROLE_CD = VALUES(COMPANY_ROLE_CD),
         ACTIVE_YN       = 'N',
         JOIN_STS_CD     = 'REQUESTED',
         JOIN_DT         = NOW(),
         ACCEPT_DT       = NULL,
         MOD_USER_ID     = VALUES(MOD_USER_ID),
         MOD_DT          = CURRENT_TIMESTAMP`;

/** 구성원 역할·활동 변경 (ACCEPTED 행만, 수락 대기는 CANCELED) — companyRoleCd, activeYn, joinStsCd, modUserId, companyId, userId */
export const Query_W_Dawon_DLV_CMP_REG_070000_000010 = `
  UPDATE TB_DLV_COMPANY_MBR
     SET COMPANY_ROLE_CD = ?,
         ACTIVE_YN       = ?,
         JOIN_STS_CD     = ?,
         MOD_USER_ID     = ?,
         MOD_DT          = CURRENT_TIMESTAMP
   WHERE COMPANY_ID = ?
     AND USER_ID = ?
     AND COMPANY_ROLE_CD IN ('OWNER', 'MANAGER')`;

/** 권역 목록 (거래처 수) — companyId */
export const Query_W_Dawon_DLV_CMP_REG_070000_000011 = `
  SELECT Z.ZONE_ID     AS zoneId,
         Z.ZONE_NM     AS zoneNm,
         Z.CENTER_ADDR AS centerAddr,
         IF(Z.CENTER_LAT IS NOT NULL AND Z.CENTER_LNG IS NOT NULL, 'Y', 'N') AS geoYn,
         Z.RADIUS_M    AS radiusM,
         Z.SORT_ORD    AS sortOrd,
         Z.USE_YN      AS useYn,
         (SELECT COUNT(*)
            FROM TB_DLV_PARTNER P
           WHERE P.COMPANY_ID = Z.COMPANY_ID
             AND P.ZONE_ID = Z.ZONE_ID
             AND P.USE_YN = 'Y'
             AND P.DEL_YN = 'N') AS partnerCnt
    FROM TB_DLV_ZONE Z
   WHERE Z.COMPANY_ID = ?
   ORDER BY Z.USE_YN DESC, Z.SORT_ORD, Z.ZONE_ID`;

/** 권역 등록 — zoneId, companyId, zoneNm, centerAddr, radiusM, sortOrd, regUserId, modUserId. 좌표는 지오코딩 어댑터가 생기면 채움 */
export const Query_W_Dawon_DLV_CMP_REG_070000_000012 = `
  INSERT INTO TB_DLV_ZONE (ZONE_ID, COMPANY_ID, ZONE_NM, CENTER_ADDR, RADIUS_M, SORT_ORD, USE_YN, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, ?, ?, ?, ?, 'Y', ?, ?)`;

/** 권역 수정 — centerAddr ×2(좌표 유지 판단), zoneNm, centerAddr, radiusM, sortOrd, modUserId, companyId, zoneId. 주소가 바뀌면 좌표를 지움 */
export const Query_W_Dawon_DLV_CMP_REG_070000_000013 = `
  UPDATE TB_DLV_ZONE
     SET CENTER_LAT  = IF(CENTER_ADDR <=> ?, CENTER_LAT, NULL),
         CENTER_LNG  = IF(CENTER_ADDR <=> ?, CENTER_LNG, NULL),
         GEO_TRY_DT  = IF(CENTER_LAT IS NULL, NULL, GEO_TRY_DT), -- 저장하면 좌표를 다시 찾습니다 (D-48)
         ZONE_NM     = ?,
         CENTER_ADDR = ?,
         RADIUS_M    = ?,
         SORT_ORD    = ?,
         MOD_USER_ID = ?,
         MOD_DT      = CURRENT_TIMESTAMP
   WHERE COMPANY_ID = ?
     AND ZONE_ID = ?
     AND USE_YN = 'Y'`;

/** 권역 사용 중지 — modUserId, companyId, zoneId */
export const Query_W_Dawon_DLV_CMP_REG_070000_000014 = `
  UPDATE TB_DLV_ZONE
     SET USE_YN      = 'N',
         MOD_USER_ID = ?,
         MOD_DT      = CURRENT_TIMESTAMP
   WHERE COMPANY_ID = ?
     AND ZONE_ID = ?
     AND USE_YN = 'Y'`;

/** 대상 회원 알림 등록 (초대·역할 변경·승인 요청) — noticeId, rcvUserId, title, cn, linkPgmId, refId, regUserId, modUserId */
export const Query_W_Dawon_DLV_CMP_REG_070000_000015 = `
  INSERT INTO TB_NOTICE_MSG (NOTICE_ID, RCV_USER_ID, NOTICE_TYPE_CD, NOTICE_TITLE, NOTICE_CN, LINK_PGM_ID, REF_ID, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, 'DLV', ?, ?, ?, ?, ?, ?)`;

/** 서비스 운영자 목록 (승인 요청 알림 대상) — 공간다원 직원 관리자 */
export const Query_W_Dawon_DLV_CMP_REG_070000_000016 = `
  SELECT USER_ID AS userId
    FROM TB_USER
   WHERE USER_ROLE_CD = 'ADMIN'
     AND USER_TYPE_CD = 'STAFF'
     AND USER_STS_CD = 'ACTIVE'
     AND DEL_YN = 'N'`;

/** 업체 공지방 등록 (ROOM_TYPE_CD='COMPANY') — roomId, roomNm, regUserId, modUserId */
export const Query_W_Dawon_DLV_CMP_REG_070000_000017 = `
  INSERT INTO TB_CHAT_ROOM (ROOM_ID, ROOM_TYPE_CD, ROOM_NM, REG_USER_ID, MOD_USER_ID)
  VALUES (?, 'COMPANY', ?, ?, ?)`;

/** 공지방 참여자 등록 (개설자 OWNER) — roomId, userId, roomRoleCd, regUserId, modUserId */
export const Query_W_Dawon_DLV_CMP_REG_070000_000018 = `
  INSERT INTO TB_CHAT_ROOM_MBR (ROOM_ID, USER_ID, ROOM_ROLE_CD, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, ?, ?, ?)`;

/** 공지방 개설 시스템 메시지 등록 — msgId, roomId, sendUserId, msgCn, regUserId, modUserId (구성원 해제 안내 겸용) */
export const Query_W_Dawon_DLV_CMP_REG_070000_000019 = `
  INSERT INTO TB_CHAT_MSG (MSG_ID, ROOM_ID, SEND_USER_ID, MSG_TYPE_CD, MSG_CN, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, ?, 'SYSTEM', ?, ?, ?)`;

/** 대화방 최근 메시지 갱신 — msgId, modUserId, roomId */
export const Query_W_Dawon_DLV_CMP_REG_070000_000020 = `
  UPDATE TB_CHAT_ROOM
     SET LAST_MSG_ID = ?,
         LAST_MSG_DT = NOW(),
         MOD_USER_ID = ?
   WHERE ROOM_ID = ?`;

/** 업체 공지방ID 갱신 — roomId, modUserId, companyId. 공지방이 없을 때만(동시 생성 방지) */
export const Query_W_Dawon_DLV_CMP_REG_070000_000021 = `
  UPDATE TB_DLV_COMPANY
     SET ROOM_ID     = ?,
         MOD_USER_ID = ?,
         MOD_DT      = CURRENT_TIMESTAMP
   WHERE COMPANY_ID = ?
     AND ROOM_ID IS NULL
     AND DEL_YN = 'N'`;

/** 내 사업자 정보 (개설 자격 — 회원상세구분·확인 상태·사업자등록번호·주소) — userId */
export const Query_W_Dawon_DLV_CMP_REG_070000_000022 = `
  SELECT USER_BIZ_TYPE_CD  AS userBizTypeCd,
         BIZ_VERIFY_STS_CD AS bizVerifyStsCd,
         BIZ_REG_NO        AS bizRegNo,
         BIZ_ADDR          AS bizAddr,
         BIZ_ADDR_DTL      AS bizAddrDtl
    FROM TB_USER
   WHERE USER_ID = ?
     AND DEL_YN = 'N'`;

/** 구성원 잠금 조회 (업체 전체, 역할·활동·수락 상태, FOR UPDATE) — companyId */
export const Query_W_Dawon_DLV_CMP_REG_070000_000023 = `
  SELECT M.USER_ID         AS userId,
         U.USER_NM         AS userNm,
         M.COMPANY_ROLE_CD AS companyRoleCd,
         M.ACTIVE_YN       AS activeYn,
         M.JOIN_STS_CD     AS joinStsCd
    FROM TB_DLV_COMPANY_MBR M
    JOIN TB_USER U
      ON U.USER_ID = M.USER_ID
   WHERE M.COMPANY_ID = ?
   ORDER BY M.USER_ID
     FOR UPDATE`;

/** 공지방 퇴장 (활동 해제된 구성원) — modUserId, roomId, userId */
export const Query_W_Dawon_DLV_CMP_REG_070000_000024 = `
  UPDATE TB_CHAT_ROOM_MBR
     SET LEAVE_YN    = 'Y',
         LEAVE_DT    = NOW(),
         MOD_USER_ID = ?,
         MOD_DT      = CURRENT_TIMESTAMP
   WHERE ROOM_ID = ?
     AND USER_ID = ?
     AND LEAVE_YN = 'N'`;

/** 해제한 구성원이 나가야 할 거래처 방 (이 업체의 거래처 방 중 참여 중, 그 거래처의 활동 소속이면 제외) — userId ×2, companyId (D-38) */
export const Query_W_Dawon_DLV_CMP_REG_070000_000025 = `
  SELECT P.ROOM_ID AS roomId
    FROM TB_DLV_PARTNER P
    JOIN TB_CHAT_ROOM_MBR R
      ON R.ROOM_ID = P.ROOM_ID
     AND R.USER_ID = ?
     AND R.LEAVE_YN = 'N'
    LEFT JOIN TB_DLV_PARTNER_MBR M
      ON M.PARTNER_ID = P.PARTNER_ID
     AND M.USER_ID = ?
     AND M.JOIN_STS_CD = 'ACCEPTED'
     AND M.ACTIVE_YN = 'Y'
   WHERE P.COMPANY_ID = ?
     AND M.USER_ID IS NULL
   ORDER BY P.ROOM_ID`;

/** 구성원이 맡은 남은 배송 건수 (companyId, userId) — D-46 */
export const Query_W_Dawon_DLV_CMP_REG_070000_000026 = `
  SELECT COUNT(*) AS openAssignCnt
    FROM TB_DLV_REQ
   WHERE COMPANY_ID = ?
     AND DRIVER_USER_ID = ?
     AND DLV_STS_CD IN ('ASSIGNED', 'PICKED_UP')
     AND DEL_YN = 'N'`;

/** 해제한 구성원의 담당 권역 비우기 (companyId, userId) — D-46 */
export const Query_W_Dawon_DLV_CMP_REG_070000_000027 = `
  DELETE FROM TB_DLV_ZONE_MBR
   WHERE COMPANY_ID = ?
     AND USER_ID = ?`;

/** 해제한 구성원의 배송 담당 끄기 (modUserId, companyId, userId) — D-46 */
export const Query_W_Dawon_DLV_CMP_REG_070000_000028 = `
  UPDATE TB_DLV_COMPANY_MBR
     SET DRIVE_YN    = 'N',
         MOD_USER_ID = ?
   WHERE COMPANY_ID = ?
     AND USER_ID = ?`;
