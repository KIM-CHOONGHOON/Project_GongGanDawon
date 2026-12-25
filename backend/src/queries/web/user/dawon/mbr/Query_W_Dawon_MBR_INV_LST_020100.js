// Query_W_Dawon_MBR_INV_LST_020100 — 받은 초대·소속 수락 (WEB 일반 사용자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_MBR_INV_LST_020100 (받은 초대·소속 수락).md §2
// Query ID 1개 = SQL 1개, Placeholder 바인딩만 씁니다. 모든 조회·갱신은 본인(USER_ID = 토큰의 회원번호) 행만 다룹니다.
// 요청한 사람: 수락 대기 중이면 마지막으로 요청을 보낸 사람(MOD_USER_ID, 재요청 시 갱신), 처리 후에는 처음 등록한 사람(REG_USER_ID).

/** 받은 그룹 가입 요청 목록 — userId, tabCd('PENDING'|'DONE') ×2 */
export const Query_W_Dawon_MBR_INV_LST_020100_000001 = `
  SELECT 'GROUP'         AS refTypeCd,
         G.GRP_ID        AS refId,
         G.GRP_NM        AS refNm,
         NULL            AS companyNm,
         G.GRP_ROLE_CD   AS roleCd,
         G.JOIN_STS_CD   AS joinStsCd,
         RU.USER_NM      AS reqUserNm,
         G.MOD_DT        AS reqDt,
         G.ACCEPT_DT     AS acceptDt,
         NULL            AS companyStsCd
    FROM TB_MEMBER_GROUP G
    LEFT JOIN TB_USER RU
      ON RU.USER_ID = CASE WHEN G.JOIN_STS_CD = 'REQUESTED' THEN G.MOD_USER_ID ELSE G.REG_USER_ID END
   WHERE G.USER_ID = ?
     AND G.DEL_YN = 'N'
     AND ((? = 'PENDING' AND G.JOIN_STS_CD = 'REQUESTED')
       OR (? = 'DONE' AND G.JOIN_STS_CD IN ('ACCEPTED', 'REJECTED') AND G.MOD_DT >= DATE_SUB(NOW(), INTERVAL 30 DAY)))
   ORDER BY G.MOD_DT DESC
   LIMIT 100`;

/** 받은 업체 구성원 요청 목록 — userId, tabCd ×2 */
export const Query_W_Dawon_MBR_INV_LST_020100_000002 = `
  SELECT 'COMPANY'          AS refTypeCd,
         M.COMPANY_ID       AS refId,
         C.COMPANY_NM       AS refNm,
         NULL               AS companyNm,
         M.COMPANY_ROLE_CD  AS roleCd,
         M.JOIN_STS_CD      AS joinStsCd,
         RU.USER_NM         AS reqUserNm,
         M.MOD_DT           AS reqDt,
         M.ACCEPT_DT        AS acceptDt,
         C.COMPANY_STS_CD   AS companyStsCd
    FROM TB_DLV_COMPANY_MBR M
    JOIN TB_DLV_COMPANY C ON C.COMPANY_ID = M.COMPANY_ID AND C.DEL_YN = 'N'
    LEFT JOIN TB_USER RU
      ON RU.USER_ID = CASE WHEN M.JOIN_STS_CD = 'REQUESTED' THEN M.MOD_USER_ID ELSE M.REG_USER_ID END
   WHERE M.USER_ID = ?
     AND ((? = 'PENDING' AND M.JOIN_STS_CD = 'REQUESTED')
       OR (? = 'DONE' AND M.JOIN_STS_CD IN ('ACCEPTED', 'REJECTED') AND M.MOD_DT >= DATE_SUB(NOW(), INTERVAL 30 DAY)))
   ORDER BY M.MOD_DT DESC
   LIMIT 100`;

/** 받은 거래처 소속 요청 목록 — userId, tabCd ×2 */
export const Query_W_Dawon_MBR_INV_LST_020100_000003 = `
  SELECT 'PARTNER'          AS refTypeCd,
         M.PARTNER_ID       AS refId,
         P.PARTNER_NM       AS refNm,
         C.COMPANY_NM       AS companyNm,
         M.PARTNER_ROLE_CD  AS roleCd,
         M.JOIN_STS_CD      AS joinStsCd,
         RU.USER_NM         AS reqUserNm,
         M.MOD_DT           AS reqDt,
         M.ACCEPT_DT        AS acceptDt,
         C.COMPANY_STS_CD   AS companyStsCd
    FROM TB_DLV_PARTNER_MBR M
    JOIN TB_DLV_PARTNER P ON P.PARTNER_ID = M.PARTNER_ID AND P.DEL_YN = 'N'
    JOIN TB_DLV_COMPANY C ON C.COMPANY_ID = M.COMPANY_ID AND C.DEL_YN = 'N'
    LEFT JOIN TB_USER RU
      ON RU.USER_ID = CASE WHEN M.JOIN_STS_CD = 'REQUESTED' THEN M.MOD_USER_ID ELSE M.REG_USER_ID END
   WHERE M.USER_ID = ?
     AND ((? = 'PENDING' AND M.JOIN_STS_CD = 'REQUESTED')
       OR (? = 'DONE' AND M.JOIN_STS_CD IN ('ACCEPTED', 'REJECTED') AND M.MOD_DT >= DATE_SUB(NOW(), INTERVAL 30 DAY)))
   ORDER BY M.MOD_DT DESC
   LIMIT 100`;

