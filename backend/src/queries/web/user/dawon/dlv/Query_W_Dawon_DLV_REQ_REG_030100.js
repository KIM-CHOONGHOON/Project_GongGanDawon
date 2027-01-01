// Query_W_Dawon_DLV_REQ_REG_030100 — 배송·반품 요청 등록 (WEB 일반 사용자, 2026-12-26, D-39)
// 거래별 MD: docs/Web/Dawon/W_Dawon_DLV_REQ_REG_030100 (배송·반품 요청 등록).md §2
// 배송 Query 는 모두 확인된 COMPANY_ID 로 조건을 겁니다. _000012(현황 집계)는 현황 화면을 만들 때 쓰고, _000015(키워드 학습)는 폐지했습니다.

/** 내 거래처 — 수락·활동 소속 또는 직원 확인을 마친 사업자 회원의 같은 번호 거래처(판매점=도매점, 구매점=소매점)
 *  (USER_ID, COMPANY_ID|null, COMPANY_ID|null, USER_ID, COMPANY_ID|null, COMPANY_ID|null) */
export const Query_W_Dawon_DLV_REQ_REG_030100_000001 = `
  SELECT C.COMPANY_ID      AS companyId,
         C.COMPANY_NM      AS companyNm,
         C.COMPANY_STS_CD  AS companyStsCd,
         P.PARTNER_ID      AS partnerId,
         P.PARTNER_NM      AS partnerNm,
         P.PARTNER_TYPE_CD AS partnerTypeCd
    FROM TB_DLV_PARTNER_MBR M
    JOIN TB_DLV_PARTNER P
      ON P.PARTNER_ID = M.PARTNER_ID
     AND P.USE_YN = 'Y'
     AND P.DEL_YN = 'N'
    JOIN TB_DLV_COMPANY C
      ON C.COMPANY_ID = P.COMPANY_ID
     AND C.DEL_YN = 'N'
   WHERE M.USER_ID = ?
     AND M.JOIN_STS_CD = 'ACCEPTED'
     AND M.ACTIVE_YN = 'Y'
     AND (? IS NULL OR C.COMPANY_ID = ?)
   UNION
  SELECT C.COMPANY_ID, C.COMPANY_NM, C.COMPANY_STS_CD, P.PARTNER_ID, P.PARTNER_NM, P.PARTNER_TYPE_CD
    FROM TB_USER U
    JOIN TB_DLV_PARTNER P
      ON REPLACE(P.BIZ_REG_NO, '-', '') = U.BIZ_REG_NO
     AND P.PARTNER_TYPE_CD = CASE U.USER_BIZ_TYPE_CD WHEN 'SELLER' THEN 'WHOLESALE' WHEN 'BUYER' THEN 'RETAIL' END
     AND P.USE_YN = 'Y'
     AND P.DEL_YN = 'N'
    JOIN TB_DLV_COMPANY C
      ON C.COMPANY_ID = P.COMPANY_ID
     AND C.DEL_YN = 'N'
   WHERE U.USER_ID = ?
     AND U.DEL_YN = 'N'
     AND U.BIZ_VERIFY_STS_CD = 'VERIFIED'
     AND (? IS NULL OR C.COMPANY_ID = ?)
   ORDER BY companyNm, companyId, partnerNm`;

/** 업체 설정 (COMPANY_ID) */
export const Query_W_Dawon_DLV_REQ_REG_030100_000002 = `
  SELECT COMPANY_ID     AS companyId,
         COMPANY_NM     AS companyNm,
         COMPANY_STS_CD AS companyStsCd,
         CUTOFF_TM      AS cutoffTm,
         AUTO_ACCEPT_YN AS autoAcceptYn
    FROM TB_DLV_COMPANY
   WHERE COMPANY_ID = ?
     AND DEL_YN = 'N'`;

