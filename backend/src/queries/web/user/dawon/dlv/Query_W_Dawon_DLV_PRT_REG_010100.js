// Query_W_Dawon_DLV_PRT_REG_010100 — 거래처 등록 (WEB 일반 사용자, 2026-12-26, D-38)
// 거래별 MD: docs/Web/Dawon/W_Dawon_DLV_PRT_REG_010100 (거래처 등록).md §2
// Query ID 1개 = SQL 1개, Placeholder 바인딩만 씁니다. COMPANY_ID 는 권한 미들웨어(requireCompanyRole)가 확인한 값만 씁니다.

/** 거래처 중복 확인 (같은 업체 내 사업자번호·유형+거래처명) — bizRegNo ×2, companyId, partnerTypeCd, partnerId(제외, 신규는 ''), partnerNm, bizRegNo ×2. 같은 유형 안에서만 */
export const Query_W_Dawon_DLV_PRT_REG_010100_000001 = `
  SELECT PARTNER_NM AS partnerNm,
         USE_YN     AS useYn,
         IF(? IS NOT NULL AND REPLACE(BIZ_REG_NO, '-', '') = ?, 'BIZ', 'NAME') AS dupCd
    FROM TB_DLV_PARTNER
   WHERE COMPANY_ID = ?
     AND PARTNER_TYPE_CD = ?
     AND PARTNER_ID <> ?
     AND DEL_YN = 'N'
     AND (PARTNER_NM = ? OR (? IS NOT NULL AND REPLACE(BIZ_REG_NO, '-', '') = ?))
   ORDER BY dupCd
   LIMIT 1`;

/**
 * 거래처 상세 (별칭·소속 사용자 포함, 소속 수락 상태·MOBILE_ENC) — userId(내 방 참여 여부), companyId, partnerId
 * 소속 사용자마다 1행(없으면 1행), 거래처 정보와 별칭(JSON 배열)은 행마다 같음. 취소한 초대는 제외
 */
export const Query_W_Dawon_DLV_PRT_REG_010100_000002 = `
  SELECT P.PARTNER_ID      AS partnerId,
         P.PARTNER_TYPE_CD AS partnerTypeCd,
         P.PARTNER_NM      AS partnerNm,
         P.BIZ_REG_NO      AS bizRegNo,
         P.TEL_NO          AS telNo,
         P.ADDR            AS addr,
         P.ADDR_DTL        AS addrDtl,
         IF(P.LAT IS NOT NULL AND P.LNG IS NOT NULL, 'Y', 'N') AS geoYn,
         P.ZONE_ID         AS zoneId,
         Z.ZONE_NM         AS zoneNm,
         P.ROOM_ID         AS roomId,
         P.PARTNER_MEMO    AS partnerMemo,
         P.USE_YN          AS useYn,
         IF(EXISTS (SELECT 1 FROM TB_CHAT_ROOM_MBR R
                     WHERE R.ROOM_ID = P.ROOM_ID AND R.USER_ID = ? AND R.LEAVE_YN = 'N'), 'Y', 'N') AS myRoomYn,
         (SELECT JSON_ARRAYAGG(JSON_OBJECT('aliasId', A.ALIAS_ID, 'aliasNm', A.ALIAS_NM))
            FROM TB_DLV_PARTNER_ALIAS A
           WHERE A.PARTNER_ID = P.PARTNER_ID AND A.DEL_YN = 'N') AS aliasesJson,
         M.USER_ID         AS userId,
         U.USER_NM         AS userNm,
         U.MOBILE_ENC      AS mobileEnc,
         M.PARTNER_ROLE_CD AS partnerRoleCd,
         M.ACTIVE_YN       AS activeYn,
         M.JOIN_STS_CD     AS joinStsCd
    FROM TB_DLV_PARTNER P
    LEFT JOIN TB_DLV_ZONE Z
      ON Z.ZONE_ID = P.ZONE_ID
     AND Z.COMPANY_ID = P.COMPANY_ID
    LEFT JOIN (TB_DLV_PARTNER_MBR M JOIN TB_USER U ON U.USER_ID = M.USER_ID AND U.DEL_YN = 'N')
      ON M.PARTNER_ID = P.PARTNER_ID
     AND M.JOIN_STS_CD <> 'CANCELED'
   WHERE P.COMPANY_ID = ?
     AND P.PARTNER_ID = ?
     AND P.DEL_YN = 'N'
   ORDER BY CASE WHEN M.JOIN_STS_CD = 'ACCEPTED' AND M.ACTIVE_YN = 'Y' THEN 1
                 WHEN M.JOIN_STS_CD = 'REQUESTED' THEN 2
                 ELSE 3 END,
            FIELD(M.PARTNER_ROLE_CD, 'OWNER', 'STAFF'), U.USER_NM, M.USER_ID`;