/** 수락 대기 건수 (그룹·업체·거래처 합계) — userId ×3 */
export const Query_W_Dawon_MBR_INV_LST_020100_000004 = `
  SELECT (SELECT COUNT(*) FROM TB_MEMBER_GROUP G
           WHERE G.USER_ID = ? AND G.DEL_YN = 'N' AND G.JOIN_STS_CD = 'REQUESTED')
       + (SELECT COUNT(*) FROM TB_DLV_COMPANY_MBR M
            JOIN TB_DLV_COMPANY C ON C.COMPANY_ID = M.COMPANY_ID AND C.DEL_YN = 'N'
           WHERE M.USER_ID = ? AND M.JOIN_STS_CD = 'REQUESTED')
       + (SELECT COUNT(*) FROM TB_DLV_PARTNER_MBR M
            JOIN TB_DLV_PARTNER P ON P.PARTNER_ID = M.PARTNER_ID AND P.DEL_YN = 'N'
           WHERE M.USER_ID = ? AND M.JOIN_STS_CD = 'REQUESTED') AS pendingCnt`;

/** 그룹 요청 잠금 조회 (본인 행, FOR UPDATE) — grpId, userId */
export const Query_W_Dawon_MBR_INV_LST_020100_000005 = `
  SELECT G.GRP_ID      AS refId,
         G.GRP_NM      AS refNm,
         G.GRP_ROLE_CD AS roleCd,
         G.JOIN_STS_CD AS joinStsCd,
         G.MOD_USER_ID AS reqUserId,
         U.USER_NM     AS myNm
    FROM TB_MEMBER_GROUP G
    JOIN TB_USER U ON U.USER_ID = G.USER_ID
   WHERE G.GRP_ID = ?
     AND G.USER_ID = ?
     AND G.DEL_YN = 'N'
     FOR UPDATE`; // 본인 이름(myNm)은 입장 메시지·요청자 알림용

/** 그룹 가입 수락·거절 (ACCEPTED·REJECTED, 수락일시) — joinStsCd, joinStsCd(수락일시 판단), userId(수정자), grpId, userId */
export const Query_W_Dawon_MBR_INV_LST_020100_000006 = `
  UPDATE TB_MEMBER_GROUP
     SET JOIN_STS_CD = ?,
         ACCEPT_DT = CASE WHEN ? = 'ACCEPTED' THEN NOW() ELSE NULL END,
         MOD_USER_ID = ?,
         MOD_DT = CURRENT_TIMESTAMP
   WHERE GRP_ID = ?
     AND USER_ID = ?
     AND JOIN_STS_CD = 'REQUESTED'`;

/** 업체 요청 잠금 조회 (본인 행, 업체 상태·공지방ID, FOR UPDATE) — companyId, userId */
export const Query_W_Dawon_MBR_INV_LST_020100_000007 = `
  SELECT M.COMPANY_ID      AS refId,
         C.COMPANY_NM      AS refNm,
         M.COMPANY_ROLE_CD AS roleCd,
         M.JOIN_STS_CD     AS joinStsCd,
         M.MOD_USER_ID     AS reqUserId,
         C.COMPANY_STS_CD  AS companyStsCd,
         C.ROOM_ID         AS roomId,
         U.USER_NM         AS myNm
    FROM TB_DLV_COMPANY_MBR M
    JOIN TB_USER U ON U.USER_ID = M.USER_ID
    JOIN TB_DLV_COMPANY C ON C.COMPANY_ID = M.COMPANY_ID AND C.DEL_YN = 'N'
   WHERE M.COMPANY_ID = ?
     AND M.USER_ID = ?
     FOR UPDATE`;

