// Query_W_Dawon_AUT_LGN_UPD_520100 — 비밀번호 변경 이력 조회 (WEB 관리자, 조회만)
// 거래별 MD: docs/Web/Dawon/W_Dawon_AUT_LGN_UPD_520100 (비밀번호 변경 이력 조회).md §2 · 2027-01-01 작성 (D-66)
// PWD_HASH 는 조회하지 않습니다.

// fromDt, toDt, userId ×2, pwdChgTypeCd ×2
const WHERE = `
   WHERE H.CHG_DT >= ? AND H.CHG_DT < DATE_ADD(?, INTERVAL 1 DAY)
     AND (? IS NULL OR H.USER_ID = ?)
     AND (? IS NULL OR H.PWD_CHG_TYPE_CD = ?)`;

/** 비밀번호 변경 이력 (회원·유형·기간, 페이징, PWD_HASH 제외) — 조건 6개, size, offset */
export const Query_W_Dawon_AUT_LGN_UPD_520100_000001 = `
  SELECT H.PWD_HIST_ID AS pwdHistId, H.CHG_DT AS chgDt, U.USER_NM AS userNm, H.PWD_CHG_TYPE_CD AS pwdChgTypeCd,
         H.DEVICE_TYPE_CD AS deviceTypeCd, H.DEVICE_NM AS deviceNm, H.OS_NM AS osNm, H.CHG_IP_ENC AS ipEnc
    FROM TB_USER_PWD_HIST H
    JOIN TB_USER U ON U.USER_ID = H.USER_ID${WHERE}
   ORDER BY H.CHG_DT DESC, H.PWD_HIST_ID DESC
   LIMIT ? OFFSET ?`;

/** 비밀번호 변경 이력 건수 — 조건 6개 */
export const Query_W_Dawon_AUT_LGN_UPD_520100_000002 = `
  SELECT COUNT(*) AS totalCnt FROM TB_USER_PWD_HIST H${WHERE}`;

/** 유형별 일자 추이 (기간) — 조건 6개 */
export const Query_W_Dawon_AUT_LGN_UPD_520100_000003 = `
  SELECT DATE_FORMAT(H.CHG_DT, '%Y-%m-%d') AS dt, H.PWD_CHG_TYPE_CD AS pwdChgTypeCd, COUNT(*) AS cnt
    FROM TB_USER_PWD_HIST H${WHERE}
   GROUP BY dt, H.PWD_CHG_TYPE_CD`;