/** 거래처·별칭 사전 — 이름과 유형만 (주소·전화 제외) (COMPANY_ID) */
export const Query_W_Dawon_DLV_REQ_REG_030100_000003 = `
  SELECT P.PARTNER_ID      AS partnerId,
         P.PARTNER_NM      AS partnerNm,
         P.PARTNER_TYPE_CD AS partnerTypeCd,
         A.ALIAS_NM        AS aliasNm
    FROM TB_DLV_PARTNER P
    LEFT JOIN TB_DLV_PARTNER_ALIAS A
      ON A.PARTNER_ID = P.PARTNER_ID
     AND A.COMPANY_ID = P.COMPANY_ID
     AND A.DEL_YN = 'N'
   WHERE P.COMPANY_ID = ?
     AND P.DEL_YN = 'N'
     AND P.USE_YN = 'Y'
   ORDER BY P.PARTNER_NM, P.PARTNER_ID`;

/** 약속어 키워드 — 시스템 기본 + 업체 (COMPANY_ID) */
export const Query_W_Dawon_DLV_REQ_REG_030100_000004 = `
  SELECT KEYWORD_TYPE_CD AS keywordTypeCd,
         KEYWORD         AS keyword,
         MAP_VALUE       AS mapValue,
         IF(COMPANY_ID IS NULL, 'N', 'Y') AS companyYn
    FROM TB_DLV_KEYWORD
   WHERE (COMPANY_ID IS NULL OR COMPANY_ID = ?)
     AND USE_YN = 'Y'`;

/** 분석 이력 등록 — 요청 1건(한 줄)마다 1행 */
export const Query_W_Dawon_DLV_REQ_REG_030100_000005 = `
  INSERT INTO TB_DLV_PARSE_LOG (PARSE_LOG_ID, COMPANY_ID, SENDER_PARTNER_ID, RAW_TEXT, PARSE_METHOD_CD, PARSER_VER,
         RESULT_JSON, CONFIDENCE, ELAPSED_MS, PARSE_STS_CD, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, ?, ?, 'RULE', ?, ?, ?, ?, ?, ?, ?)`;

/** 분석 이력 확정·거절 (상태, FINAL_JSON|null, 수정자, PARSE_LOG_ID, COMPANY_ID) */
export const Query_W_Dawon_DLV_REQ_REG_030100_000006 = `
  UPDATE TB_DLV_PARSE_LOG
     SET PARSE_STS_CD = ?,
         FINAL_JSON = ?,
         MOD_USER_ID = ?
   WHERE PARSE_LOG_ID = ?
     AND COMPANY_ID = ?
     AND PARSE_STS_CD = 'PARSED'`;

/** 배송 요청 등록 — 당일·시간 없음(D-34) */
export const Query_W_Dawon_DLV_REQ_REG_030100_000007 = `
  INSERT INTO TB_DLV_REQ (DLV_REQ_ID, COMPANY_ID, SLIP_NO, DLV_TYPE_CD, DLV_MODE_CD, DLV_STS_CD,
         FROM_PARTNER_ID, TO_PARTNER_ID, GROUP_BASE_PARTNER_ID, DLV_DT, REQ_USER_ID, FROM_USER_ID, TO_USER_ID,
         PARSE_LOG_ID, ORG_DLV_REQ_ID, REQ_SIDE_CD, TOTAL_BAG_QTY, REQ_MEMO, ACCEPT_DT, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, ?, ?, 'IMMEDIATE', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, IF(? = 'Y', NOW(), NULL), ?, ?)`;

/** 요청 품목 등록 */
export const Query_W_Dawon_DLV_REQ_REG_030100_000008 = `
  INSERT INTO TB_DLV_REQ_ITEM (DLV_REQ_ID, ITEM_SEQ, BAG_SIZE_CD, BAG_QTY, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, ?, ?, ?, ?)`;

