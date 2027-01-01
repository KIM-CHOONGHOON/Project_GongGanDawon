// Query_W_Dawon_CHT_ROM_DTL_020000 — 실시간 대화방 메인 (WEB 일반 사용자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_CHT_ROM_DTL_020000 (실시간 대화방 메인).md §2
// Query ID 1개 = SQL 1개, Placeholder 바인딩만 씁니다.
// 2026-12-25 1단계(대화) 구현: _000001~_000008 + 신규 _000032~_000036 (D-32 대화명·나가기·재연결 보충).
// _000009~_000031(알림 단계·초대·배송·할 일·파일)은 해당 기능 개발 때 구현합니다.
// 표시 이름 = 방 대화명 → 회원 대화명 → 실명 (D-32).

/** 참여자 여부 확인 — 방 운영(DEL_YN)·내 행(LEAVE_YN)을 함께 돌려줍니다. userId, roomId */
export const Query_W_Dawon_CHT_ROM_DTL_020000_000001 = `
  SELECT R.ROOM_ID         AS roomId,
         R.ROOM_TYPE_CD    AS roomTypeCd,
         R.ROOM_NM         AS roomNm,
         R.DEL_YN          AS delYn,
         R.LAST_MSG_ID     AS lastMsgId,
         M.USER_ID         AS mbrUserId,
         M.LEAVE_YN        AS leaveYn,
         M.ROOM_ROLE_CD    AS roomRoleCd,
         M.LAST_READ_MSG_ID AS lastReadMsgId
    FROM TB_CHAT_ROOM R
    LEFT JOIN TB_CHAT_ROOM_MBR M
      ON M.ROOM_ID = R.ROOM_ID
     AND M.USER_ID = ?
   WHERE R.ROOM_ID = ?`;

/** 대화방 참여자 목록 (퇴장 회원 포함, Service 가 나눔) — roomId */
export const Query_W_Dawon_CHT_ROM_DTL_020000_000002 = `
  SELECT M.USER_ID          AS userId,
         M.ROOM_ROLE_CD     AS roomRoleCd,
         M.ROOM_NICK_NM     AS roomNickNm,
         U.NICK_NM          AS nickNm,
         U.USER_NM          AS userNm,
         U.USER_TYPE_CD     AS userTypeCd,
         M.LAST_READ_MSG_ID AS lastReadMsgId,
         M.NOTI_LEVEL_CD    AS notiLevelCd,
         M.LEAVE_YN         AS leaveYn,
         M.JOIN_DT          AS joinDt
    FROM TB_CHAT_ROOM_MBR M
    JOIN TB_USER U
      ON U.USER_ID = M.USER_ID
   WHERE M.ROOM_ID = ?
   ORDER BY (M.ROOM_ROLE_CD = 'OWNER') DESC, M.JOIN_DT, M.USER_ID`;

/** 메시지 목록 — beforeMsgId(NULL 이면 최신) 보다 작은 31건(30건 + 더 있음 확인). roomId, beforeMsgId ×2 */
export const Query_W_Dawon_CHT_ROM_DTL_020000_000003 = `
  SELECT M.MSG_ID       AS msgId,
         M.SEND_USER_ID AS sendUserId,
         COALESCE(NULLIF(RM.ROOM_NICK_NM, ''), NULLIF(U.NICK_NM, ''), U.USER_NM) AS sendDispNm,
         M.MSG_TYPE_CD  AS msgTypeCd,
         M.MSG_CN       AS msgCn,
         M.TASK_ID      AS taskId,
         T.TASK_TYPE_CD AS taskTypeCd,
         T.TASK_TITLE   AS taskTitle,
         T.DUE_DT       AS dueDt,
         T.TASK_STS_CD  AS taskStsCd,
         M.REG_DT       AS regDt
    FROM TB_CHAT_MSG M
    JOIN TB_USER U
      ON U.USER_ID = M.SEND_USER_ID
    LEFT JOIN TB_CHAT_ROOM_MBR RM
      ON RM.ROOM_ID = M.ROOM_ID
     AND RM.USER_ID = M.SEND_USER_ID
    LEFT JOIN TB_TASK_ITEM T
      ON T.TASK_ID = M.TASK_ID
   WHERE M.ROOM_ID = ?
     AND M.DEL_YN = 'N'
     AND (? IS NULL OR M.MSG_ID < ?)
   ORDER BY M.MSG_ID DESC
   LIMIT 31`;

/** 메시지 등록 (TEXT·FILE·SYSTEM) — msgId, roomId, sendUserId, msgTypeCd, msgCn, regUserId, modUserId */
export const Query_W_Dawon_CHT_ROM_DTL_020000_000004 = `
  INSERT INTO TB_CHAT_MSG (MSG_ID, ROOM_ID, SEND_USER_ID, MSG_TYPE_CD, MSG_CN, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, ?, ?, ?, ?, ?)`;

/** 대화방 최근 메시지 갱신 — lastMsgId, modUserId, roomId */
export const Query_W_Dawon_CHT_ROM_DTL_020000_000005 = `
  UPDATE TB_CHAT_ROOM
     SET LAST_MSG_ID = ?,
         LAST_MSG_DT = NOW(),
         MOD_USER_ID = ?
   WHERE ROOM_ID = ?`;

/**
 * 읽음 위치 갱신 — 지금 값보다 크고 방의 최근 메시지를 넘지 않을 때만
 * lastReadMsgId, modUserId, roomId, userId, lastReadMsgId, lastReadMsgId, roomId
 */
export const Query_W_Dawon_CHT_ROM_DTL_020000_000006 = `
  UPDATE TB_CHAT_ROOM_MBR
     SET LAST_READ_MSG_ID = ?,
         MOD_USER_ID = ?
   WHERE ROOM_ID = ?
     AND USER_ID = ?
     AND LEAVE_YN = 'N'
     AND (LAST_READ_MSG_ID IS NULL OR LAST_READ_MSG_ID < ?)
     AND ? <= (SELECT R.LAST_MSG_ID FROM TB_CHAT_ROOM R WHERE R.ROOM_ID = ?)`;

