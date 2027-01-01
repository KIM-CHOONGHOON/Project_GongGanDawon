// Query_A_Dawon_AUT_LGN_DTL_020000 — 로그인 (안드로이드, 2027-01-01 D-72)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_AUT_LGN_DTL_020000 (로그인).md §2
// Query ID 1개 = SQL 1개. 값은 Placeholder(?) 로만 바인딩합니다. PK 채번은 common/idGenerator.js 가 합니다.
// 이메일은 EMAIL_HASH 로만 조회하고, 비밀번호 해시·Refresh 해시는 응답에 싣지 않습니다(Service 에서만 사용).
// 2026-12-23 작성: _000001 ~ _000012.

/** 회원 잠금 조회 (EMAIL_HASH, 회원 구분 포함, FOR UPDATE) — 바인딩: emailHash */
export const Query_A_Dawon_AUT_LGN_DTL_020000_000001 = `
SELECT USER_ID                                         AS userId,
       USER_NM                                         AS userNm,
       PWD_HASH                                        AS pwdHash,
       USER_STS_CD                                     AS userStsCd,
       USER_ROLE_CD                                    AS userRoleCd,
       USER_TYPE_CD                                    AS userTypeCd,
       LOGIN_FAIL_CNT                                  AS loginFailCnt,
       GREATEST(TIMESTAMPDIFF(SECOND, NOW(), LOCK_UNTIL_DT), 0) AS lockRemainSec,
       CASE WHEN MOBILE_HASH IS NULL THEN 'Y' ELSE 'N' END AS mobileVerifyRequiredYn
  FROM TB_USER
 WHERE EMAIL_HASH = ?
   AND DEL_YN = 'N'
   FOR UPDATE
`;

/**
 * 로그인 실패 횟수·잠금 갱신 — 5회째 실패면 10분 잠금 + 횟수 0으로 초기화
 * (LOCK_UNTIL_DT 를 먼저 계산해 이전 LOGIN_FAIL_CNT 값을 기준으로 판단)
 * 바인딩: modUserId, userId
 */
export const Query_A_Dawon_AUT_LGN_DTL_020000_000002 = `
UPDATE TB_USER
   SET LOCK_UNTIL_DT  = CASE WHEN LOGIN_FAIL_CNT + 1 >= 5 THEN DATE_ADD(NOW(), INTERVAL 10 MINUTE) ELSE NULL END,
       LOGIN_FAIL_CNT = CASE WHEN LOGIN_FAIL_CNT + 1 >= 5 THEN 0 ELSE LOGIN_FAIL_CNT + 1 END,
       MOD_USER_ID    = ?
 WHERE USER_ID = ?
`;

/**
 * 로그인 성공 갱신 (실패 0·잠금 해제·최종 로그인, 재해시면 새 PWD_HASH)
 * 바인딩: newPwdHash(NULL 이면 유지), newPwdHash(PWD_CHG_DT 판단용), modUserId, userId
 */
export const Query_A_Dawon_AUT_LGN_DTL_020000_000003 = `
UPDATE TB_USER
   SET LOGIN_FAIL_CNT = 0,
       LOCK_UNTIL_DT  = NULL,
       LAST_LOGIN_DT  = NOW(),
       PWD_HASH       = COALESCE(?, PWD_HASH),
       PWD_CHG_DT     = CASE WHEN ? IS NULL THEN PWD_CHG_DT ELSE NOW() END,
       MOD_USER_ID    = ?
 WHERE USER_ID = ?
`;

/**
 * 비밀번호 이력 등록 (REHASH) — 세션 등록(_000007) 뒤에 실행(FK)
 * 바인딩: pwdHistId, userId, pwdHash, sessionId, deviceTypeCd, deviceNm, osNm, appVer, chgIpEnc, regUserId, modUserId
 */
export const Query_A_Dawon_AUT_LGN_DTL_020000_000004 = `
INSERT INTO TB_USER_PWD_HIST (
       PWD_HIST_ID, USER_ID, PWD_CHG_TYPE_CD, PWD_HASH, CHG_DT,
       SESSION_ID, DEVICE_TYPE_CD, DEVICE_NM, OS_NM, APP_VER, CHG_IP_ENC,
       REG_USER_ID, MOD_USER_ID)
VALUES (?, ?, 'REHASH', ?, NOW(),
       ?, ?, ?, ?, ?, ?,
       ?, ?)
`;

