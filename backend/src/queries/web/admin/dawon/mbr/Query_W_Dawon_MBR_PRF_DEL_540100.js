// Query_W_Dawon_MBR_PRF_DEL_540100 — 탈퇴 현황·대신 처리 (WEB 관리자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_MBR_PRF_DEL_540100 (탈퇴 현황·대신 처리).md §2 · 2027-01-01 작성 (D-70)
// 지우는 SQL 은 common/mbr/withdraw.js 에만 있습니다. 탈퇴한 회원의 개인정보는 남아 있지 않습니다.

/** 일자별 가입·본인 탈퇴·관리자 처리 수 — fromDt, toDt ×2 */
export const Query_W_Dawon_MBR_PRF_DEL_540100_000001 = `
  SELECT dt, SUM(joinCnt) AS joinCnt, SUM(selfCnt) AS selfCnt, SUM(adminCnt) AS adminCnt
    FROM (SELECT DATE_FORMAT(REG_DT, '%Y-%m-%d') AS dt, 1 AS joinCnt, 0 AS selfCnt, 0 AS adminCnt
            FROM TB_USER WHERE REG_DT >= ? AND REG_DT < DATE_ADD(?, INTERVAL 1 DAY)
           UNION ALL
          SELECT DATE_FORMAT(WITHDRAW_DT, '%Y-%m-%d'), 0, WITHDRAW_PROC_CN IS NULL, WITHDRAW_PROC_CN IS NOT NULL
            FROM TB_USER WHERE WITHDRAW_DT >= ? AND WITHDRAW_DT < DATE_ADD(?, INTERVAL 1 DAY)) X
   GROUP BY dt`;

/** 탈퇴 이유별 수 (본인 탈퇴) — fromDt, toDt */
export const Query_W_Dawon_MBR_PRF_DEL_540100_000002 = `
  SELECT WITHDRAW_REASON_CD AS reasonCd, COUNT(*) AS cnt
    FROM TB_USER
   WHERE WITHDRAW_DT >= ? AND WITHDRAW_DT < DATE_ADD(?, INTERVAL 1 DAY) AND WITHDRAW_PROC_CN IS NULL
   GROUP BY WITHDRAW_REASON_CD`;

/** 탈퇴 기록 (기간, 회원을 알아볼 정보 제외, 전체 건수, 페이징) — fromDt, toDt, size, offset */
export const Query_W_Dawon_MBR_PRF_DEL_540100_000003 = `
  SELECT U.WITHDRAW_DT AS withdrawDt, DATE(U.REG_DT) AS joinDt, DATEDIFF(U.WITHDRAW_DT, U.REG_DT) AS useDays, U.WITHDRAW_REASON_CD AS reasonCd, U.WITHDRAW_PROC_CN AS procCn,
         CASE WHEN U.WITHDRAW_PROC_CN IS NOT NULL THEN M.USER_NM END AS procUserNm, COUNT(*) OVER () AS totalCnt
    FROM TB_USER U
    LEFT JOIN TB_USER M ON M.USER_ID = U.MOD_USER_ID
   WHERE U.WITHDRAW_DT >= ? AND U.WITHDRAW_DT < DATE_ADD(?, INTERVAL 1 DAY)
   ORDER BY U.WITHDRAW_DT DESC, U.USER_ID DESC
   LIMIT ? OFFSET ?`;

/** 탈퇴를 대신 처리할 회원 찾기 (이름 부분·이메일/휴대전화 해시 일치, 전체 건수, 페이징) — like ×2, emailHash ×2, mobileHash ×2, size, offset */
export const Query_W_Dawon_MBR_PRF_DEL_540100_000004 = `
  SELECT USER_ID AS userId, USER_NM AS userNm, EMAIL_ENC AS emailEnc, MOBILE_ENC AS mobileEnc, USER_TYPE_CD AS userTypeCd, DATE(REG_DT) AS joinDt, LAST_LOGIN_DT AS lastLoginDt, COUNT(*) OVER () AS totalCnt
    FROM TB_USER
   WHERE DEL_YN = 'N' AND (? IS NULL OR USER_NM LIKE ?) AND (? IS NULL OR EMAIL_HASH = ?) AND (? IS NULL OR MOBILE_HASH = ?)
   ORDER BY USER_ID DESC
   LIMIT ? OFFSET ?`;

/** 관리자 본인 잠금 조회 (비밀번호 확인용, 응답에 넣지 않음, FOR UPDATE) — 관리자ID */
export const Query_W_Dawon_MBR_PRF_DEL_540100_000005 = `
  SELECT PWD_HASH AS pwdHash, LOGIN_FAIL_CNT AS loginFailCnt, TIMESTAMPDIFF(SECOND, NOW(), LOCK_UNTIL_DT) AS lockRemainSec
    FROM TB_USER
   WHERE USER_ID = ? AND DEL_YN = 'N'
     FOR UPDATE`;

/** 비밀번호 확인 실패 횟수·잠금 (로그인과 함께 셈, 5회면 10분) — 관리자ID ×2 */
export const Query_W_Dawon_MBR_PRF_DEL_540100_000006 = `
  UPDATE TB_USER
     SET LOCK_UNTIL_DT  = CASE WHEN LOGIN_FAIL_CNT + 1 >= 5 THEN DATE_ADD(NOW(), INTERVAL 10 MINUTE) ELSE NULL END,
         LOGIN_FAIL_CNT = CASE WHEN LOGIN_FAIL_CNT + 1 >= 5 THEN 0 ELSE LOGIN_FAIL_CNT + 1 END,
         MOD_USER_ID    = ?
   WHERE USER_ID = ?`;
