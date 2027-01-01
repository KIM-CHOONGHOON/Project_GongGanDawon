// Query_A_Dawon_AUT_LGN_UPD_020100 — 이메일 찾기·비밀번호 변경 (안드로이드, 2027-01-01 D-72)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_AUT_LGN_UPD_020100 (이메일 찾기·비밀번호 변경).md §2
// Query ID 1개 = SQL 1개. 값은 Placeholder(?) 로만 바인딩합니다. 2027-01-01 작성 (D-62).
// 휴대전화·이메일·IP 는 해시·암호문으로만 다룹니다. 시각은 DB 서버 시각(NOW())을 기준으로 합니다.

/** 번호별 당일 발송 건수 (MOBILE_HASH·용도) + 마지막 발송 후 지난 초 — 바인딩: mobileHash, purposeCd */
export const Query_A_Dawon_AUT_LGN_UPD_020100_000001 = `
SELECT COUNT(*)                                  AS dayCnt,
       TIMESTAMPDIFF(SECOND, MAX(REG_DT), NOW()) AS lastSendSec
  FROM TB_AUTH_SMS
 WHERE MOBILE_HASH = ?
   AND SMS_PURPOSE_CD = ?
   AND REG_DT >= CURDATE()
`;

/** IP별 당일 발송 건수 (REQ_IP_HASH, 용도 무관) — 바인딩: ipHash */
export const Query_A_Dawon_AUT_LGN_UPD_020100_000002 = `
SELECT COUNT(*) AS dayCnt
  FROM TB_AUTH_SMS
 WHERE REQ_IP_HASH = ?
   AND REG_DT >= CURDATE()
`;

/** 인증번호 등록 (CODE_HASH, 3분 만료) — 바인딩: smsAuthId, mobileHash, purposeCd, codeHash, expireSec, reqIpEnc, reqIpHash, regUserId, modUserId */
export const Query_A_Dawon_AUT_LGN_UPD_020100_000003 = `
INSERT INTO TB_AUTH_SMS (
       SMS_AUTH_ID, MOBILE_HASH, SMS_PURPOSE_CD, CODE_HASH, EXPIRE_DT,
       TRY_CNT, USED_YN, REQ_IP_ENC, REQ_IP_HASH, REG_USER_ID, MOD_USER_ID)
VALUES (?, ?, ?, ?, DATE_ADD(NOW(), INTERVAL ? SECOND),
       0, 'N', ?, ?, ?, ?)
`;

/** 인증 대상 잠금 조회 (인증ID·용도, 만료·인증 완료 여부, FOR UPDATE) — 바인딩: smsAuthId, purposeCd */
export const Query_A_Dawon_AUT_LGN_UPD_020100_000004 = `
SELECT SMS_AUTH_ID                                        AS smsAuthId,
       CODE_HASH                                          AS codeHash,
       TRY_CNT                                            AS tryCnt,
       CASE WHEN VERIFY_DT IS NULL THEN 'N' ELSE 'Y' END  AS verifiedYn,
       CASE WHEN EXPIRE_DT <= NOW() THEN 'Y' ELSE 'N' END AS expiredYn
  FROM TB_AUTH_SMS
 WHERE SMS_AUTH_ID = ?
   AND SMS_PURPOSE_CD = ?
   FOR UPDATE
`;

/** 입력 시도·인증 성공 갱신 — 바인딩: successYn, verifyTokenHash(실패면 NULL), modUserId, smsAuthId */
export const Query_A_Dawon_AUT_LGN_UPD_020100_000005 = `
UPDATE TB_AUTH_SMS
   SET TRY_CNT           = TRY_CNT + 1,
       VERIFY_DT         = CASE WHEN ? = 'Y' THEN NOW() ELSE VERIFY_DT END,
       VERIFY_TOKEN_HASH = COALESCE(?, VERIFY_TOKEN_HASH),
       MOD_USER_ID       = ?
 WHERE SMS_AUTH_ID = ?
`;

/** 인증 토큰 잠금 조회 (미사용·10분 이내, FOR UPDATE) — 바인딩: tokenHash, purposeCd, validSec */
export const Query_A_Dawon_AUT_LGN_UPD_020100_000006 = `
SELECT SMS_AUTH_ID AS smsAuthId,
       MOBILE_HASH AS mobileHash
  FROM TB_AUTH_SMS
 WHERE VERIFY_TOKEN_HASH = ?
   AND SMS_PURPOSE_CD = ?
   AND USED_YN = 'N'
   AND VERIFY_DT >= DATE_SUB(NOW(), INTERVAL ? SECOND)
   FOR UPDATE
`;