/** 상태 이력 등록 */
export const Query_W_Dawon_DLV_REQ_REG_030100_000009 = `
  INSERT INTO TB_DLV_STATUS_LOG (DLV_STS_LOG_ID, COMPANY_ID, DLV_REQ_ID, BEFORE_STS_CD, AFTER_STS_CD, STS_MEMO, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;

/** 거래처 방 배송 카드 메시지 */
export const Query_W_Dawon_DLV_REQ_REG_030100_000010 = `
  INSERT INTO TB_CHAT_MSG (MSG_ID, ROOM_ID, SEND_USER_ID, MSG_TYPE_CD, MSG_CN, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, ?, 'DLV', ?, ?, ?)`;

/** 대화방 최근 메시지 갱신 */
export const Query_W_Dawon_DLV_REQ_REG_030100_000011 = `
  UPDATE TB_CHAT_ROOM
     SET LAST_MSG_ID = ?,
         LAST_MSG_DT = NOW(),
         MOD_USER_ID = ?
   WHERE ROOM_ID = ?`;

/** 출발·도착 거래처 확인 + 열린 거래처 방 (COMPANY_ID, 출발, 도착) — 등록 중 사용 중지되지 않게 잠급니다 */
export const Query_W_Dawon_DLV_REQ_REG_030100_000013 = `
  SELECT P.PARTNER_ID      AS partnerId,
         P.PARTNER_NM      AS partnerNm,
         P.PARTNER_TYPE_CD AS partnerTypeCd,
         (SELECT R.ROOM_ID FROM TB_CHAT_ROOM R WHERE R.ROOM_ID = P.ROOM_ID AND R.DEL_YN = 'N') AS roomId
    FROM TB_DLV_PARTNER P
   WHERE P.COMPANY_ID = ?
     AND P.PARTNER_ID IN (?, ?)
     AND P.USE_YN = 'Y'
     AND P.DEL_YN = 'N'
     FOR UPDATE`;

/** 거래처 별칭 등록 — 관리자 학습, 지운 같은 별칭은 복원 */
export const Query_W_Dawon_DLV_REQ_REG_030100_000014 = `
  INSERT INTO TB_DLV_PARTNER_ALIAS (ALIAS_ID, COMPANY_ID, PARTNER_ID, ALIAS_NM, NORM_ALIAS_NM, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, ?, ?, ?, ?, ?)
  ON DUPLICATE KEY UPDATE
     DEL_YN = 'N',
     ALIAS_NM = VALUES(ALIAS_NM),
     MOD_USER_ID = VALUES(MOD_USER_ID)`;

/** 전표번호 채번 (COMPANY_ID, DLV_DT) */
export const Query_W_Dawon_DLV_REQ_REG_030100_000016 = `
  SELECT MAX(SLIP_NO) AS maxSlipNo
    FROM TB_DLV_REQ
   WHERE COMPANY_ID = ?
     AND DLV_DT = ?
     FOR UPDATE`;

/** 요청 단위 종류 등록 */
export const Query_W_Dawon_DLV_REQ_REG_030100_000017 = `
  INSERT INTO TB_DLV_REQ_PRODUCT (DLV_REQ_ID, PRODUCT_TYPE_CD, COMPANY_ID, SORT_ORD, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, ?, ?, ?, ?)`;

/** 전표번호로 요청 조회 — 취소 약속어 안내용 (COMPANY_ID, DLV_DT, SLIP_NO) */
export const Query_W_Dawon_DLV_REQ_REG_030100_000018 = `
  SELECT R.DLV_REQ_ID      AS dlvReqId,
         R.SLIP_NO         AS slipNo,
         R.DLV_DT          AS dlvDt,
         R.DLV_TYPE_CD     AS dlvTypeCd,
         R.DLV_STS_CD      AS dlvStsCd,
         R.FROM_PARTNER_ID AS fromPartnerId,
         F.PARTNER_NM      AS fromPartnerNm,
         R.TO_PARTNER_ID   AS toPartnerId,
         T.PARTNER_NM      AS toPartnerNm
    FROM TB_DLV_REQ R
    JOIN TB_DLV_PARTNER F ON F.PARTNER_ID = R.FROM_PARTNER_ID
    JOIN TB_DLV_PARTNER T ON T.PARTNER_ID = R.TO_PARTNER_ID
   WHERE R.COMPANY_ID = ?
     AND R.DLV_DT = ?
     AND R.SLIP_NO = ?
     AND R.DEL_YN = 'N'`;

/** 업체 설정 잠금 조회 — 같은 업체의 등록을 한 줄로 세웁니다 (COMPANY_ID) */
export const Query_W_Dawon_DLV_REQ_REG_030100_000019 = `
  SELECT COMPANY_ID     AS companyId,
         COMPANY_NM     AS companyNm,
         COMPANY_STS_CD AS companyStsCd,
         CUTOFF_TM      AS cutoffTm,
         AUTO_ACCEPT_YN AS autoAcceptYn
    FROM TB_DLV_COMPANY
   WHERE COMPANY_ID = ?
     AND DEL_YN = 'N'
     FOR UPDATE`;

/** 내가 활동 중인 사장·관리자인 업체 (USER_ID, COMPANY_ID|null, COMPANY_ID|null) */
export const Query_W_Dawon_DLV_REQ_REG_030100_000020 = `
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
     AND (? IS NULL OR C.COMPANY_ID = ?)
   ORDER BY C.COMPANY_NM, C.COMPANY_ID`;

/** 같은 날·같은 구간 요청 — 취소 제외 (COMPANY_ID, DLV_DT, 출발, 도착, 유형) */
export const Query_W_Dawon_DLV_REQ_REG_030100_000021 = `
  SELECT R.DLV_REQ_ID      AS dlvReqId,
         R.SLIP_NO         AS slipNo,
         R.DLV_DT          AS dlvDt,
         R.DLV_TYPE_CD     AS dlvTypeCd,
         R.DLV_STS_CD      AS dlvStsCd,
         R.REQ_SIDE_CD     AS reqSideCd,
         R.CONFIRM_SIDE_DT AS confirmSideDt,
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
     AND (R.DLV_TYPE_CD = 'RETURN') = (? = 'RETURN') -- 판매점의 배송과 구매점의 매입은 같은 물건일 수 있어 함께 봅니다 (D-45)
     AND R.DLV_STS_CD <> 'CANCELED'
     AND R.DEL_YN = 'N'
   ORDER BY R.SLIP_NO`;

/** 상대 쪽 같은 건 확인 (수정자, DLV_REQ_ID, COMPANY_ID) */
export const Query_W_Dawon_DLV_REQ_REG_030100_000022 = `
  UPDATE TB_DLV_REQ
     SET CONFIRM_SIDE_DT = NOW(),
         VERSION_NO = VERSION_NO + 1,
         MOD_USER_ID = ?
   WHERE DLV_REQ_ID = ?
     AND COMPANY_ID = ?
     AND CONFIRM_SIDE_DT IS NULL
     AND DLV_STS_CD <> 'CANCELED'`;

/** 내 분석 이력 잠금 조회 — 이 화면에서 만든 것만(대화방 카드 제외) (PARSE_LOG_ID, COMPANY_ID, USER_ID) */
export const Query_W_Dawon_DLV_REQ_REG_030100_000023 = `
  SELECT PARSE_LOG_ID AS parseLogId,
         PARSE_STS_CD AS parseStsCd,
         RESULT_JSON  AS resultJson
    FROM TB_DLV_PARSE_LOG
   WHERE PARSE_LOG_ID = ?
     AND COMPANY_ID = ?
     AND REG_USER_ID = ?
     AND ROOM_ID IS NULL
     FOR UPDATE`;

/** 내가 최근 등록한 요청 5건 (USER_ID, COMPANY_ID) */
export const Query_W_Dawon_DLV_REQ_REG_030100_000024 = `
  SELECT R.DLV_REQ_ID      AS dlvReqId,
         R.SLIP_NO         AS slipNo,
         R.DLV_DT          AS dlvDt,
         R.DLV_TYPE_CD     AS dlvTypeCd,
         R.DLV_STS_CD      AS dlvStsCd,
         R.FROM_PARTNER_ID AS fromPartnerId,
         F.PARTNER_NM      AS fromPartnerNm,
         R.TO_PARTNER_ID   AS toPartnerId,
         T.PARTNER_NM      AS toPartnerNm,
         R.REQ_MEMO        AS memo,
         R.REG_DT          AS regDt,
         (SELECT GROUP_CONCAT(CONCAT(I.BAG_SIZE_CD, ':', I.BAG_QTY) ORDER BY I.ITEM_SEQ SEPARATOR ',')
            FROM TB_DLV_REQ_ITEM I WHERE I.DLV_REQ_ID = R.DLV_REQ_ID) AS itemsTxt,
         (SELECT GROUP_CONCAT(X.PRODUCT_TYPE_CD ORDER BY X.SORT_ORD SEPARATOR ',')
            FROM TB_DLV_REQ_PRODUCT X WHERE X.DLV_REQ_ID = R.DLV_REQ_ID) AS productsTxt
    FROM TB_DLV_REQ R
    JOIN TB_DLV_PARTNER F ON F.PARTNER_ID = R.FROM_PARTNER_ID
    JOIN TB_DLV_PARTNER T ON T.PARTNER_ID = R.TO_PARTNER_ID
   WHERE R.REQ_USER_ID = ?
     AND R.COMPANY_ID = ?
     AND R.DEL_YN = 'N'
   ORDER BY R.REG_DT DESC, R.DLV_REQ_ID DESC
   LIMIT 5`;

/** 거래처 방 참여자별 안 읽은 수 — room:updated 발신용 (ROOM_ID) */
export const Query_W_Dawon_DLV_REQ_REG_030100_000025 = `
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
export const Query_W_Dawon_DLV_REQ_REG_030100_000026 = `
  SELECT COALESCE(NULLIF(M.ROOM_NICK_NM, ''), NULLIF(U.NICK_NM, ''), U.USER_NM) AS dispNm
    FROM TB_USER U
    LEFT JOIN TB_CHAT_ROOM_MBR M
      ON M.USER_ID = U.USER_ID
     AND M.ROOM_ID = ?
   WHERE U.USER_ID = ?`;

