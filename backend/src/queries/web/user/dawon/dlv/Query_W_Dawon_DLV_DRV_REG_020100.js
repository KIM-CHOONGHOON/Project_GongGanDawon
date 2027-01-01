// Query_W_Dawon_DLV_DRV_REG_020100 — 기사 등록 (WEB 일반 사용자, 2026-12-26, D-37)
// 거래별 MD: docs/Web/Dawon/W_Dawon_DLV_DRV_REG_020100 (기사 등록).md §2
// Query ID 1개 = SQL 1개, Placeholder 바인딩만 씁니다. COMPANY_ID 는 권한 미들웨어(requireCompanyRole)가 확인한 값만 씁니다.

/** 회원 조회 (MOBILE_HASH 일치, ACTIVE) — mobileHash */
export const Query_W_Dawon_DLV_DRV_REG_020100_000001 = `
  SELECT USER_ID AS userId,
         USER_NM AS userNm
    FROM TB_USER
   WHERE MOBILE_HASH = ?
     AND USER_STS_CD = 'ACTIVE'
     AND DEL_YN = 'N'`;

/** 업체 구성원 여부 확인 (역할·소속 수락 상태) — 처리자 userId, 대상 userId, companyId. 업체 행부터 잠가 같은 업체의 변경을 한 줄로 세움 */
export const Query_W_Dawon_DLV_DRV_REG_020100_000002 = `
  SELECT C.COMPANY_NM      AS companyNm,
         C.ROOM_ID         AS roomId,
         M.USER_ID         AS userId,
         U.USER_NM         AS userNm,
         U.USER_STS_CD     AS userStsCd,
         M.COMPANY_ROLE_CD AS companyRoleCd,
         M.VEHICLE_NO      AS vehicleNo,
         M.DRIVE_YN        AS driveYn,
         M.ACTIVE_YN       AS activeYn,
         M.JOIN_STS_CD     AS joinStsCd
    FROM TB_DLV_COMPANY C
    JOIN TB_DLV_COMPANY_MBR M
      ON M.COMPANY_ID = C.COMPANY_ID
     AND M.USER_ID IN (?, ?)
    JOIN TB_USER U
      ON U.USER_ID = M.USER_ID
   WHERE C.COMPANY_ID = ?
   ORDER BY M.USER_ID
     FOR UPDATE`;

/** 기사 등록 (REQUESTED·ACTIVE_YN=N, 거절·취소·해제 행은 재요청) — companyId, userId, vehicleNo, regUserId, modUserId */
export const Query_W_Dawon_DLV_DRV_REG_020100_000003 = `
  INSERT INTO TB_DLV_COMPANY_MBR (COMPANY_ID, USER_ID, COMPANY_ROLE_CD, VEHICLE_NO, ACTIVE_YN, JOIN_STS_CD, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, 'DRIVER', ?, 'N', 'REQUESTED', ?, ?)
  ON DUPLICATE KEY UPDATE
         COMPANY_ROLE_CD = 'DRIVER',
         VEHICLE_NO      = VALUES(VEHICLE_NO),
         ACTIVE_YN       = 'N',
         JOIN_STS_CD     = 'REQUESTED',
         JOIN_DT         = NOW(),
         ACCEPT_DT       = NULL,
         MOD_USER_ID     = VALUES(MOD_USER_ID),
         MOD_DT          = CURRENT_TIMESTAMP`;

/** 기사 정보 수정 (차량번호·활동 여부) — vehicleNo, activeYn, joinStsCd(초대 취소는 CANCELED), modUserId, companyId, userId */
export const Query_W_Dawon_DLV_DRV_REG_020100_000004 = `
  UPDATE TB_DLV_COMPANY_MBR
     SET VEHICLE_NO  = ?,
         ACTIVE_YN   = ?,
         JOIN_STS_CD = ?,
         MOD_USER_ID = ?,
         MOD_DT      = CURRENT_TIMESTAMP
   WHERE COMPANY_ID = ?
     AND USER_ID = ?
     AND COMPANY_ROLE_CD = 'DRIVER'`;

/** 대상 회원 알림 등록 — noticeId, rcvUserId, title, cn, linkPgmId, refId, regUserId, modUserId */
export const Query_W_Dawon_DLV_DRV_REG_020100_000005 = `
  INSERT INTO TB_NOTICE_MSG (NOTICE_ID, RCV_USER_ID, NOTICE_TYPE_CD, NOTICE_TITLE, NOTICE_CN, LINK_PGM_ID, REF_ID, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, 'DLV', ?, ?, ?, ?, ?, ?)`;