/** 인증 토큰 사용 처리 (USED_YN) — 바인딩: modUserId, smsAuthId */
export const Query_A_Dawon_AUT_LGN_UPD_020100_000007 = `
UPDATE TB_AUTH_SMS
   SET USED_YN     = 'Y',
       MOD_USER_ID = ?
 WHERE SMS_AUTH_ID = ?
`;

/** 회원 조회 (MOBILE_HASH, ACTIVE) — 바인딩: mobileHash */
export const Query_A_Dawon_AUT_LGN_UPD_020100_000008 = `
SELECT USER_ID    AS userId,
       EMAIL_ENC  AS emailEnc,
       EMAIL_HASH AS emailHash
  FROM TB_USER
 WHERE MOBILE_HASH = ?
   AND USER_STS_CD = 'ACTIVE'
   AND DEL_YN = 'N'
`;

/** 회원 잠금 조회 (USER_ID, ACTIVE, FOR UPDATE) — 바인딩: userId */
export const Query_A_Dawon_AUT_LGN_UPD_020100_000009 = `
SELECT USER_ID                                                  AS userId,
       PWD_HASH                                                 AS pwdHash,
       EMAIL_ENC                                                AS emailEnc,
       MOBILE_ENC                                               AS mobileEnc,
       MOBILE_HASH                                              AS mobileHash,
       LOGIN_FAIL_CNT                                           AS loginFailCnt,
       GREATEST(TIMESTAMPDIFF(SECOND, NOW(), LOCK_UNTIL_DT), 0) AS lockRemainSec
  FROM TB_USER
 WHERE USER_ID = ?
   AND USER_STS_CD = 'ACTIVE'
   AND DEL_YN = 'N'
   FOR UPDATE
`;

/** 최근 비밀번호 이력 3건 (재해시 REHASH 는 같은 비밀번호라 제외) — 바인딩: userId */
export const Query_A_Dawon_AUT_LGN_UPD_020100_000010 = `
SELECT PWD_HASH AS pwdHash
  FROM TB_USER_PWD_HIST
 WHERE USER_ID = ?
   AND PWD_CHG_TYPE_CD <> 'REHASH'
   AND PWD_HASH IS NOT NULL
 ORDER BY CHG_DT DESC, PWD_HIST_ID DESC
 LIMIT 3
`;

/** 비밀번호 갱신 (변경일시, 실패 0·잠금 해제) — 바인딩: pwdHash, modUserId, userId */
export const Query_A_Dawon_AUT_LGN_UPD_020100_000011 = `
UPDATE TB_USER
   SET PWD_HASH       = ?,
       PWD_CHG_DT     = NOW(),
       LOGIN_FAIL_CNT = 0,
       LOCK_UNTIL_DT  = NULL,
       MOD_USER_ID    = ?
 WHERE USER_ID = ?
`;

/** 비밀번호 이력 등록 — 바인딩: pwdHistId, userId, chgTypeCd, pwdHash, sessionId, deviceTypeCd, deviceNm, osNm, appVer, chgIpEnc, regUserId, modUserId */
export const Query_A_Dawon_AUT_LGN_UPD_020100_000012 = `
INSERT INTO TB_USER_PWD_HIST (
       PWD_HIST_ID, USER_ID, PWD_CHG_TYPE_CD, PWD_HASH, CHG_DT,
       SESSION_ID, DEVICE_TYPE_CD, DEVICE_NM, OS_NM, APP_VER, CHG_IP_ENC,
       REG_USER_ID, MOD_USER_ID)
VALUES (?, ?, ?, ?, NOW(),
       ?, ?, ?, ?, ?, ?,
       ?, ?)
`;

/** 활성 세션 목록 (현재 세션 제외, 재설정은 빈 값을 넘겨 전체, FOR UPDATE) — 바인딩: userId, exceptSessionId */
export const Query_A_Dawon_AUT_LGN_UPD_020100_000013 = `
SELECT SESSION_ID AS sessionId
  FROM TB_USER_SESSION
 WHERE USER_ID = ?
   AND SESSION_STS_CD = 'ACTIVE'
   AND SESSION_ID <> ?
   FOR UPDATE
`;