/** 반품할 원 배송 잠금 조회 (DLV_REQ_ID, COMPANY_ID) — D-43 */
export const Query_W_Dawon_DLV_REQ_REG_030100_000027 = `
  SELECT DLV_REQ_ID      AS dlvReqId,
         DLV_DT          AS dlvDt,
         DLV_TYPE_CD     AS dlvTypeCd,
         DLV_STS_CD      AS dlvStsCd,
         FROM_PARTNER_ID AS fromPartnerId,
         TO_PARTNER_ID   AS toPartnerId
    FROM TB_DLV_REQ
   WHERE DLV_REQ_ID = ?
     AND COMPANY_ID = ?
     AND DEL_YN = 'N'
     FOR UPDATE`;

/** 매입 요청 판매점 확인 — 요청 또는 자동 접수로 (상태, 상태, 수정자, DLV_REQ_ID, COMPANY_ID) — D-45 */
export const Query_W_Dawon_DLV_REQ_REG_030100_000028 = `
  UPDATE TB_DLV_REQ
     SET DLV_STS_CD = ?,
         ACCEPT_DT = IF(? = 'ACCEPTED', NOW(), ACCEPT_DT),
         VERSION_NO = VERSION_NO + 1,
         MOD_USER_ID = ?
   WHERE DLV_REQ_ID = ?
     AND COMPANY_ID = ?
     AND DLV_STS_CD = 'WAIT_SELLER'`;