/** 현황 요약 바 집계 — roomId */
export const Query_W_Dawon_CHT_ROM_DTL_020000_000007 = `
  SELECT COALESCE(SUM(TASK_STS_CD = 'DONE'), 0)       AS doneCnt,
         COALESCE(SUM(TASK_STS_CD = 'DELAYED'), 0)    AS delayedCnt,
         COALESCE(SUM(TASK_STS_CD = 'INCOMPLETE'), 0) AS incompleteCnt,
         COALESCE(SUM(TASK_STS_CD = 'PENDING'), 0)    AS pendingCnt
    FROM TB_TASK_ITEM
   WHERE ROOM_ID = ?
     AND DEL_YN = 'N'`;

/** 친구 여부 확인 (1:1 발신) — 내 행·상대 행 상태. userId, peerUserId, peerUserId, userId */
export const Query_W_Dawon_CHT_ROM_DTL_020000_000008 = `
  SELECT (SELECT F.FRIEND_STS_CD FROM TB_USER_FRIEND F
           WHERE F.USER_ID = ? AND F.FRIEND_USER_ID = ? AND F.DEL_YN = 'N') AS myStsCd,
         (SELECT B.FRIEND_STS_CD FROM TB_USER_FRIEND B
           WHERE B.USER_ID = ? AND B.FRIEND_USER_ID = ? AND B.DEL_YN = 'N') AS peerStsCd`;

/** 내 방 대화명 갱신 (D-32, NULL 이면 지움) — roomNickNm, modUserId, roomId, userId */
export const Query_W_Dawon_CHT_ROM_DTL_020000_000032 = `
  UPDATE TB_CHAT_ROOM_MBR
     SET ROOM_NICK_NM = ?,
         MOD_USER_ID = ?
   WHERE ROOM_ID = ?
     AND USER_ID = ?
     AND LEAVE_YN = 'N'`;

/** 내 기본 대화명 갱신 (D-32, 모든 방, NULL 이면 지움) — nickNm, modUserId, userId */
export const Query_W_Dawon_CHT_ROM_DTL_020000_000033 = `
  UPDATE TB_USER
     SET NICK_NM = ?,
         MOD_USER_ID = ?
   WHERE USER_ID = ?
     AND DEL_YN = 'N'`;

/** 이후 메시지 (재연결 보충, 최대 200건) — roomId, afterMsgId */
export const Query_W_Dawon_CHT_ROM_DTL_020000_000034 = `
  SELECT M.MSG_ID       AS msgId,
         M.SEND_USER_ID AS sendUserId,
         COALESCE(NULLIF(RM.ROOM_NICK_NM, ''), NULLIF(U.NICK_NM, ''), U.USER_NM) AS sendDispNm,
         M.MSG_TYPE_CD  AS msgTypeCd,
         M.MSG_CN       AS msgCn,
         M.TASK_ID      AS taskId,
         T.TASK_TYPE_CD AS taskTypeCd,
         T.TASK_TITLE   AS taskTitle,
         T.DUE_DT       AS dueDt,
         T.TASK_STS_CD  AS taskStsCd,
         M.REG_DT       AS regDt
    FROM TB_CHAT_MSG M
    JOIN TB_USER U
      ON U.USER_ID = M.SEND_USER_ID
    LEFT JOIN TB_CHAT_ROOM_MBR RM
      ON RM.ROOM_ID = M.ROOM_ID
     AND RM.USER_ID = M.SEND_USER_ID
    LEFT JOIN TB_TASK_ITEM T
      ON T.TASK_ID = M.TASK_ID
   WHERE M.ROOM_ID = ?
     AND M.DEL_YN = 'N'
     AND M.MSG_ID > ?
   ORDER BY M.MSG_ID ASC
   LIMIT 200`;

/** 참여자별 안 읽은 수 (room:updated 발신용) — roomId */
export const Query_W_Dawon_CHT_ROM_DTL_020000_000035 = `
  SELECT M.USER_ID AS userId,
         (SELECT COUNT(*) FROM TB_CHAT_MSG X
           WHERE X.ROOM_ID = M.ROOM_ID
             AND X.DEL_YN = 'N'
             AND X.SEND_USER_ID <> M.USER_ID
             AND X.MSG_ID > COALESCE(M.LAST_READ_MSG_ID, '')) AS unreadCnt
    FROM TB_CHAT_ROOM_MBR M
   WHERE M.ROOM_ID = ?
     AND M.LEAVE_YN = 'N'`;

/** 대화방 나가기 (D-32, 회원 그룹방·직원 상담방만) — modUserId, roomId, userId */
export const Query_W_Dawon_CHT_ROM_DTL_020000_000036 = `
  UPDATE TB_CHAT_ROOM_MBR
     SET LEAVE_YN = 'Y',
         LEAVE_DT = NOW(),
         MOD_USER_ID = ?
   WHERE ROOM_ID = ?
     AND USER_ID = ?
     AND LEAVE_YN = 'N'`;

// =====================================================================
// 2단계 배송 (2026-12-25, D-33·F-17) — 모든 배송 Query 에 COMPANY_ID 조건을 겁니다.
// 방의 배송업체 = 거래처 방은 그 거래처의 업체, 직원 상담방은 TB_CHAT_ROOM.DLV_COMPANY_ID.
// =====================================================================

/** 방의 배송업체·업체 설정 조회 (거래처 방·업체가 연결된 직원 상담방) — roomId */
export const Query_W_Dawon_CHT_ROM_DTL_020000_000012 = `
  SELECT C.COMPANY_ID     AS companyId,
         C.COMPANY_NM     AS companyNm,
         C.COMPANY_STS_CD AS companyStsCd,
         C.CUTOFF_TM      AS cutoffTm,
         C.AUTO_ACCEPT_YN AS autoAcceptYn,
         REPLACE(C.BIZ_REG_NO, '-', '') AS companyBizRegNo,
         P.PARTNER_ID     AS roomPartnerId,
         R.ROOM_TYPE_CD   AS roomTypeCd
    FROM TB_CHAT_ROOM R
    LEFT JOIN TB_DLV_PARTNER P
      ON P.ROOM_ID = R.ROOM_ID
     AND P.DEL_YN = 'N'
     AND R.ROOM_TYPE_CD = 'PARTNER'
    JOIN TB_DLV_COMPANY C
      ON C.COMPANY_ID = COALESCE(P.COMPANY_ID, R.DLV_COMPANY_ID)
     AND C.DEL_YN = 'N'
   WHERE R.ROOM_ID = ?
   LIMIT 1`;

