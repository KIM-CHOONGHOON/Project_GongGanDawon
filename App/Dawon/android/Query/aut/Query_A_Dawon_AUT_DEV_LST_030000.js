// Query_A_Dawon_AUT_DEV_LST_030000 — 로그인 기기 관리 (안드로이드, 2027-01-01 D-72)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_AUT_DEV_LST_030000 (로그인 기기 관리).md §2 · 2027-01-01 작성 (D-62)
// Query ID 1개 = SQL 1개. 본인 행만 조회하고, 비밀번호·Refresh 해시와 푸시 토큰은 조회하지 않습니다.

/** 내 세션 목록 (로그인 중 + 최근 30일 안에 끝난 것, 기한이 지난 세션은 EXPIRED 로 보여 줌) — 바인딩: userId */
export const Query_A_Dawon_AUT_DEV_LST_030000_000001 = `
SELECT X.*
  FROM (SELECT SESSION_ID     AS sessionId,
               DEVICE_TYPE_CD AS deviceTypeCd,
               DEVICE_NM      AS deviceNm,
               OS_NM          AS osNm,
               LOGIN_DT       AS loginDt,
               LAST_USE_DT    AS lastUseDt,
               LAST_IP_ENC    AS lastIpEnc,
               CASE WHEN SESSION_STS_CD = 'ACTIVE' AND REFRESH_EXPIRE_DT <= NOW() THEN 'EXPIRED' ELSE SESSION_STS_CD END AS sessionStsCd,
               COALESCE(END_DT, CASE WHEN REFRESH_EXPIRE_DT <= NOW() THEN REFRESH_EXPIRE_DT END)                        AS endDt,
               END_REASON     AS endReason
          FROM TB_USER_SESSION
         WHERE USER_ID = ?) X
 WHERE X.sessionStsCd = 'ACTIVE'
    OR X.endDt >= DATE_SUB(NOW(), INTERVAL 30 DAY)
 ORDER BY (X.sessionStsCd = 'ACTIVE') DESC, X.lastUseDt DESC
 LIMIT 50
`;

/** 비밀번호 변경 이력 최근 10건 (PWD_HASH 제외, 재해시는 회원이 바꾼 것이 아니라 제외) — 바인딩: userId */
export const Query_A_Dawon_AUT_DEV_LST_030000_000002 = `
SELECT CHG_DT          AS chgDt,
       PWD_CHG_TYPE_CD AS pwdChgTypeCd,
       DEVICE_NM       AS deviceNm,
       OS_NM           AS osNm,
       CHG_IP_ENC      AS chgIpEnc
  FROM TB_USER_PWD_HIST
 WHERE USER_ID = ?
   AND PWD_CHG_TYPE_CD <> 'REHASH'
 ORDER BY CHG_DT DESC, PWD_HIST_ID DESC
 LIMIT 10
`;

/** 대상 세션 잠금 조회 (본인·로그인 중, FOR UPDATE) — 바인딩: userId, sessionIds(쉼표로 이은 글) */
export const Query_A_Dawon_AUT_DEV_LST_030000_000003 = `
SELECT SESSION_ID AS sessionId
  FROM TB_USER_SESSION
 WHERE USER_ID = ?
   AND FIND_IN_SET(SESSION_ID, ?) > 0
   AND SESSION_STS_CD = 'ACTIVE'
   FOR UPDATE
`;

/** 세션 종료 (LOGOUT, 종료 사유, 푸시 토큰 삭제) — 바인딩: endReason, modUserId, userId, sessionIds(쉼표로 이은 글) */
export const Query_A_Dawon_AUT_DEV_LST_030000_000004 = `
UPDATE TB_USER_SESSION
   SET SESSION_STS_CD = 'LOGOUT',
       END_DT         = NOW(),
       END_REASON     = ?,
       PUSH_TOKEN     = NULL,
       MOD_USER_ID    = ?
 WHERE USER_ID = ?
   AND FIND_IN_SET(SESSION_ID, ?) > 0
   AND SESSION_STS_CD = 'ACTIVE'
`;
