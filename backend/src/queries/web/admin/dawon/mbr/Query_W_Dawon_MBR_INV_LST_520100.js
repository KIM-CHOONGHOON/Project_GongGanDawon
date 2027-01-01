// Query_W_Dawon_MBR_INV_LST_520100 — 소속 수락 현황 (WEB 관리자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_MBR_INV_LST_520100 (소속 수락 현황).md §2 · 2027-01-01 작성 (D-68)
// 그룹 가입 요청만 다룹니다. 업체·거래처(_000005·_000006)는 배송 분리(D-53)로 만들지 않습니다. 이메일·휴대전화는 조회하지 않습니다.
// 기다린 기간은 마지막으로 요청한 때(MOD_DT)부터, 요청한 사람은 마지막으로 요청한 사람(MOD_USER_ID)입니다.

// 기다린 일수, 그룹 이름 like ×2
const WAIT = `
   WHERE G.JOIN_STS_CD = 'REQUESTED' AND G.DEL_YN = 'N' AND G.MOD_DT <= DATE_SUB(NOW(), INTERVAL ? DAY) AND (? IS NULL OR G.GRP_NM LIKE ?)`;

/** 상태별 가입 요청 건수 (처음 요청한 날 기준 기간, 그룹을 만든 사람 제외) — fromDt, toDt */
export const Query_W_Dawon_MBR_INV_LST_520100_000001 = `
  SELECT JOIN_STS_CD AS joinStsCd, COUNT(*) AS cnt
    FROM TB_MEMBER_GROUP
   WHERE REG_USER_ID <> USER_ID AND REG_DT >= ? AND REG_DT < DATE_ADD(?, INTERVAL 1 DAY)
   GROUP BY JOIN_STS_CD`;

/** 수락 대기 목록 (기다린 일수·그룹 이름, 오래된 순, 페이징, 이름만) — 조건 3개, size, offset */
export const Query_W_Dawon_MBR_INV_LST_520100_000002 = `
  SELECT G.GRP_ID AS grpId, G.USER_ID AS userId, G.GRP_NM AS grpNm, G.GRP_TYPE_CD AS grpTypeCd, U.USER_NM AS userNm, R.USER_NM AS reqUserNm, G.MOD_DT AS reqDt, DATEDIFF(NOW(), G.MOD_DT) AS waitDays
    FROM TB_MEMBER_GROUP G
    JOIN TB_USER U ON U.USER_ID = G.USER_ID
    LEFT JOIN TB_USER R ON R.USER_ID = G.MOD_USER_ID${WAIT}
   ORDER BY G.MOD_DT, G.GRP_ID, G.USER_ID
   LIMIT ? OFFSET ?`;

/** 수락 대기 건수 — 조건 3개 */
export const Query_W_Dawon_MBR_INV_LST_520100_000003 = `
  SELECT COUNT(*) AS totalCnt FROM TB_MEMBER_GROUP G${WAIT}`;

/** 오래 기다린 가입 요청 취소 (CANCELED, 논리 삭제) — 관리자ID, grpId, userId */
export const Query_W_Dawon_MBR_INV_LST_520100_000004 = `
  UPDATE TB_MEMBER_GROUP SET JOIN_STS_CD = 'CANCELED', DEL_YN = 'Y', MOD_USER_ID = ? WHERE GRP_ID = ? AND USER_ID = ?`;

/** 대상 회원·요청자 알림 등록 (사유) — noticeId, rcvUserId, title, cn, linkPgmId, 관리자ID ×2 */
export const Query_W_Dawon_MBR_INV_LST_520100_000007 = `
  INSERT INTO TB_NOTICE_MSG (NOTICE_ID, RCV_USER_ID, NOTICE_TYPE_CD, NOTICE_TITLE, NOTICE_CN, LINK_PGM_ID, READ_YN, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, 'SYSTEM', ?, ?, ?, 'N', ?, ?)`;

/** 취소할 가입 요청 잠금 조회 (오래된 순 500건, FOR UPDATE) — 조건 3개 */
export const Query_W_Dawon_MBR_INV_LST_520100_000008 = `
  SELECT G.GRP_ID AS grpId, G.USER_ID AS userId, G.GRP_NM AS grpNm, G.MOD_USER_ID AS reqUserId, (SELECT COUNT(*) FROM TB_USER U WHERE U.USER_ID = G.MOD_USER_ID) AS reqUserCnt
    FROM TB_MEMBER_GROUP G${WAIT}
   ORDER BY G.MOD_DT, G.GRP_ID, G.USER_ID
   LIMIT 500
     FOR UPDATE`;