/** 같은 기기 활성 세션 조회 (DEVICE_UUID, FOR UPDATE) — 바인딩: userId, deviceUuid */
export const Query_A_Dawon_AUT_LGN_DTL_020000_000005 = `
SELECT SESSION_ID AS sessionId
  FROM TB_USER_SESSION
 WHERE USER_ID = ?
   AND DEVICE_UUID = ?
   AND SESSION_STS_CD = 'ACTIVE'
   FOR UPDATE
`;

/** 기기 유형별 활성 세션 목록 (만료 전, 최근 사용 순, FOR UPDATE) — 바인딩: userId, deviceTypeCd */
export const Query_A_Dawon_AUT_LGN_DTL_020000_000006 = `
SELECT SESSION_ID   AS sessionId,
       DEVICE_NM    AS deviceNm,
       OS_NM        AS osNm,
       LAST_USE_DT  AS lastUseDt
  FROM TB_USER_SESSION
 WHERE USER_ID = ?
   AND DEVICE_TYPE_CD = ?
   AND SESSION_STS_CD = 'ACTIVE'
   AND REFRESH_EXPIRE_DT > NOW()
 ORDER BY LAST_USE_DT DESC
   FOR UPDATE
`;

/**
 * 세션 등록 (Refresh 해시, 90일)
 * 바인딩: sessionId, userId, deviceTypeCd, deviceUuid, deviceNm, osNm, appVer, refreshHash, refreshDays, pushToken, lastIpEnc, regUserId, modUserId
 */
export const Query_A_Dawon_AUT_LGN_DTL_020000_000007 = `
INSERT INTO TB_USER_SESSION (
       SESSION_ID, USER_ID, DEVICE_TYPE_CD, DEVICE_UUID, DEVICE_NM, OS_NM, APP_VER,
       REFRESH_HASH, REFRESH_EXPIRE_DT, PUSH_TOKEN, LOGIN_DT, LAST_USE_DT, LAST_IP_ENC,
       SESSION_STS_CD, REG_USER_ID, MOD_USER_ID)
VALUES (?, ?, ?, ?, ?, ?, ?,
       ?, DATE_ADD(NOW(), INTERVAL ? DAY), ?, NOW(), NOW(), ?,
       'ACTIVE', ?, ?)
`;

/**
 * 세션 종료 (LOGOUT·REVOKED, 종료 사유, 푸시 토큰 삭제) — 활성 세션만
 * 바인딩: sessionStsCd, endReason, modUserId, sessionId
 */
export const Query_A_Dawon_AUT_LGN_DTL_020000_000008 = `
UPDATE TB_USER_SESSION
   SET SESSION_STS_CD = ?,
       END_DT         = NOW(),
       END_REASON     = ?,
       PUSH_TOKEN     = NULL,
       MOD_USER_ID    = ?
 WHERE SESSION_ID = ?
   AND SESSION_STS_CD = 'ACTIVE'
`;

/**
 * Refresh 세션 잠금 조회 (현재·직전 해시, 회원 상태·구분 포함, FOR UPDATE)
 * 바인딩: refreshHash(일치 구분용), refreshHash, refreshHash
 */