/** 기사 상세 (소속 수락 상태·MOBILE_ENC) — companyId, userId. 회원 찾기에서 이미 구성원인지 볼 때도 씀(역할은 Service 가 확인) */
export const Query_W_Dawon_DLV_DRV_REG_020100_000006 = `
  SELECT M.USER_ID         AS userId,
         U.USER_NM         AS userNm,
         U.MOBILE_ENC      AS mobileEnc,
         M.COMPANY_ROLE_CD AS companyRoleCd,
         M.VEHICLE_NO      AS vehicleNo,
         IF(M.COMPANY_ROLE_CD = 'DRIVER', 'Y', M.DRIVE_YN) AS driveYn,
         M.ACTIVE_YN       AS activeYn,
         M.JOIN_STS_CD     AS joinStsCd,
         COALESCE(M.ACCEPT_DT, M.JOIN_DT) AS joinDt
    FROM TB_DLV_COMPANY_MBR M
    JOIN TB_USER U
      ON U.USER_ID = M.USER_ID
     AND U.DEL_YN = 'N'
   WHERE M.COMPANY_ID = ?
     AND M.USER_ID = ?`;

/** 남은 배정 건수 (배차·수거 상태) — companyId, userId */
export const Query_W_Dawon_DLV_DRV_REG_020100_000007 = `
  SELECT COUNT(*) AS openAssignCnt
    FROM TB_DLV_REQ
   WHERE COMPANY_ID = ?
     AND DRIVER_USER_ID = ?
     AND DLV_STS_CD IN ('ASSIGNED', 'PICKED_UP')
     AND DEL_YN = 'N'`;

/** 공지방 퇴장 (해제된 기사) — modUserId, roomId, userId */
export const Query_W_Dawon_DLV_DRV_REG_020100_000008 = `
  UPDATE TB_CHAT_ROOM_MBR
     SET LEAVE_YN    = 'Y',
         LEAVE_DT    = NOW(),
         MOD_USER_ID = ?,
         MOD_DT      = CURRENT_TIMESTAMP
   WHERE ROOM_ID = ?
     AND USER_ID = ?
     AND LEAVE_YN = 'N'`;

/** 공지방 퇴장 시스템 메시지 등록 — msgId, roomId, sendUserId, msgCn, regUserId, modUserId */
export const Query_W_Dawon_DLV_DRV_REG_020100_000009 = `
  INSERT INTO TB_CHAT_MSG (MSG_ID, ROOM_ID, SEND_USER_ID, MSG_TYPE_CD, MSG_CN, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, ?, 'SYSTEM', ?, ?, ?)`;

/** 대화방 최근 메시지 갱신 — msgId, modUserId, roomId */
export const Query_W_Dawon_DLV_DRV_REG_020100_000010 = `
  UPDATE TB_CHAT_ROOM
     SET LAST_MSG_ID = ?,
         LAST_MSG_DT = NOW(),
         MOD_USER_ID = ?
   WHERE ROOM_ID = ?`;

/** 차량번호·배송 담당 저장 — 사장·관리자 포함 (vehicleNo, driveYn, modUserId, companyId, userId) — D-46 */
export const Query_W_Dawon_DLV_DRV_REG_020100_000011 = `
  UPDATE TB_DLV_COMPANY_MBR
     SET VEHICLE_NO  = ?,
         DRIVE_YN    = ?,
         MOD_USER_ID = ?,
         MOD_DT      = CURRENT_TIMESTAMP
   WHERE COMPANY_ID = ?
     AND USER_ID = ?`;

/** 기사를 관리자로 지정 — 배송은 계속 맡음 (modUserId, companyId, userId) — D-46 */
export const Query_W_Dawon_DLV_DRV_REG_020100_000012 = `
  UPDATE TB_DLV_COMPANY_MBR
     SET COMPANY_ROLE_CD = 'MANAGER',
         DRIVE_YN        = 'Y',
         MOD_USER_ID     = ?,
         MOD_DT          = CURRENT_TIMESTAMP
   WHERE COMPANY_ID = ?
     AND USER_ID = ?
     AND COMPANY_ROLE_CD = 'DRIVER'`;

/** 사용 중인 권역과 이 직원의 담당 여부 (userId, companyId) */
export const Query_W_Dawon_DLV_DRV_REG_020100_000013 = `
  SELECT Z.ZONE_ID AS zoneId,
         Z.ZONE_NM AS zoneNm,
         IF(X.USER_ID IS NULL, 'N', 'Y') AS mineYn
    FROM TB_DLV_ZONE Z
    LEFT JOIN TB_DLV_ZONE_MBR X
      ON X.ZONE_ID = Z.ZONE_ID
     AND X.USER_ID = ?
   WHERE Z.COMPANY_ID = ?
     AND Z.USE_YN = 'Y'
   ORDER BY Z.SORT_ORD, Z.ZONE_NM, Z.ZONE_ID`;

/** 담당 권역 모두 비우기 (companyId, userId) */
export const Query_W_Dawon_DLV_DRV_REG_020100_000014 = `
  DELETE FROM TB_DLV_ZONE_MBR
   WHERE COMPANY_ID = ?
     AND USER_ID = ?`;

/** 담당 권역 등록 (zoneId, userId, companyId, regUserId, modUserId) */
export const Query_W_Dawon_DLV_DRV_REG_020100_000015 = `
  INSERT INTO TB_DLV_ZONE_MBR (ZONE_ID, USER_ID, COMPANY_ID, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, ?, ?, ?)`;
