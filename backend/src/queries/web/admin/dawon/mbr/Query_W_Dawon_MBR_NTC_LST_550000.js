// Query_W_Dawon_MBR_NTC_LST_550000 — 알림 발송 현황 (WEB 관리자, 조회만)
// 거래별 MD: docs/Web/Dawon/W_Dawon_MBR_NTC_LST_550000 (알림 발송 현황).md §2 · 2027-01-01 작성 (D-66)
// 알림 내용(NOTICE_CN)은 조회하지 않습니다.

/** 일자·유형별 발송·읽음 건수 (기간) — fromDt, toDt */
export const Query_W_Dawon_MBR_NTC_LST_550000_000001 = `
  SELECT DATE_FORMAT(REG_DT, '%Y-%m-%d') AS regDt, NOTICE_TYPE_CD AS noticeTypeCd, COUNT(*) AS sendCnt, SUM(READ_YN = 'Y') AS readCnt
    FROM TB_NOTICE_MSG
   WHERE REG_DT >= ? AND REG_DT < DATE_ADD(?, INTERVAL 1 DAY)
   GROUP BY regDt, NOTICE_TYPE_CD`;

// fromDt, toDt, noticeTypeCd ×2, readYn ×2
const WHERE = `
   WHERE N.REG_DT >= ? AND N.REG_DT < DATE_ADD(?, INTERVAL 1 DAY)
     AND (? IS NULL OR N.NOTICE_TYPE_CD = ?)
     AND (? IS NULL OR N.READ_YN = ?)`;

/** 알림 발송 목록 (유형·읽음·기간, 내용 제외, 페이징) — 조건 6개, size, offset */
export const Query_W_Dawon_MBR_NTC_LST_550000_000002 = `
  SELECT N.NOTICE_ID AS noticeId, N.NOTICE_TYPE_CD AS noticeTypeCd, N.NOTICE_TITLE AS noticeTitle, U.USER_NM AS rcvUserNm, N.READ_YN AS readYn, N.REG_DT AS regDt
    FROM TB_NOTICE_MSG N
    LEFT JOIN TB_USER U ON U.USER_ID = N.RCV_USER_ID${WHERE}
   ORDER BY N.NOTICE_ID DESC
   LIMIT ? OFFSET ?`;

/** 알림 발송 건수 — 조건 6개 */
export const Query_W_Dawon_MBR_NTC_LST_550000_000003 = `
  SELECT COUNT(*) AS totalCnt FROM TB_NOTICE_MSG N${WHERE}`;