export const Query_A_Dawon_AUT_LGN_DTL_020000_000009 = `
SELECT S.SESSION_ID                                           AS sessionId,
       S.USER_ID                                              AS userId,
       S.DEVICE_TYPE_CD                                       AS deviceTypeCd,
       S.SESSION_STS_CD                                       AS sessionStsCd,
       CASE WHEN S.REFRESH_EXPIRE_DT > NOW() THEN 'Y' ELSE 'N' END AS aliveYn,
       CASE WHEN S.REFRESH_HASH = ? THEN 'CUR' ELSE 'PREV' END AS matchCd,
       TIMESTAMPDIFF(SECOND, S.LAST_USE_DT, NOW())            AS lastUseSec,
       U.USER_NM                                              AS userNm,
       U.USER_STS_CD                                          AS userStsCd,
       U.DEL_YN                                               AS delYn,
       U.USER_ROLE_CD                                         AS userRoleCd,
       U.USER_TYPE_CD                                         AS userTypeCd,
       CASE WHEN U.MOBILE_HASH IS NULL THEN 'Y' ELSE 'N' END AS mobileVerifyRequiredYn
  FROM TB_USER_SESSION S
  JOIN TB_USER U
    ON U.USER_ID = S.USER_ID
 WHERE (S.REFRESH_HASH = ? OR S.PREV_REFRESH_HASH = ?)
 LIMIT 1
   FOR UPDATE
`;

/**
 * Refresh 교체·연장 (직전 해시 보관, 최근 사용·IP·푸시 토큰)
 * 바인딩: newRefreshHash, refreshDays, lastIpEnc, pushToken(NULL 이면 유지), modUserId, sessionId
 */
export const Query_A_Dawon_AUT_LGN_DTL_020000_000010 = `
UPDATE TB_USER_SESSION
   SET PREV_REFRESH_HASH = REFRESH_HASH,
       REFRESH_HASH      = ?,
       REFRESH_EXPIRE_DT = DATE_ADD(NOW(), INTERVAL ? DAY),
       LAST_USE_DT       = NOW(),
       LAST_IP_ENC       = ?,
       PUSH_TOKEN        = COALESCE(?, PUSH_TOKEN),
       MOD_USER_ID       = ?
 WHERE SESSION_ID = ?
   AND SESSION_STS_CD = 'ACTIVE'
`;

/**
 * 알림 등록 (한도 초과로 로그아웃된 기기 안내, NOTICE_TYPE_CD='AUTH')
 * 바인딩: noticeId, rcvUserId, noticeTitle, noticeCn, refId, regUserId, modUserId
 */
export const Query_A_Dawon_AUT_LGN_DTL_020000_000011 = `
INSERT INTO TB_NOTICE_MSG (
       NOTICE_ID, RCV_USER_ID, NOTICE_TYPE_CD, NOTICE_TITLE, NOTICE_CN, LINK_PGM_ID, REF_ID,
       READ_YN, REG_USER_ID, MOD_USER_ID)
VALUES (?, ?, 'AUTH', ?, ?, NULL, ?,
       'N', ?, ?)
`;

/**
 * 허용 화면 목록 (회원 구분 권한 + 회원별 예외, ACTIVE 안드로이드 화면)
 * 판정은 Service: 둘 중 하나라도 DENY 면 차단, ALLOW 만 있으면 허용, 둘 다 없으면 이 목록에 나오지 않음(차단)
 * 바인딩: userTypeCd, userId
 */
export const Query_A_Dawon_AUT_LGN_DTL_020000_000012 = `
SELECT M.PGM_ID          AS pgmId,
       A.AUTH_EFFECT_CD  AS typeEffectCd,
       X.AUTH_EFFECT_CD  AS userEffectCd
  FROM TB_PGM_MGMT M
  LEFT JOIN TB_PGM_AUTH A
    ON A.PGM_ID = M.PGM_ID
   AND A.PGM_TYPE_CD = M.PGM_TYPE_CD
   AND A.USER_TYPE_CD = ?
   AND A.USE_YN = 'Y'
  LEFT JOIN TB_USER_PGM_AUTH X
    ON X.PGM_ID = M.PGM_ID
   AND X.PGM_TYPE_CD = M.PGM_TYPE_CD
   AND X.USER_ID = ?
   AND X.DEL_YN = 'N'
   AND (X.START_DT IS NULL OR X.START_DT <= NOW())
   AND (X.END_DT IS NULL OR X.END_DT > NOW())
 WHERE M.PGM_TYPE_CD = 'FE'
   AND M.CHANNEL_CD = 'ANDROID'
   AND M.PGM_STS_CD = 'ACTIVE'
   AND (A.PGM_ID IS NOT NULL OR X.PGM_ID IS NOT NULL)
 ORDER BY M.PGM_ID
`;