/** 판매점에서 확인할 사람 — 수락·활동 직원과 확인된 사업자 회원 (PARTNER_ID, PARTNER_ID) */
export const Query_W_Dawon_DLV_REQ_REG_030100_000029 = `
  SELECT M.USER_ID AS userId
    FROM TB_DLV_PARTNER_MBR M
   WHERE M.PARTNER_ID = ?
     AND M.JOIN_STS_CD = 'ACCEPTED'
     AND M.ACTIVE_YN = 'Y'
   UNION
  SELECT U.USER_ID
    FROM TB_DLV_PARTNER P
    JOIN TB_USER U
      ON U.BIZ_REG_NO = REPLACE(P.BIZ_REG_NO, '-', '')
     AND U.USER_BIZ_TYPE_CD = 'SELLER'
     AND U.BIZ_VERIFY_STS_CD = 'VERIFIED'
     AND U.DEL_YN = 'N'
   WHERE P.PARTNER_ID = ?`;

/** 확인할 매입 알림 등록 */
export const Query_W_Dawon_DLV_REQ_REG_030100_000030 = `
  INSERT INTO TB_NOTICE_MSG (NOTICE_ID, RCV_USER_ID, NOTICE_TYPE_CD, NOTICE_TITLE, NOTICE_CN, LINK_PGM_ID, REF_ID, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, 'DLV', ?, ?, 'W_Dawon_DLV_REQ_DTL_030200', ?, ?, ?)`;