/** 업체 구성원 수락·거절 (ACCEPTED·ACTIVE_YN=Y / REJECTED) — joinStsCd ×3, userId(수정자), companyId, userId */
export const Query_W_Dawon_MBR_INV_LST_020100_000008 = `
  UPDATE TB_DLV_COMPANY_MBR
     SET JOIN_STS_CD = ?,
         ACCEPT_DT = CASE WHEN ? = 'ACCEPTED' THEN NOW() ELSE NULL END,
         ACTIVE_YN = CASE WHEN ? = 'ACCEPTED' THEN 'Y' ELSE 'N' END,
         MOD_USER_ID = ?,
         MOD_DT = CURRENT_TIMESTAMP
   WHERE COMPANY_ID = ?
     AND USER_ID = ?
     AND JOIN_STS_CD = 'REQUESTED'`;

/** 거래처 요청 잠금 조회 (본인 행, 거래처 방ID·업체 상태, FOR UPDATE) — partnerId, userId */
export const Query_W_Dawon_MBR_INV_LST_020100_000009 = `
  SELECT M.PARTNER_ID      AS refId,
         P.PARTNER_NM      AS refNm,
         M.PARTNER_ROLE_CD AS roleCd,
         M.JOIN_STS_CD     AS joinStsCd,
         M.MOD_USER_ID     AS reqUserId,
         C.COMPANY_STS_CD  AS companyStsCd,
         P.ROOM_ID         AS roomId,
         U.USER_NM         AS myNm
    FROM TB_DLV_PARTNER_MBR M
    JOIN TB_USER U ON U.USER_ID = M.USER_ID
    JOIN TB_DLV_PARTNER P ON P.PARTNER_ID = M.PARTNER_ID AND P.DEL_YN = 'N'
    JOIN TB_DLV_COMPANY C ON C.COMPANY_ID = M.COMPANY_ID AND C.DEL_YN = 'N'
   WHERE M.PARTNER_ID = ?
     AND M.USER_ID = ?
     FOR UPDATE`;

/** 거래처 소속 수락·거절 (ACCEPTED·ACTIVE_YN=Y / REJECTED) — joinStsCd ×3, userId(수정자), partnerId, userId */
export const Query_W_Dawon_MBR_INV_LST_020100_000010 = `
  UPDATE TB_DLV_PARTNER_MBR
     SET JOIN_STS_CD = ?,
         ACCEPT_DT = CASE WHEN ? = 'ACCEPTED' THEN NOW() ELSE NULL END,
         ACTIVE_YN = CASE WHEN ? = 'ACCEPTED' THEN 'Y' ELSE 'N' END,
         MOD_USER_ID = ?,
         MOD_DT = CURRENT_TIMESTAMP
   WHERE PARTNER_ID = ?
     AND USER_ID = ?
     AND JOIN_STS_CD = 'REQUESTED'`;

/** 업무 방 참여자 등록 (퇴장 회원은 재입장) — roomId, userId, 수정자ID ×2 */
export const Query_W_Dawon_MBR_INV_LST_020100_000011 = `
  INSERT INTO TB_CHAT_ROOM_MBR (ROOM_ID, USER_ID, ROOM_ROLE_CD, NOTI_YN, NOTI_LEVEL_CD, JOIN_DT, LEAVE_YN,
                                REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, 'MEMBER', 'Y', 'ALL', NOW(), 'N', ?, ?)
  ON DUPLICATE KEY UPDATE
         LEAVE_YN = 'N',
         LEAVE_DT = NULL,
         JOIN_DT = NOW(),
         MOD_USER_ID = VALUES(MOD_USER_ID),
         MOD_DT = CURRENT_TIMESTAMP`;

/** 입장 시스템 메시지 등록 — msgId, roomId, userId(보낸 사람), 메시지, 등록자ID ×2 */
export const Query_W_Dawon_MBR_INV_LST_020100_000012 = `
  INSERT INTO TB_CHAT_MSG (MSG_ID, ROOM_ID, SEND_USER_ID, MSG_TYPE_CD, MSG_CN, DEL_YN, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, ?, 'SYSTEM', ?, 'N', ?, ?)`;

/** 대화방 최근 메시지 갱신 — msgId, 수정자ID, roomId */
export const Query_W_Dawon_MBR_INV_LST_020100_000013 = `
  UPDATE TB_CHAT_ROOM
     SET LAST_MSG_ID = ?,
         LAST_MSG_DT = NOW(),
         MOD_USER_ID = ?,
         MOD_DT = CURRENT_TIMESTAMP
   WHERE ROOM_ID = ?
     AND DEL_YN = 'N'`;

/** 요청자 알림 등록 (수락·거절 결과) — noticeId, rcvUserId, noticeTypeCd, title, cn, refId, 등록자ID ×2 */
export const Query_W_Dawon_MBR_INV_LST_020100_000014 = `
  INSERT INTO TB_NOTICE_MSG (NOTICE_ID, RCV_USER_ID, NOTICE_TYPE_CD, NOTICE_TITLE, NOTICE_CN, REF_ID, READ_YN,
                             REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, ?, ?, ?, ?, 'N', ?, ?)`;
