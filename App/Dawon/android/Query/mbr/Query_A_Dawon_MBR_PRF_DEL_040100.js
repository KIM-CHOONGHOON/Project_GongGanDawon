// Query_A_Dawon_MBR_PRF_DEL_040100 — 회원 탈퇴 (안드로이드, 2027-01-01 D-72)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_MBR_PRF_DEL_040100 (회원 탈퇴).md §2 · 2027-01-01 작성 (D-70)
// 지우는 SQL 은 common/mbr/withdraw.js 에만 있습니다.

/** 본인 잠금 조회 (비밀번호 확인용, 응답에 넣지 않음, FOR UPDATE) — userId */
export const Query_A_Dawon_MBR_PRF_DEL_040100_000001 = `
  SELECT PWD_HASH AS pwdHash, LOGIN_FAIL_CNT AS loginFailCnt, TIMESTAMPDIFF(SECOND, NOW(), LOCK_UNTIL_DT) AS lockRemainSec
    FROM TB_USER
   WHERE USER_ID = ? AND DEL_YN = 'N'
     FOR UPDATE`;

/** 비밀번호 확인 실패 횟수·잠금 (로그인과 함께 셈, 5회면 10분) — userId ×2 */
export const Query_A_Dawon_MBR_PRF_DEL_040100_000002 = `
  UPDATE TB_USER
     SET LOCK_UNTIL_DT  = CASE WHEN LOGIN_FAIL_CNT + 1 >= 5 THEN DATE_ADD(NOW(), INTERVAL 10 MINUTE) ELSE NULL END,
         LOGIN_FAIL_CNT = CASE WHEN LOGIN_FAIL_CNT + 1 >= 5 THEN 0 ELSE LOGIN_FAIL_CNT + 1 END,
         MOD_USER_ID    = ?
   WHERE USER_ID = ?`;