/** 판매점이 확인할 오늘 매입 요청 (COMPANY_ID, DLV_DT, 내 거래처 목록|null, 내 거래처 목록) */
export const Query_W_Dawon_DLV_REQ_REG_030100_000031 = `
  SELECT R.DLV_REQ_ID  AS dlvReqId,
         R.SLIP_NO     AS slipNo,
         R.DLV_DT      AS dlvDt,
         R.DLV_TYPE_CD AS dlvTypeCd,
         R.DLV_STS_CD  AS dlvStsCd,
         R.REG_DT      AS regDt,
         F.PARTNER_NM  AS fromPartnerNm,
         T.PARTNER_NM  AS toPartnerNm,
         COALESCE(NULLIF(U.NICK_NM, ''), U.USER_NM) AS reqUserDispNm,
         (SELECT GROUP_CONCAT(CONCAT(I.BAG_SIZE_CD, ':', I.BAG_QTY) ORDER BY I.ITEM_SEQ SEPARATOR ',')
            FROM TB_DLV_REQ_ITEM I WHERE I.DLV_REQ_ID = R.DLV_REQ_ID) AS itemsTxt
    FROM TB_DLV_REQ R
    JOIN TB_DLV_PARTNER F ON F.PARTNER_ID = R.FROM_PARTNER_ID
    JOIN TB_DLV_PARTNER T ON T.PARTNER_ID = R.TO_PARTNER_ID
    LEFT JOIN TB_USER U ON U.USER_ID = R.REQ_USER_ID
   WHERE R.COMPANY_ID = ?
     AND R.DLV_DT = ?
     AND R.DLV_STS_CD = 'WAIT_SELLER'
     AND (? IS NULL OR FIND_IN_SET(R.FROM_PARTNER_ID, ?))
     AND R.DEL_YN = 'N'
   ORDER BY R.SLIP_NO`;

/** 조회 — 그날 등록한 요청 (COMPANY_ID, 등록일, 등록일, 유형|null, 유형, 내 거래처 목록|null, 목록, 목록) */
export const Query_W_Dawon_DLV_REQ_REG_030100_000032 = `
  SELECT R.DLV_REQ_ID  AS dlvReqId,
         R.SLIP_NO     AS slipNo,
         R.DLV_DT      AS dlvDt,
         R.DLV_TYPE_CD AS dlvTypeCd,
         R.DLV_STS_CD  AS dlvStsCd,
         R.REG_DT      AS regDt,
         F.PARTNER_NM  AS fromPartnerNm,
         T.PARTNER_NM  AS toPartnerNm,
         COALESCE(NULLIF(U.NICK_NM, ''), U.USER_NM) AS reqUserDispNm,
         (SELECT GROUP_CONCAT(CONCAT(I.BAG_SIZE_CD, ':', I.BAG_QTY) ORDER BY I.ITEM_SEQ SEPARATOR ',')
            FROM TB_DLV_REQ_ITEM I WHERE I.DLV_REQ_ID = R.DLV_REQ_ID) AS itemsTxt
    FROM TB_DLV_REQ R
    JOIN TB_DLV_PARTNER F ON F.PARTNER_ID = R.FROM_PARTNER_ID
    JOIN TB_DLV_PARTNER T ON T.PARTNER_ID = R.TO_PARTNER_ID
    LEFT JOIN TB_USER U ON U.USER_ID = R.REQ_USER_ID
   WHERE R.COMPANY_ID = ?
     AND R.REG_DT >= ?
     AND R.REG_DT < ? + INTERVAL 1 DAY
     AND (? IS NULL OR R.DLV_TYPE_CD = ?)
     AND (? IS NULL OR FIND_IN_SET(R.FROM_PARTNER_ID, ?) OR FIND_IN_SET(R.TO_PARTNER_ID, ?))
     AND R.DEL_YN = 'N'
   ORDER BY R.SLIP_NO DESC
   LIMIT 200`;