/** 내 거래처 소속 (업체 기준, 수락·활동) — userId, companyId */
export const Query_W_Dawon_CHT_ROM_DTL_020000_000013 = `
  SELECT M.PARTNER_ID AS partnerId,
         P.PARTNER_NM AS partnerNm
    FROM TB_DLV_PARTNER_MBR M
    JOIN TB_DLV_PARTNER P
      ON P.PARTNER_ID = M.PARTNER_ID
     AND P.DEL_YN = 'N'
     AND P.USE_YN = 'Y'
   WHERE M.USER_ID = ?
     AND M.COMPANY_ID = ?
     AND M.JOIN_STS_CD = 'ACCEPTED'
     AND M.ACTIVE_YN = 'Y'`;

/** 업체 사장·관리자 목록 (활동·수락, 확인 카드 대상) — companyId */
export const Query_W_Dawon_CHT_ROM_DTL_020000_000014 = `
  SELECT USER_ID AS userId
    FROM TB_DLV_COMPANY_MBR
   WHERE COMPANY_ID = ?
     AND COMPANY_ROLE_CD IN ('OWNER', 'MANAGER')
     AND JOIN_STS_CD = 'ACCEPTED'
     AND ACTIVE_YN = 'Y'`;

/** 거래처·별칭 사전 (업체 단위, 사용 중 거래처, 별칭이 없으면 별칭 열 NULL) — companyId */
export const Query_W_Dawon_CHT_ROM_DTL_020000_000015 = `
  SELECT P.PARTNER_ID      AS partnerId,
         P.PARTNER_NM      AS partnerNm,
         P.PARTNER_TYPE_CD AS partnerTypeCd,
         A.ALIAS_ID        AS aliasId,
         A.ALIAS_NM        AS aliasNm
    FROM TB_DLV_PARTNER P
    LEFT JOIN TB_DLV_PARTNER_ALIAS A
      ON A.PARTNER_ID = P.PARTNER_ID
     AND A.COMPANY_ID = P.COMPANY_ID
     AND A.DEL_YN = 'N'
   WHERE P.COMPANY_ID = ?
     AND P.DEL_YN = 'N'
     AND P.USE_YN = 'Y'
   ORDER BY P.PARTNER_TYPE_CD DESC, P.PARTNER_NM, A.ALIAS_NM`;

/** 약속어 키워드 (시스템 기본 + 업체, 사용 중) — companyId */
export const Query_W_Dawon_CHT_ROM_DTL_020000_000016 = `
  SELECT KEYWORD_ID      AS keywordId,
         KEYWORD_TYPE_CD AS keywordTypeCd,
         KEYWORD         AS keyword,
         MAP_VALUE       AS mapValue,
         IF(COMPANY_ID IS NULL, 'N', 'Y') AS companyYn
    FROM TB_DLV_KEYWORD
   WHERE (COMPANY_ID IS NULL OR COMPANY_ID = ?)
     AND USE_YN = 'Y'
   ORDER BY KEYWORD_TYPE_CD, companyYn DESC, KEYWORD`;

/** 분석 이력 등록 — parseLogId, companyId, roomId, msgId, senderPartnerId, rawText, parserVer, resultJson, confidence, elapsedMs, regUserId, modUserId */
export const Query_W_Dawon_CHT_ROM_DTL_020000_000017 = `
  INSERT INTO TB_DLV_PARSE_LOG (PARSE_LOG_ID, COMPANY_ID, ROOM_ID, MSG_ID, SENDER_PARTNER_ID, RAW_TEXT,
         PARSE_METHOD_CD, PARSER_VER, RESULT_JSON, CONFIDENCE, ELAPSED_MS, PARSE_STS_CD, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, ?, ?, ?, ?, 'RULE', ?, ?, ?, ?, 'PARSED', ?, ?)`;

/** 분석 이력 잠금 조회 (같은 업체·방) — parseLogId, companyId, roomId */
export const Query_W_Dawon_CHT_ROM_DTL_020000_000018 = `
  SELECT PARSE_LOG_ID      AS parseLogId,
         PARSE_STS_CD      AS parseStsCd,
         SENDER_PARTNER_ID AS senderPartnerId,
         MSG_ID            AS msgId,
         RESULT_JSON       AS resultJson,
         REG_USER_ID       AS regUserId
    FROM TB_DLV_PARSE_LOG
   WHERE PARSE_LOG_ID = ?
     AND COMPANY_ID = ?
     AND ROOM_ID = ?
     FOR UPDATE`;

/** 분석 이력 확정·거절 갱신 — parseStsCd, finalJson, modUserId, parseLogId, companyId */
export const Query_W_Dawon_CHT_ROM_DTL_020000_000019 = `
  UPDATE TB_DLV_PARSE_LOG
     SET PARSE_STS_CD = ?,
         FINAL_JSON = ?,
         MOD_USER_ID = ?
   WHERE PARSE_LOG_ID = ?
     AND COMPANY_ID = ?
     AND PARSE_STS_CD = 'PARSED'`;

/** 전표번호 채번 (업체·배송일자 MAX FOR UPDATE) — companyId, dlvDt */
export const Query_W_Dawon_CHT_ROM_DTL_020000_000020 = `
  SELECT MAX(SLIP_NO) AS maxSlipNo
    FROM TB_DLV_REQ
   WHERE COMPANY_ID = ?
     AND DLV_DT = ?
     FOR UPDATE`;

/**
 * 배송 요청 등록 (전표번호·원 요청 포함)
 * dlvReqId, companyId, slipNo, dlvTypeCd, dlvModeCd, dlvStsCd, fromPartnerId, toPartnerId, groupBasePartnerId,
 * dlvDt, hopeDt, reqUserId, fromUserId, toUserId, roomId, srcMsgId, parseLogId, orgDlvReqId, reqSideCd, totalBagQty, reqMemo, acceptYn, regUserId, modUserId
 * (출발·도착 회원ID = 대화방 참여자 중 출발·도착 거래처의 사업자 회원, D-34 보완)
 */
export const Query_W_Dawon_CHT_ROM_DTL_020000_000021 = `
  INSERT INTO TB_DLV_REQ (DLV_REQ_ID, COMPANY_ID, SLIP_NO, DLV_TYPE_CD, DLV_MODE_CD, DLV_STS_CD,
         FROM_PARTNER_ID, TO_PARTNER_ID, GROUP_BASE_PARTNER_ID, DLV_DT, HOPE_DT, REQ_USER_ID, FROM_USER_ID, TO_USER_ID, ROOM_ID, SRC_MSG_ID,
         PARSE_LOG_ID, ORG_DLV_REQ_ID, REQ_SIDE_CD, TOTAL_BAG_QTY, REQ_MEMO, ACCEPT_DT, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, IF(? = 'Y', NOW(), NULL), ?, ?)`;