/** 권역 목록 (중심 좌표·반경, 권역 자동 제안용) — companyId. 좌표 변환이 생기기 전에는 직접 고르는 목록으로만 씀 */
export const Query_W_Dawon_DLV_PRT_REG_010100_000003 = `
  SELECT ZONE_ID    AS zoneId,
         ZONE_NM    AS zoneNm,
         CENTER_LAT AS centerLat,
         CENTER_LNG AS centerLng,
         RADIUS_M   AS radiusM
    FROM TB_DLV_ZONE
   WHERE COMPANY_ID = ?
     AND USE_YN = 'Y'
   ORDER BY SORT_ORD, ZONE_ID`;

/** 거래처 등록 — partnerId, companyId, partnerTypeCd, partnerNm, bizRegNo, telNo, addr, addrDtl, zoneId, partnerMemo, regUserId, modUserId */
export const Query_W_Dawon_DLV_PRT_REG_010100_000004 = `
  INSERT INTO TB_DLV_PARTNER (PARTNER_ID, COMPANY_ID, PARTNER_TYPE_CD, PARTNER_NM, BIZ_REG_NO, TEL_NO, ADDR, ADDR_DTL, ZONE_ID, PARTNER_MEMO, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

/** 거래처 수정 — addr ×2(주소가 바뀌면 좌표를 지움), partnerTypeCd, partnerNm, bizRegNo, telNo, addr, addrDtl, zoneId, partnerMemo, useYn, modUserId, companyId, partnerId */
export const Query_W_Dawon_DLV_PRT_REG_010100_000005 = `
  UPDATE TB_DLV_PARTNER
     SET LAT             = IF(ADDR = ?, LAT, NULL),
         LNG             = IF(ADDR = ?, LNG, NULL),
         GEO_TRY_DT      = IF(LAT IS NULL, NULL, GEO_TRY_DT), -- 저장하면 좌표를 다시 찾습니다 (D-48)
         PARTNER_TYPE_CD = ?,
         PARTNER_NM      = ?,
         BIZ_REG_NO      = ?,
         TEL_NO          = ?,
         ADDR            = ?,
         ADDR_DTL        = ?,
         ZONE_ID         = ?,
         PARTNER_MEMO    = ?,
         USE_YN          = ?,
         MOD_USER_ID     = ?,
         MOD_DT          = CURRENT_TIMESTAMP
   WHERE COMPANY_ID = ?
     AND PARTNER_ID = ?
     AND DEL_YN = 'N'`;

/** 별칭 등록 — aliasId, companyId, partnerId, aliasNm, normAliasNm, regUserId, modUserId. 지운 같은 별칭은 되살림 */
export const Query_W_Dawon_DLV_PRT_REG_010100_000006 = `
  INSERT INTO TB_DLV_PARTNER_ALIAS (ALIAS_ID, COMPANY_ID, PARTNER_ID, ALIAS_NM, NORM_ALIAS_NM, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, ?, ?, ?, ?, ?)
  ON DUPLICATE KEY UPDATE
         DEL_YN      = 'N',
         ALIAS_NM    = VALUES(ALIAS_NM),
         MOD_USER_ID = VALUES(MOD_USER_ID),
         MOD_DT      = CURRENT_TIMESTAMP`;

/** 별칭 삭제 (논리 삭제) — modUserId, companyId, partnerId, aliasId */
export const Query_W_Dawon_DLV_PRT_REG_010100_000007 = `
  UPDATE TB_DLV_PARTNER_ALIAS
     SET DEL_YN      = 'Y',
         MOD_USER_ID = ?,
         MOD_DT      = CURRENT_TIMESTAMP
   WHERE COMPANY_ID = ?
     AND PARTNER_ID = ?
     AND ALIAS_ID = ?
     AND DEL_YN = 'N'`;

/** 회원 조회 (MOBILE_HASH 일치, ACTIVE) — mobileHash */
export const Query_W_Dawon_DLV_PRT_REG_010100_000008 = `
  SELECT USER_ID AS userId,
         USER_NM AS userNm
    FROM TB_USER
   WHERE MOBILE_HASH = ?
     AND USER_STS_CD = 'ACTIVE'
     AND DEL_YN = 'N'`;

/** 소속 요청 등록 (REQUESTED·ACTIVE_YN=N, 해제·거절 행은 재요청) — partnerId, userId, companyId, partnerRoleCd, regUserId, modUserId */
export const Query_W_Dawon_DLV_PRT_REG_010100_000009 = `
  INSERT INTO TB_DLV_PARTNER_MBR (PARTNER_ID, USER_ID, COMPANY_ID, PARTNER_ROLE_CD, ACTIVE_YN, JOIN_STS_CD, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, ?, ?, 'N', 'REQUESTED', ?, ?)
  ON DUPLICATE KEY UPDATE
         PARTNER_ROLE_CD = VALUES(PARTNER_ROLE_CD),
         ACTIVE_YN       = 'N',
         JOIN_STS_CD     = 'REQUESTED',
         ACCEPT_DT       = NULL,
         MOD_USER_ID     = VALUES(MOD_USER_ID),
         MOD_DT          = CURRENT_TIMESTAMP`;

/** 소속 사용자 해제·요청 취소 (ACTIVE_YN=N, 수락 대기는 CANCELED) — joinStsCd, modUserId, companyId, partnerId, userId */
export const Query_W_Dawon_DLV_PRT_REG_010100_000010 = `
  UPDATE TB_DLV_PARTNER_MBR
     SET ACTIVE_YN   = 'N',
         JOIN_STS_CD = ?,
         MOD_USER_ID = ?,
         MOD_DT      = CURRENT_TIMESTAMP
   WHERE COMPANY_ID = ?
     AND PARTNER_ID = ?
     AND USER_ID = ?`;

/** 거래처 방 등록 (ROOM_TYPE_CD='PARTNER') — roomId, roomNm, regUserId, modUserId */
export const Query_W_Dawon_DLV_PRT_REG_010100_000011 = `
  INSERT INTO TB_CHAT_ROOM (ROOM_ID, ROOM_TYPE_CD, ROOM_NM, REG_USER_ID, MOD_USER_ID)
  VALUES (?, 'PARTNER', ?, ?, ?)`;

/** 대화방 참여자 등록 — roomId, userId, roomRoleCd, regUserId, modUserId. 퇴장한 회원은 다시 참여 */
export const Query_W_Dawon_DLV_PRT_REG_010100_000012 = `
  INSERT INTO TB_CHAT_ROOM_MBR (ROOM_ID, USER_ID, ROOM_ROLE_CD, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, ?, ?, ?)
  ON DUPLICATE KEY UPDATE
         LEAVE_YN    = 'N',
         LEAVE_DT    = NULL,
         JOIN_DT     = NOW(),
         MOD_USER_ID = VALUES(MOD_USER_ID),
         MOD_DT      = CURRENT_TIMESTAMP`;

/** 개설·입장 시스템 메시지 등록 — msgId, roomId, sendUserId, msgCn, regUserId, modUserId (퇴장 안내 겸용) */
export const Query_W_Dawon_DLV_PRT_REG_010100_000013 = `
  INSERT INTO TB_CHAT_MSG (MSG_ID, ROOM_ID, SEND_USER_ID, MSG_TYPE_CD, MSG_CN, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, ?, 'SYSTEM', ?, ?, ?)`;

/** 거래처 대화방ID 갱신 — roomId, modUserId, companyId, partnerId. 방이 없을 때만 */
export const Query_W_Dawon_DLV_PRT_REG_010100_000014 = `
  UPDATE TB_DLV_PARTNER
     SET ROOM_ID     = ?,
         MOD_USER_ID = ?,
         MOD_DT      = CURRENT_TIMESTAMP
   WHERE COMPANY_ID = ?
     AND PARTNER_ID = ?
     AND ROOM_ID IS NULL`;

/** 대화방 최근 메시지 갱신 — msgId, modUserId, roomId */
export const Query_W_Dawon_DLV_PRT_REG_010100_000015 = `
  UPDATE TB_CHAT_ROOM
     SET LAST_MSG_ID = ?,
         LAST_MSG_DT = NOW(),
         MOD_USER_ID = ?
   WHERE ROOM_ID = ?`;

/** 업체 사장·관리자 목록 (대화방 참여자 구성, 활동·수락 구성원만) — companyId. 처리자가 아직 사장·관리자인지도 이 목록으로 확인 */
export const Query_W_Dawon_DLV_PRT_REG_010100_000016 = `
  SELECT M.USER_ID AS userId,
         U.USER_NM AS userNm
    FROM TB_DLV_COMPANY_MBR M
    JOIN TB_USER U
      ON U.USER_ID = M.USER_ID
     AND U.USER_STS_CD = 'ACTIVE'
     AND U.DEL_YN = 'N'
   WHERE M.COMPANY_ID = ?
     AND M.COMPANY_ROLE_CD IN ('OWNER', 'MANAGER')
     AND M.ACTIVE_YN = 'Y'
     AND M.JOIN_STS_CD = 'ACCEPTED'`;

/** 대상 회원 알림 등록 (소속 요청) — noticeId, rcvUserId, title, cn, linkPgmId, refId, regUserId, modUserId (해제 안내 겸용) */
export const Query_W_Dawon_DLV_PRT_REG_010100_000017 = `
  INSERT INTO TB_NOTICE_MSG (NOTICE_ID, RCV_USER_ID, NOTICE_TYPE_CD, NOTICE_TITLE, NOTICE_CN, LINK_PGM_ID, REF_ID, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, 'DLV', ?, ?, ?, ?, ?, ?)`;

/** 업체·거래처 잠금 조회 (FOR UPDATE) — partnerId(신규는 ''), companyId. 업체 행부터 잠가 같은 업체의 거래처 변경을 한 줄로 세움 */
export const Query_W_Dawon_DLV_PRT_REG_010100_000018 = `
  SELECT C.COMPANY_NM      AS companyNm,
         P.PARTNER_ID      AS partnerId,
         P.PARTNER_TYPE_CD AS partnerTypeCd,
         P.PARTNER_NM      AS partnerNm,
         P.BIZ_REG_NO      AS bizRegNo,
         P.TEL_NO          AS telNo,
         P.ADDR            AS addr,
         P.ADDR_DTL        AS addrDtl,
         P.ZONE_ID         AS zoneId,
         P.ROOM_ID         AS roomId,
         P.PARTNER_MEMO    AS partnerMemo,
         P.USE_YN          AS useYn
    FROM TB_DLV_COMPANY C
    LEFT JOIN TB_DLV_PARTNER P
      ON P.PARTNER_ID = ?
     AND P.COMPANY_ID = C.COMPANY_ID
     AND P.DEL_YN = 'N'
   WHERE C.COMPANY_ID = ?
     FOR UPDATE`;

/** 소속 사용자 잠금 조회 (역할·활동·수락 상태, FOR UPDATE) — companyId, partnerId, userId */
export const Query_W_Dawon_DLV_PRT_REG_010100_000019 = `
  SELECT M.USER_ID         AS userId,
         U.USER_NM         AS userNm,
         U.USER_STS_CD     AS userStsCd,
         M.PARTNER_ROLE_CD AS partnerRoleCd,
         M.ACTIVE_YN       AS activeYn,
         M.JOIN_STS_CD     AS joinStsCd
    FROM TB_DLV_PARTNER_MBR M
    JOIN TB_USER U
      ON U.USER_ID = M.USER_ID
   WHERE M.COMPANY_ID = ?
     AND M.PARTNER_ID = ?
     AND M.USER_ID = ?
     FOR UPDATE`;

/** 거래처 방 퇴장 (해제한 소속 사용자) — modUserId, roomId, userId */
export const Query_W_Dawon_DLV_PRT_REG_010100_000020 = `
  UPDATE TB_CHAT_ROOM_MBR
     SET LEAVE_YN    = 'Y',
         LEAVE_DT    = NOW(),
         MOD_USER_ID = ?,
         MOD_DT      = CURRENT_TIMESTAMP
   WHERE ROOM_ID = ?
     AND USER_ID = ?
     AND LEAVE_YN = 'N'`;

/** 진행 중 배송 건수 (요청~수거, 출발 또는 도착) — companyId, partnerId ×2 */
export const Query_W_Dawon_DLV_PRT_REG_010100_000021 = `
  SELECT COUNT(*) AS openReqCnt
    FROM TB_DLV_REQ
   WHERE COMPANY_ID = ?
     AND (FROM_PARTNER_ID = ? OR TO_PARTNER_ID = ?)
     AND DLV_STS_CD IN ('WAIT_SELLER', 'REQUESTED', 'ACCEPTED', 'ASSIGNED', 'PICKED_UP')
     AND DEL_YN = 'N'`;

/** 다른 거래처의 이름·별칭 (겹침 경고용, 사용 중) — companyId, partnerId(제외) */
export const Query_W_Dawon_DLV_PRT_REG_010100_000022 = `
  SELECT P.PARTNER_NM AS partnerNm,
         A.ALIAS_NM   AS aliasNm
    FROM TB_DLV_PARTNER P
    LEFT JOIN TB_DLV_PARTNER_ALIAS A
      ON A.PARTNER_ID = P.PARTNER_ID
     AND A.DEL_YN = 'N'
   WHERE P.COMPANY_ID = ?
     AND P.PARTNER_ID <> ?
     AND P.USE_YN = 'Y'
     AND P.DEL_YN = 'N'`;
