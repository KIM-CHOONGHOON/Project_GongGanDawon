// Query_A_Dawon_HOM_STF_DSH_030000 — 직원 전용 홈 (안드로이드, 2027-01-02 D-72)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_HOM_STF_DSH_030000 (직원 전용 홈).md §2
// Query ID 1개 = SQL 1개. 값은 Placeholder(?) 로만 바인딩합니다.
// 개인정보·비밀값(이메일·휴대전화·해시·키 암호문)은 조회하지 않고 건수만 셉니다.

/** 회원 구분별 회원 수·오늘 가입 수 (ACTIVE) — 바인딩: baseDt, baseDt */
export const Query_A_Dawon_HOM_STF_DSH_030000_000001 = `
SELECT U.USER_TYPE_CD AS userTypeCd,
       COUNT(*)       AS cnt,
       SUM(CASE WHEN U.REG_DT >= ? AND U.REG_DT < DATE_ADD(?, INTERVAL 1 DAY) THEN 1 ELSE 0 END) AS todayJoinCnt
  FROM TB_USER U
 WHERE U.USER_STS_CD = 'ACTIVE'
   AND U.DEL_YN = 'N'
 GROUP BY U.USER_TYPE_CD
`;

/** 최근 7일 앱 링크 문자 집계 (일자·결과) — 바인딩: baseDt, baseDt */
export const Query_A_Dawon_HOM_STF_DSH_030000_000002 = `
SELECT DATE_FORMAT(L.REG_DT, '%Y-%m-%d') AS dt,
       SUM(CASE WHEN L.SEND_STS_CD = 'SENT'    THEN 1 ELSE 0 END) AS sentCnt,
       SUM(CASE WHEN L.SEND_STS_CD = 'FAILED'  THEN 1 ELSE 0 END) AS failedCnt,
       SUM(CASE WHEN L.SEND_STS_CD = 'BLOCKED' THEN 1 ELSE 0 END) AS blockedCnt
  FROM TB_HOM_SMS_LOG L
 WHERE L.REG_DT >= DATE_SUB(?, INTERVAL 6 DAY)
   AND L.REG_DT < DATE_ADD(?, INTERVAL 1 DAY)
 GROUP BY DATE_FORMAT(L.REG_DT, '%Y-%m-%d')
`;

/** 만료 임박·만료 키 건수 (30·7일, 값 미조회) — 30일 이내 건수는 7일 이내를 포함 */
export const Query_A_Dawon_HOM_STF_DSH_030000_000003 = `
SELECT COALESCE(SUM(CASE WHEN K.KEY_STS_CD = 'ACTIVE' AND K.EXPIRE_DT >= NOW()
                          AND K.EXPIRE_DT < DATE_ADD(NOW(), INTERVAL 30 DAY) THEN 1 ELSE 0 END), 0) AS expire30Cnt,
       COALESCE(SUM(CASE WHEN K.KEY_STS_CD = 'ACTIVE' AND K.EXPIRE_DT >= NOW()
                          AND K.EXPIRE_DT < DATE_ADD(NOW(), INTERVAL 7 DAY) THEN 1 ELSE 0 END), 0) AS expire7Cnt,
       COALESCE(SUM(CASE WHEN K.KEY_STS_CD = 'EXPIRED'
                          OR (K.KEY_STS_CD = 'ACTIVE' AND K.EXPIRE_DT < NOW()) THEN 1 ELSE 0 END), 0) AS expiredCnt
  FROM TB_SITE_KEY K
 WHERE K.DEL_YN = 'N'
   AND K.KEY_STS_CD <> 'REVOKED'
`;

/** 직원 공지 (게시 중, 고정 우선 최근 10건, 본문 제외) */
export const Query_A_Dawon_HOM_STF_DSH_030000_000004 = `
SELECT N.HOM_NOTICE_ID  AS homNoticeId,
       N.NOTICE_TITLE   AS noticeTitle,
       N.NOTICE_CN      AS noticeCn,
       N.POST_START_DT  AS postStartDt,
       N.PIN_YN         AS pinYn
  FROM TB_HOM_NOTICE N
 WHERE N.NOTICE_TARGET_CD = 'STAFF'
   AND N.DEL_YN = 'N'
   AND N.POST_START_DT <= NOW()
   AND (N.POST_END_DT IS NULL OR N.POST_END_DT > NOW())
 ORDER BY N.PIN_YN DESC, N.POST_START_DT DESC
 LIMIT 10
`;

/** 권한 미지정 화면 수 (ACTIVE FE 중 사용 중인 구분 권한 행이 없는 화면) */
export const Query_A_Dawon_HOM_STF_DSH_030000_000005 = `
SELECT COUNT(*) AS cnt
  FROM TB_PGM_MGMT M
 WHERE M.PGM_TYPE_CD = 'FE'
   AND M.PGM_STS_CD = 'ACTIVE'
   AND NOT EXISTS (SELECT 1
                     FROM TB_PGM_AUTH A
                    WHERE A.PGM_ID = M.PGM_ID
                      AND A.PGM_TYPE_CD = M.PGM_TYPE_CD
                      AND A.USE_YN = 'Y')
`;