/** 세션 일괄 종료 (REVOKED, 푸시 토큰 삭제) — 바인딩: endReason, modUserId, userId, exceptSessionId */
export const Query_A_Dawon_AUT_LGN_UPD_020100_000014 = `
UPDATE TB_USER_SESSION
   SET SESSION_STS_CD = 'REVOKED',
       END_DT         = NOW(),
       END_REASON     = ?,
       PUSH_TOKEN     = NULL,
       MOD_USER_ID    = ?
 WHERE USER_ID = ?
   AND SESSION_STS_CD = 'ACTIVE'
   AND SESSION_ID <> ?
`;

/** 그 번호를 쓰는 다른 회원 잠금 조회 (FOR UPDATE) — 바인딩: mobileHash, userId(나) */
export const Query_A_Dawon_AUT_LGN_UPD_020100_000015 = `
SELECT USER_ID AS userId
  FROM TB_USER
 WHERE MOBILE_HASH = ?
   AND USER_ID <> ?
   FOR UPDATE
`;

/** 기존 회원 번호 해제 (MOBILE_RELEASE_DT) — 바인딩: modUserId, userId */
export const Query_A_Dawon_AUT_LGN_UPD_020100_000016 = `
UPDATE TB_USER
   SET MOBILE_ENC        = NULL,
       MOBILE_HASH       = NULL,
       MOBILE_RELEASE_DT = NOW(),
       MOD_USER_ID       = ?
 WHERE USER_ID = ?
`;

/** 휴대전화 변경 (암호문·해시·인증일시, 비밀번호를 맞혔으므로 실패 횟수 0) — 바인딩: mobileEnc, mobileHash, modUserId, userId */
export const Query_A_Dawon_AUT_LGN_UPD_020100_000017 = `
UPDATE TB_USER
   SET MOBILE_ENC       = ?,
       MOBILE_HASH      = ?,
       MOBILE_VERIFY_DT = NOW(),
       LOGIN_FAIL_CNT   = 0,
       LOCK_UNTIL_DT    = NULL,
       MOD_USER_ID      = ?
 WHERE USER_ID = ?
`;

/** 알림 등록 (AUTH) — 바인딩: noticeId, rcvUserId, noticeTitle, noticeCn, linkPgmId, regUserId, modUserId */
export const Query_A_Dawon_AUT_LGN_UPD_020100_000018 = `
INSERT INTO TB_NOTICE_MSG (
       NOTICE_ID, RCV_USER_ID, NOTICE_TYPE_CD, NOTICE_TITLE, NOTICE_CN, LINK_PGM_ID, REG_USER_ID, MOD_USER_ID)
VALUES (?, ?, 'AUTH', ?, ?, ?, ?, ?)
`;

/** 현재 세션의 기기 정보 (비밀번호 이력용) — 바인딩: sessionId, userId */
export const Query_A_Dawon_AUT_LGN_UPD_020100_000019 = `
SELECT DEVICE_TYPE_CD AS deviceTypeCd,
       DEVICE_NM      AS deviceNm,
       OS_NM          AS osNm,
       APP_VER        AS appVer
  FROM TB_USER_SESSION
 WHERE SESSION_ID = ?
   AND USER_ID = ?
`;

/** 인증번호 무효화 (발송 실패 시 EXPIRE_DT 를 현재로) — 바인딩: modUserId, smsAuthId */
export const Query_A_Dawon_AUT_LGN_UPD_020100_000020 = `
UPDATE TB_AUTH_SMS
   SET EXPIRE_DT   = NOW(),
       MOD_USER_ID = ?
 WHERE SMS_AUTH_ID = ?
`;

/** 현재 비밀번호 확인 실패 (5회째면 10분 잠금 + 횟수 0) — 바인딩: modUserId, userId */
export const Query_A_Dawon_AUT_LGN_UPD_020100_000021 = `
UPDATE TB_USER
   SET LOCK_UNTIL_DT  = CASE WHEN LOGIN_FAIL_CNT + 1 >= 5 THEN DATE_ADD(NOW(), INTERVAL 10 MINUTE) ELSE NULL END,
       LOGIN_FAIL_CNT = CASE WHEN LOGIN_FAIL_CNT + 1 >= 5 THEN 0 ELSE LOGIN_FAIL_CNT + 1 END,
       MOD_USER_ID    = ?
 WHERE USER_ID = ?
`;