/** 요청 품목 등록 — dlvReqId, itemSeq, bagSizeCd, bagQty, regUserId, modUserId */
export const Query_W_Dawon_CHT_ROM_DTL_020000_000022 = `
  INSERT INTO TB_DLV_REQ_ITEM (DLV_REQ_ID, ITEM_SEQ, BAG_SIZE_CD, BAG_QTY, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, ?, ?, ?, ?)`;

/** 요청 단위 종류 등록 — dlvReqId, productTypeCd, companyId, sortOrd, regUserId, modUserId */
export const Query_W_Dawon_CHT_ROM_DTL_020000_000023 = `
  INSERT INTO TB_DLV_REQ_PRODUCT (DLV_REQ_ID, PRODUCT_TYPE_CD, COMPANY_ID, SORT_ORD, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, ?, ?, ?, ?)`;

/** 배송 상태 이력 등록 — dlvStsLogId, companyId, dlvReqId, beforeStsCd, afterStsCd, stsMemo, regUserId, modUserId */
export const Query_W_Dawon_CHT_ROM_DTL_020000_000024 = `
  INSERT INTO TB_DLV_STATUS_LOG (DLV_STS_LOG_ID, COMPANY_ID, DLV_REQ_ID, BEFORE_STS_CD, AFTER_STS_CD, STS_MEMO, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;

/** 배송 카드 메시지 등록 (MSG_TYPE=DLV) — msgId, roomId, sendUserId, msgCn, regUserId, modUserId */
export const Query_W_Dawon_CHT_ROM_DTL_020000_000025 = `
  INSERT INTO TB_CHAT_MSG (MSG_ID, ROOM_ID, SEND_USER_ID, MSG_TYPE_CD, MSG_CN, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, ?, 'DLV', ?, ?, ?)`;

/** 당일 현황 집계 (요청·취소·미배차 건수, 수거·배송 완료 건수) — companyId, dlvDt */
export const Query_W_Dawon_CHT_ROM_DTL_020000_000026 = `
  SELECT COUNT(*)                                                     AS reqCnt,
         COALESCE(SUM(DLV_STS_CD = 'CANCELED'), 0)                    AS cancelCnt,
         COALESCE(SUM(DLV_STS_CD IN ('REQUESTED', 'ACCEPTED')), 0)    AS unassignedCnt,
         COALESCE(SUM(DLV_STS_CD = 'PICKED_UP'), 0)                   AS pickedCnt,
         COALESCE(SUM(DLV_STS_CD = 'DELIVERED'), 0)                   AS deliveredCnt
    FROM TB_DLV_REQ
   WHERE COMPANY_ID = ?
     AND DLV_DT = ?
     AND DEL_YN = 'N'`;

/** 배송 탭 목록 (이 방에서 등록한 요청, 일자, 품목·종류 묶음) — companyId, roomId, dlvDt */
export const Query_W_Dawon_CHT_ROM_DTL_020000_000028 = `
  SELECT R.DLV_REQ_ID   AS dlvReqId,
         R.SLIP_NO      AS slipNo,
         R.DLV_DT       AS dlvDt,
         R.DLV_TYPE_CD  AS dlvTypeCd,
         R.DLV_MODE_CD  AS dlvModeCd,
         R.DLV_STS_CD   AS dlvStsCd,
         R.HOPE_DT      AS hopeDt,
         R.FROM_PARTNER_ID AS fromPartnerId,
         F.PARTNER_NM   AS fromPartnerNm,
         R.TO_PARTNER_ID AS toPartnerId,
         T.PARTNER_NM   AS toPartnerNm,
         R.GROUP_BASE_PARTNER_ID AS retailPartnerId,
         G.PARTNER_NM   AS retailPartnerNm,
         R.TOTAL_BAG_QTY AS totalBagQty,
         R.VERSION_NO   AS versionNo,
         R.REG_DT       AS regDt,
         (SELECT GROUP_CONCAT(CONCAT(I.BAG_SIZE_CD, ':', I.BAG_QTY) ORDER BY I.ITEM_SEQ SEPARATOR ',')
            FROM TB_DLV_REQ_ITEM I WHERE I.DLV_REQ_ID = R.DLV_REQ_ID) AS itemsTxt,
         (SELECT GROUP_CONCAT(X.PRODUCT_TYPE_CD ORDER BY X.SORT_ORD SEPARATOR ',')
            FROM TB_DLV_REQ_PRODUCT X WHERE X.DLV_REQ_ID = R.DLV_REQ_ID) AS productsTxt
    FROM TB_DLV_REQ R
    JOIN TB_DLV_PARTNER F ON F.PARTNER_ID = R.FROM_PARTNER_ID
    JOIN TB_DLV_PARTNER T ON T.PARTNER_ID = R.TO_PARTNER_ID
    JOIN TB_DLV_PARTNER G ON G.PARTNER_ID = R.GROUP_BASE_PARTNER_ID
   WHERE R.COMPANY_ID = ?
     AND R.ROOM_ID = ?
     AND R.DLV_DT = ?
     AND R.DEL_YN = 'N'
   ORDER BY R.SLIP_NO DESC
   LIMIT 200`;

/** 내가 사장·관리자인 운영 업체 목록 (방 업체 연결용) — userId */
export const Query_W_Dawon_CHT_ROM_DTL_020000_000037 = `
  SELECT C.COMPANY_ID     AS companyId,
         C.COMPANY_NM     AS companyNm,
         C.COMPANY_STS_CD AS companyStsCd
    FROM TB_DLV_COMPANY_MBR M
    JOIN TB_DLV_COMPANY C
      ON C.COMPANY_ID = M.COMPANY_ID
     AND C.DEL_YN = 'N'
   WHERE M.USER_ID = ?
     AND M.COMPANY_ROLE_CD IN ('OWNER', 'MANAGER')
     AND M.JOIN_STS_CD = 'ACCEPTED'
     AND M.ACTIVE_YN = 'Y'
   ORDER BY C.COMPANY_NM`;

/** 직원 상담방 업체 연결 갱신 (NULL 이면 해제) — companyId, modUserId, roomId */
export const Query_W_Dawon_CHT_ROM_DTL_020000_000038 = `
  UPDATE TB_CHAT_ROOM
     SET DLV_COMPANY_ID = ?,
         MOD_USER_ID = ?
   WHERE ROOM_ID = ?
     AND ROOM_TYPE_CD = 'STAFF'
     AND DEL_YN = 'N'`;

/** 업체 키워드 중복 확인 (같은 유형·입력어, 사용 중) — companyId, keywordTypeCd, keyword */
export const Query_W_Dawon_CHT_ROM_DTL_020000_000039 = `
  SELECT KEYWORD_ID AS keywordId
    FROM TB_DLV_KEYWORD
   WHERE COMPANY_ID = ?
     AND KEYWORD_TYPE_CD = ?
     AND KEYWORD = ?
     AND USE_YN = 'Y'`;

/** 업체 키워드 등록 — keywordId, companyId, keywordTypeCd, keyword, mapValue, regUserId, modUserId */
export const Query_W_Dawon_CHT_ROM_DTL_020000_000040 = `
  INSERT INTO TB_DLV_KEYWORD (KEYWORD_ID, COMPANY_ID, KEYWORD_TYPE_CD, KEYWORD, MAP_VALUE, USE_YN, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, ?, ?, ?, 'Y', ?, ?)`;

/** 업체 키워드 사용 중지 (시스템 기본은 대상 아님) — modUserId, keywordId, companyId */
export const Query_W_Dawon_CHT_ROM_DTL_020000_000041 = `
  UPDATE TB_DLV_KEYWORD
     SET USE_YN = 'N',
         MOD_USER_ID = ?
   WHERE KEYWORD_ID = ?
     AND COMPANY_ID = ?
     AND USE_YN = 'Y'`;

/** 거래처 별칭 등록 (같은 별칭이 지워져 있으면 복원) — aliasId, companyId, partnerId, aliasNm, normAliasNm, regUserId, modUserId */
export const Query_W_Dawon_CHT_ROM_DTL_020000_000042 = `
  INSERT INTO TB_DLV_PARTNER_ALIAS (ALIAS_ID, COMPANY_ID, PARTNER_ID, ALIAS_NM, NORM_ALIAS_NM, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, ?, ?, ?, ?, ?)
  ON DUPLICATE KEY UPDATE
     DEL_YN = 'N',
     ALIAS_NM = VALUES(ALIAS_NM),
     MOD_USER_ID = VALUES(MOD_USER_ID)`;

/** 거래처 별칭 삭제 (논리 삭제) — modUserId, aliasId, companyId */
export const Query_W_Dawon_CHT_ROM_DTL_020000_000043 = `
  UPDATE TB_DLV_PARTNER_ALIAS
     SET DEL_YN = 'Y',
         MOD_USER_ID = ?
   WHERE ALIAS_ID = ?
     AND COMPANY_ID = ?
     AND DEL_YN = 'N'`;

/**
 * 취소 대상 조회 (배송일자 기간 — Service 가 오늘~3개월 전 안으로 제한, 페이징)
 * companyId, fromDt, toDt, partnerIds(쉼표 문자열, NULL 이면 전체) ×3, partnerId ×3, slipNo ×2, dlvStsCd ×2, size, offset
 */
export const Query_W_Dawon_CHT_ROM_DTL_020000_000044 = `
  SELECT R.DLV_REQ_ID   AS dlvReqId,
         R.SLIP_NO      AS slipNo,
         R.DLV_DT       AS dlvDt,
         R.DLV_TYPE_CD  AS dlvTypeCd,
         R.DLV_MODE_CD  AS dlvModeCd,
         R.DLV_STS_CD   AS dlvStsCd,
         R.FROM_PARTNER_ID AS fromPartnerId,
         F.PARTNER_NM   AS fromPartnerNm,
         R.TO_PARTNER_ID AS toPartnerId,
         T.PARTNER_NM   AS toPartnerNm,
         R.TOTAL_BAG_QTY AS totalBagQty,
         R.VERSION_NO   AS versionNo,
         COALESCE(NULLIF(U.NICK_NM, ''), U.USER_NM) AS reqUserDispNm,
         (SELECT GROUP_CONCAT(CONCAT(I.BAG_SIZE_CD, ':', I.BAG_QTY) ORDER BY I.ITEM_SEQ SEPARATOR ',')
            FROM TB_DLV_REQ_ITEM I WHERE I.DLV_REQ_ID = R.DLV_REQ_ID) AS itemsTxt,
         (SELECT GROUP_CONCAT(X.PRODUCT_TYPE_CD ORDER BY X.SORT_ORD SEPARATOR ',')
            FROM TB_DLV_REQ_PRODUCT X WHERE X.DLV_REQ_ID = R.DLV_REQ_ID) AS productsTxt
    FROM TB_DLV_REQ R
    JOIN TB_DLV_PARTNER F ON F.PARTNER_ID = R.FROM_PARTNER_ID
    JOIN TB_DLV_PARTNER T ON T.PARTNER_ID = R.TO_PARTNER_ID
    LEFT JOIN TB_USER U ON U.USER_ID = R.REQ_USER_ID
   WHERE R.COMPANY_ID = ?
     AND R.DLV_DT BETWEEN ? AND ?
     AND R.DEL_YN = 'N'
     AND (? IS NULL OR FIND_IN_SET(R.FROM_PARTNER_ID, ?) > 0 OR FIND_IN_SET(R.TO_PARTNER_ID, ?) > 0)
     AND (? IS NULL OR R.FROM_PARTNER_ID = ? OR R.TO_PARTNER_ID = ?)
     AND (? IS NULL OR R.SLIP_NO = ?)
     AND (? IS NULL OR R.DLV_STS_CD = ?)
     AND (? = 'N' OR R.DLV_STS_CD <> 'CANCELED')
   ORDER BY R.DLV_DT DESC, R.SLIP_NO DESC
   LIMIT ? OFFSET ?`;

/** 취소 대상 건수 — companyId, fromDt, toDt, partnerIds ×3, partnerId ×3, slipNo ×2, dlvStsCd ×2 */
export const Query_W_Dawon_CHT_ROM_DTL_020000_000045 = `
  SELECT COUNT(*) AS totalCnt
    FROM TB_DLV_REQ R
   WHERE R.COMPANY_ID = ?
     AND R.DLV_DT BETWEEN ? AND ?
     AND R.DEL_YN = 'N'
     AND (? IS NULL OR FIND_IN_SET(R.FROM_PARTNER_ID, ?) > 0 OR FIND_IN_SET(R.TO_PARTNER_ID, ?) > 0)
     AND (? IS NULL OR R.FROM_PARTNER_ID = ? OR R.TO_PARTNER_ID = ?)
     AND (? IS NULL OR R.SLIP_NO = ?)
     AND (? IS NULL OR R.DLV_STS_CD = ?)
     AND (? = 'N' OR R.DLV_STS_CD <> 'CANCELED')`;

/** 요청 잠금 조회 (FOR UPDATE) — dlvReqId, companyId */
export const Query_W_Dawon_CHT_ROM_DTL_020000_000046 = `
  SELECT R.DLV_REQ_ID      AS dlvReqId,
         R.SLIP_NO         AS slipNo,
         R.DLV_DT          AS dlvDt,
         R.DLV_TYPE_CD     AS dlvTypeCd,
         R.DLV_STS_CD      AS dlvStsCd,
         R.FROM_PARTNER_ID AS fromPartnerId,
         R.TO_PARTNER_ID   AS toPartnerId,
         R.REQ_USER_ID     AS reqUserId,
         R.DRIVER_USER_ID  AS driverUserId,
         R.DLV_GROUP_ID    AS dlvGroupId,
         R.VERSION_NO      AS versionNo,
         R.REQ_SIDE_CD     AS reqSideCd,
         R.CONFIRM_SIDE_DT AS confirmSideDt,
         R.CANCEL_DT       AS cancelDt,
         R.CANCEL_REASON   AS cancelReason,
         R.MOD_USER_ID     AS modUserId,
         (SELECT GROUP_CONCAT(CONCAT(I.BAG_SIZE_CD, ':', I.BAG_QTY) ORDER BY I.ITEM_SEQ SEPARATOR ',')
            FROM TB_DLV_REQ_ITEM I WHERE I.DLV_REQ_ID = R.DLV_REQ_ID) AS itemsTxt
    FROM TB_DLV_REQ R
   WHERE R.DLV_REQ_ID = ?
     AND R.COMPANY_ID = ?
     AND R.DEL_YN = 'N'
     FOR UPDATE`;

/** 전표번호로 요청 조회 (같은 업체·배송일자) — companyId, dlvDt, slipNo */
export const Query_W_Dawon_CHT_ROM_DTL_020000_000047 = `
  SELECT R.DLV_REQ_ID   AS dlvReqId,
         R.SLIP_NO      AS slipNo,
         R.DLV_DT       AS dlvDt,
         R.DLV_TYPE_CD  AS dlvTypeCd,
         R.DLV_STS_CD   AS dlvStsCd,
         R.FROM_PARTNER_ID AS fromPartnerId,
         F.PARTNER_NM   AS fromPartnerNm,
         R.TO_PARTNER_ID AS toPartnerId,
         T.PARTNER_NM   AS toPartnerNm,
         R.VERSION_NO   AS versionNo,
         (SELECT GROUP_CONCAT(CONCAT(I.BAG_SIZE_CD, ':', I.BAG_QTY) ORDER BY I.ITEM_SEQ SEPARATOR ',')
            FROM TB_DLV_REQ_ITEM I WHERE I.DLV_REQ_ID = R.DLV_REQ_ID) AS itemsTxt
    FROM TB_DLV_REQ R
    JOIN TB_DLV_PARTNER F ON F.PARTNER_ID = R.FROM_PARTNER_ID
    JOIN TB_DLV_PARTNER T ON T.PARTNER_ID = R.TO_PARTNER_ID
   WHERE R.COMPANY_ID = ?
     AND R.DLV_DT = ?
     AND R.SLIP_NO = ?
     AND R.DEL_YN = 'N'`;

/** 요청 취소 (CANCELED, 버전 증가, 버전 일치할 때만) — cancelReason, modUserId, dlvReqId, companyId, versionNo */
export const Query_W_Dawon_CHT_ROM_DTL_020000_000048 = `
  UPDATE TB_DLV_REQ
     SET DLV_STS_CD = 'CANCELED',
         CANCEL_DT = NOW(),
         CANCEL_REASON = ?,
         VERSION_NO = VERSION_NO + 1,
         MOD_USER_ID = ?
   WHERE DLV_REQ_ID = ?
     AND COMPANY_ID = ?
     AND VERSION_NO = ?`;

/** 알림 등록 (배송 취소 안내) — noticeId, rcvUserId, noticeTitle, noticeCn, refId, regUserId, modUserId */
export const Query_W_Dawon_CHT_ROM_DTL_020000_000049 = `
  INSERT INTO TB_NOTICE_MSG (NOTICE_ID, RCV_USER_ID, NOTICE_TYPE_CD, NOTICE_TITLE, NOTICE_CN, LINK_PGM_ID, REF_ID, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, 'DLV', ?, ?, 'W_Dawon_CHT_ROM_DTL_020000', ?, ?, ?)`;

/** 확정 전 확인 카드 (최근 24시간, 이 방) — companyId, roomId */
export const Query_W_Dawon_CHT_ROM_DTL_020000_000050 = `
  SELECT PARSE_LOG_ID      AS parseLogId,
         MSG_ID            AS msgId,
         SENDER_PARTNER_ID AS senderPartnerId,
         RESULT_JSON       AS resultJson,
         REG_USER_ID       AS regUserId,
         REG_DT            AS regDt
    FROM TB_DLV_PARSE_LOG
   WHERE COMPANY_ID = ?
     AND ROOM_ID = ?
     AND PARSE_STS_CD = 'PARSED'
     AND REG_DT >= DATE_SUB(NOW(), INTERVAL 1 DAY)
   ORDER BY PARSE_LOG_ID
   LIMIT 50`;

// ---------------------------------------------------------------------
// 2026-12-25 D-34: 당일 배송·중복 요청·사업자 회원·취소 상세·방 이름 변경
// ---------------------------------------------------------------------

/** 내 사업자 정보 (회원상세구분·사업자등록번호·확인 상태) — userId */
export const Query_W_Dawon_CHT_ROM_DTL_020000_000051 = `
  SELECT USER_BIZ_TYPE_CD  AS userBizTypeCd,
         BIZ_REG_NO        AS bizRegNo,
         BIZ_VERIFY_STS_CD AS bizVerifyStsCd
    FROM TB_USER
   WHERE USER_ID = ?
     AND DEL_YN = 'N'`;

/** 사업자등록번호가 같은 거래처 (업체 단위, 사용 중, 판매점 = 도매점 / 구매점 = 소매점) — companyId, bizRegNo, partnerTypeCd */
export const Query_W_Dawon_CHT_ROM_DTL_020000_000052 = `
  SELECT P.PARTNER_ID      AS partnerId,
         P.PARTNER_NM      AS partnerNm,
         P.PARTNER_TYPE_CD AS partnerTypeCd
    FROM TB_DLV_PARTNER P
   WHERE P.COMPANY_ID = ?
     AND REPLACE(P.BIZ_REG_NO, '-', '') = ?
     AND P.PARTNER_TYPE_CD = ?
     AND P.USE_YN = 'Y'
     AND P.DEL_YN = 'N'
   ORDER BY P.PARTNER_NM`;

/** 요청 상세 (취소 전 확인, 업체 조건) — companyId, dlvReqId */
export const Query_W_Dawon_CHT_ROM_DTL_020000_000053 = `
  SELECT R.DLV_REQ_ID      AS dlvReqId,
         R.SLIP_NO         AS slipNo,
         R.DLV_DT          AS dlvDt,
         R.DLV_TYPE_CD     AS dlvTypeCd,
         R.DLV_STS_CD      AS dlvStsCd,
         R.FROM_PARTNER_ID AS fromPartnerId,
         F.PARTNER_NM      AS fromPartnerNm,
         R.TO_PARTNER_ID   AS toPartnerId,
         T.PARTNER_NM      AS toPartnerNm,
         R.TOTAL_BAG_QTY   AS totalBagQty,
         R.REQ_MEMO        AS reqMemo,
         R.REQ_SIDE_CD     AS reqSideCd,
         R.CONFIRM_SIDE_DT AS confirmSideDt,
         R.ORG_DLV_REQ_ID  AS orgDlvReqId,
         R.ACCEPT_DT       AS acceptDt,
         R.ASSIGN_DT       AS assignDt,
         R.PICKUP_DT       AS pickupDt,
         R.DELIVERED_DT    AS deliveredDt,
         R.CANCEL_DT       AS cancelDt,
         R.CANCEL_REASON   AS cancelReason,
         R.VERSION_NO      AS versionNo,
         R.REG_DT          AS regDt,
         COALESCE(NULLIF(U.NICK_NM, ''), U.USER_NM) AS reqUserDispNm,
         COALESCE(NULLIF(D.NICK_NM, ''), D.USER_NM) AS driverDispNm,
         (SELECT GROUP_CONCAT(CONCAT(I.BAG_SIZE_CD, ':', I.BAG_QTY) ORDER BY I.ITEM_SEQ SEPARATOR ',')
            FROM TB_DLV_REQ_ITEM I WHERE I.DLV_REQ_ID = R.DLV_REQ_ID) AS itemsTxt,
         (SELECT GROUP_CONCAT(X.PRODUCT_TYPE_CD ORDER BY X.SORT_ORD SEPARATOR ',')
            FROM TB_DLV_REQ_PRODUCT X WHERE X.DLV_REQ_ID = R.DLV_REQ_ID) AS productsTxt
    FROM TB_DLV_REQ R
    JOIN TB_DLV_PARTNER F ON F.PARTNER_ID = R.FROM_PARTNER_ID
    JOIN TB_DLV_PARTNER T ON T.PARTNER_ID = R.TO_PARTNER_ID
    LEFT JOIN TB_USER U ON U.USER_ID = R.REQ_USER_ID
    LEFT JOIN TB_USER D ON D.USER_ID = R.DRIVER_USER_ID
   WHERE R.COMPANY_ID = ?
     AND R.DLV_REQ_ID = ?
     AND R.DEL_YN = 'N'`;

/** 요청 상태 이력 (상세) — companyId, dlvReqId */
export const Query_W_Dawon_CHT_ROM_DTL_020000_000054 = `
  SELECT L.BEFORE_STS_CD AS beforeStsCd,
         L.AFTER_STS_CD  AS afterStsCd,
         L.STS_MEMO      AS stsMemo,
         L.REG_DT        AS regDt,
         COALESCE(NULLIF(U.NICK_NM, ''), U.USER_NM) AS regUserDispNm
    FROM TB_DLV_STATUS_LOG L
    LEFT JOIN TB_USER U ON U.USER_ID = L.REG_USER_ID
   WHERE L.COMPANY_ID = ?
     AND L.DLV_REQ_ID = ?
   ORDER BY L.DLV_STS_LOG_ID`;

/** 같은 날·같은 구간 요청 (중복 의심, 취소 제외, 잠금 조회 — 등록 트랜잭션에서 최신 값) — companyId, dlvDt, fromPartnerId, toPartnerId, dlvTypeCd */
export const Query_W_Dawon_CHT_ROM_DTL_020000_000055 = `
  SELECT R.DLV_REQ_ID      AS dlvReqId,
         R.SLIP_NO         AS slipNo,
         R.DLV_DT          AS dlvDt,
         R.DLV_TYPE_CD     AS dlvTypeCd,
         R.DLV_STS_CD      AS dlvStsCd,
         R.REQ_SIDE_CD     AS reqSideCd,
         R.CONFIRM_SIDE_DT AS confirmSideDt,
         R.VERSION_NO      AS versionNo,
         R.REG_DT          AS regDt,
         COALESCE(NULLIF(U.NICK_NM, ''), U.USER_NM) AS reqUserDispNm,
         (SELECT GROUP_CONCAT(CONCAT(I.BAG_SIZE_CD, ':', I.BAG_QTY) ORDER BY I.ITEM_SEQ SEPARATOR ',')
            FROM TB_DLV_REQ_ITEM I WHERE I.DLV_REQ_ID = R.DLV_REQ_ID) AS itemsTxt
    FROM TB_DLV_REQ R
    LEFT JOIN TB_USER U ON U.USER_ID = R.REQ_USER_ID
   WHERE R.COMPANY_ID = ?
     AND R.DLV_DT = ?
     AND R.FROM_PARTNER_ID = ?
     AND R.TO_PARTNER_ID = ?
     AND (R.DLV_TYPE_CD = 'RETURN') = (? = 'RETURN') -- 배송과 매입은 같은 물건일 수 있어 함께 봅니다 (D-45)
     AND R.DLV_STS_CD <> 'CANCELED'
     AND R.DEL_YN = 'N'
   ORDER BY R.SLIP_NO
     FOR UPDATE`;

/** 상대 쪽 같은 건 확인 (버전 증가, 아직 확인 전일 때만) — modUserId, dlvReqId, companyId */
export const Query_W_Dawon_CHT_ROM_DTL_020000_000056 = `
  UPDATE TB_DLV_REQ
     SET CONFIRM_SIDE_DT = NOW(),
         VERSION_NO = VERSION_NO + 1,
         MOD_USER_ID = ?
   WHERE DLV_REQ_ID = ?
     AND COMPANY_ID = ?
     AND CONFIRM_SIDE_DT IS NULL
     AND DLV_STS_CD <> 'CANCELED'`;

/** 방 이름 변경 — roomNm, modUserId, roomId */
export const Query_W_Dawon_CHT_ROM_DTL_020000_000057 = `
  UPDATE TB_CHAT_ROOM
     SET ROOM_NM = ?,
         MOD_USER_ID = ?
   WHERE ROOM_ID = ?
     AND DEL_YN = 'N'`;

/**
 * 대화방 참여자 사업자 정보 (D-34 보완) — 나가지 않은 참여자 전원. 배송 등록은 모두 사업자등록증·사업자 정보·직원 확인이 있어야 하고,
 * 약속어의 출발·도착은 참여자의 표시 이름(방 대화명 → 대화명 → 실명)으로 찾습니다. 파일 경로는 돌려주지 않고 있음 여부만. roomId
 */
export const Query_W_Dawon_CHT_ROM_DTL_020000_000058 = `
  SELECT M.USER_ID           AS userId,
         M.ROOM_ROLE_CD      AS roomRoleCd,
         M.ROOM_NICK_NM      AS roomNickNm,
         U.NICK_NM           AS nickNm,
         U.USER_NM           AS userNm,
         U.USER_BIZ_TYPE_CD  AS userBizTypeCd,
         U.BIZ_REG_NO        AS bizRegNo,
         U.BIZ_VERIFY_STS_CD AS bizVerifyStsCd,
         IF(U.BIZ_FILE_SAVE_PATH IS NOT NULL AND U.BIZ_FILE_EXT IS NOT NULL, 'Y', 'N') AS bizFileYn,
         IF(U.BIZ_REG_NO IS NOT NULL AND NULLIF(U.CEO_NM, '') IS NOT NULL AND NULLIF(U.BIZ_ADDR, '') IS NOT NULL
            AND NULLIF(U.BIZ_COND_NM, '') IS NOT NULL AND NULLIF(U.BIZ_ITEM_NM, '') IS NOT NULL, 'Y', 'N') AS bizInfoYn
    FROM TB_CHAT_ROOM_MBR M
    JOIN TB_USER U
      ON U.USER_ID = M.USER_ID
   WHERE M.ROOM_ID = ?
     AND M.LEAVE_YN = 'N'
   ORDER BY (M.ROOM_ROLE_CD = 'OWNER') DESC, M.JOIN_DT, M.USER_ID`;

/** 매입 요청 판매점 확인 — 요청 또는 자동 접수로 (상태, 상태, 수정자, DLV_REQ_ID, COMPANY_ID) — D-45 */
export const Query_W_Dawon_CHT_ROM_DTL_020000_000059 = `
  UPDATE TB_DLV_REQ
     SET DLV_STS_CD = ?,
         ACCEPT_DT = IF(? = 'ACCEPTED', NOW(), ACCEPT_DT),
         VERSION_NO = VERSION_NO + 1,
         MOD_USER_ID = ?
   WHERE DLV_REQ_ID = ?
     AND COMPANY_ID = ?
     AND DLV_STS_CD = 'WAIT_SELLER'`;

/** 조회 — 그날 등록한 요청 (COMPANY_ID, 등록일, 등록일, 유형|null, 유형, 내 거래처 목록|null, 목록, 목록) — D-45 */
export const Query_W_Dawon_CHT_ROM_DTL_020000_000060 = `
  SELECT R.DLV_REQ_ID  AS dlvReqId,
         R.SLIP_NO     AS slipNo,
         R.DLV_DT      AS dlvDt,
         R.DLV_TYPE_CD AS dlvTypeCd,
         R.DLV_STS_CD  AS dlvStsCd,
         R.REG_DT      AS regDt,
         F.PARTNER_NM  AS fromPartnerNm,
         T.PARTNER_NM  AS toPartnerNm,
         (SELECT GROUP_CONCAT(CONCAT(I.BAG_SIZE_CD, ':', I.BAG_QTY) ORDER BY I.ITEM_SEQ SEPARATOR ',')
            FROM TB_DLV_REQ_ITEM I WHERE I.DLV_REQ_ID = R.DLV_REQ_ID) AS itemsTxt
    FROM TB_DLV_REQ R
    JOIN TB_DLV_PARTNER F ON F.PARTNER_ID = R.FROM_PARTNER_ID
    JOIN TB_DLV_PARTNER T ON T.PARTNER_ID = R.TO_PARTNER_ID
   WHERE R.COMPANY_ID = ?
     AND R.REG_DT >= ?
     AND R.REG_DT < ? + INTERVAL 1 DAY
     AND (? IS NULL OR R.DLV_TYPE_CD = ?)
     AND (? IS NULL OR FIND_IN_SET(R.FROM_PARTNER_ID, ?) OR FIND_IN_SET(R.TO_PARTNER_ID, ?))
     AND R.DEL_YN = 'N'
   ORDER BY R.SLIP_NO DESC
   LIMIT 100`;

/** 매입 확인 요청 알림 — 판매점 참여자에게, 요청 상세로 이동 (D-45) */
export const Query_W_Dawon_CHT_ROM_DTL_020000_000061 = `
  INSERT INTO TB_NOTICE_MSG (NOTICE_ID, RCV_USER_ID, NOTICE_TYPE_CD, NOTICE_TITLE, NOTICE_CN, LINK_PGM_ID, REF_ID, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, 'DLV', ?, ?, 'W_Dawon_DLV_REQ_DTL_030200', ?, ?, ?)`;
