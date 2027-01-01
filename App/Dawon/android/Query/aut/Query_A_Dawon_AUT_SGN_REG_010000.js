// Query_A_Dawon_AUT_SGN_REG_010000 — 회원 가입 (안드로이드, 2027-01-01 D-72)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_AUT_SGN_REG_010000 (회원 가입).md §2
// Query ID 1개 = SQL 1개. 값은 Placeholder(?) 로만 바인딩합니다.
// 2026-12-23 작성: 인증번호 발송·확인(_000001~_000005, _000020), 이메일 확인·초대·가입(_000006~_000019).
// 휴대전화·IP 는 해시(·암호문)로만 다룹니다. 시각은 DB 서버 시각(NOW())을 기준으로 합니다.

/** 번호별 당일 발송 건수 (MOBILE_HASH·용도) + 마지막 발송 후 지난 초 — 바인딩: mobileHash, purposeCd */
export const Query_A_Dawon_AUT_SGN_REG_010000_000001 = `
SELECT COUNT(*)                                       AS dayCnt,
       TIMESTAMPDIFF(SECOND, MAX(REG_DT), NOW())      AS lastSendSec
  FROM TB_AUTH_SMS
 WHERE MOBILE_HASH = ?
   AND SMS_PURPOSE_CD = ?
   AND REG_DT >= CURDATE()
`;

/** IP별 당일 발송 건수 (REQ_IP_HASH, 용도 무관) — 바인딩: ipHash */
export const Query_A_Dawon_AUT_SGN_REG_010000_000002 = `
SELECT COUNT(*) AS dayCnt
  FROM TB_AUTH_SMS
 WHERE REQ_IP_HASH = ?
   AND REG_DT >= CURDATE()
`;

/**
 * 인증번호 등록 (CODE_HASH, 3분 만료)
 * 바인딩: smsAuthId, mobileHash, purposeCd, codeHash, expireSec, reqIpEnc, reqIpHash, regUserId, modUserId
 */
export const Query_A_Dawon_AUT_SGN_REG_010000_000003 = `
INSERT INTO TB_AUTH_SMS (
       SMS_AUTH_ID, MOBILE_HASH, SMS_PURPOSE_CD, CODE_HASH, EXPIRE_DT,
       TRY_CNT, USED_YN, REQ_IP_ENC, REQ_IP_HASH,
       REG_USER_ID, MOD_USER_ID)
VALUES (?, ?, ?, ?, DATE_ADD(NOW(), INTERVAL ? SECOND),
       0, 'N', ?, ?,
       ?, ?)
`;

/** 인증 대상 잠금 조회 (인증ID·용도, 만료 여부, FOR UPDATE) — 바인딩: smsAuthId, purposeCd */
export const Query_A_Dawon_AUT_SGN_REG_010000_000004 = `
SELECT SMS_AUTH_ID                                    AS smsAuthId,
       CODE_HASH                                      AS codeHash,
       TRY_CNT                                        AS tryCnt,
       CASE WHEN VERIFY_DT IS NULL THEN 'N' ELSE 'Y' END AS verifiedYn,
       CASE WHEN EXPIRE_DT <= NOW() THEN 'Y' ELSE 'N' END AS expiredYn
  FROM TB_AUTH_SMS
 WHERE SMS_AUTH_ID = ?
   AND SMS_PURPOSE_CD = ?
   FOR UPDATE
`;

/**
 * 입력 시도·인증 성공 갱신 (TRY_CNT +1, 성공 시 VERIFY_DT·VERIFY_TOKEN_HASH)
 * 바인딩: successYn('Y'|'N'), verifyTokenHash(성공 시, 실패 시 NULL), modUserId, smsAuthId
 */
export const Query_A_Dawon_AUT_SGN_REG_010000_000005 = `
UPDATE TB_AUTH_SMS
   SET TRY_CNT = TRY_CNT + 1,
       VERIFY_DT = CASE WHEN ? = 'Y' THEN NOW() ELSE VERIFY_DT END,
       VERIFY_TOKEN_HASH = COALESCE(?, VERIFY_TOKEN_HASH),
       MOD_USER_ID = ?
 WHERE SMS_AUTH_ID = ?
`;

/** 인증번호 무효화 (발송 실패 시 EXPIRE_DT 를 현재로) — 바인딩: modUserId, smsAuthId */
export const Query_A_Dawon_AUT_SGN_REG_010000_000020 = `
UPDATE TB_AUTH_SMS
   SET EXPIRE_DT = NOW(),
       MOD_USER_ID = ?
 WHERE SMS_AUTH_ID = ?
`;

// =====================================================================
// 2026-12-23 추가: 3.3 이메일 중복 확인 · 3.4 초대 코드 확인 · 3.5 가입 (_000006 ~ _000019)
// =====================================================================

/** 이메일 중복 확인 (EMAIL_HASH) — 바인딩: emailHash */
export const Query_A_Dawon_AUT_SGN_REG_010000_000006 = `
SELECT COUNT(*) AS cnt
  FROM TB_USER
 WHERE EMAIL_HASH = ?
`;

/** 인증 토큰 잠금 조회 (VERIFY_TOKEN_HASH, 미사용·10분 이내, FOR UPDATE) — 바인딩: tokenHash, purposeCd, validSec */
export const Query_A_Dawon_AUT_SGN_REG_010000_000007 = `
SELECT SMS_AUTH_ID AS smsAuthId,
       MOBILE_HASH AS mobileHash,
       VERIFY_DT   AS verifyDt
  FROM TB_AUTH_SMS
 WHERE VERIFY_TOKEN_HASH = ?
   AND SMS_PURPOSE_CD = ?
   AND USED_YN = 'N'
   AND VERIFY_DT IS NOT NULL
   AND VERIFY_DT >= DATE_SUB(NOW(), INTERVAL ? SECOND)
   FOR UPDATE
`;

/** 인증 토큰 사용 처리 (USED_YN) — 바인딩: modUserId, smsAuthId */
export const Query_A_Dawon_AUT_SGN_REG_010000_000008 = `
UPDATE TB_AUTH_SMS
   SET USED_YN = 'Y',
       MOD_USER_ID = ?
 WHERE SMS_AUTH_ID = ?
`;

/** 휴대전화 사용 회원 잠금 조회 (MOBILE_HASH, FOR UPDATE) — 바인딩: mobileHash */
export const Query_A_Dawon_AUT_SGN_REG_010000_000009 = `
SELECT USER_ID AS userId
  FROM TB_USER
 WHERE MOBILE_HASH = ?
   FOR UPDATE
`;

/** 기존 회원 번호 해제 (MOBILE_ENC·MOBILE_HASH NULL, MOBILE_RELEASE_DT) — 바인딩: modUserId, userId */
export const Query_A_Dawon_AUT_SGN_REG_010000_000010 = `
UPDATE TB_USER
   SET MOBILE_ENC = NULL,
       MOBILE_HASH = NULL,
       MOBILE_RELEASE_DT = NOW(),
       MOD_USER_ID = ?
 WHERE USER_ID = ?
`;

/**
 * 회원 등록 (ACTIVE·USER·GENERAL, 가입 즉시 로그인)
 * 바인딩: userId, emailEnc, emailHash, mobileEnc, mobileHash, mobileVerifyDt, pwdHash, userNm, friendCd, inviteId, regUserId, modUserId
 */
export const Query_A_Dawon_AUT_SGN_REG_010000_000011 = `
INSERT INTO TB_USER (
       USER_ID, EMAIL_ENC, EMAIL_HASH, MOBILE_ENC, MOBILE_HASH, MOBILE_VERIFY_DT, ENC_KEY_VER,
       PWD_HASH, PWD_CHG_DT, USER_NM, FRIEND_CD, INVITE_ID,
       USER_STS_CD, USER_ROLE_CD, USER_TYPE_CD, LAST_LOGIN_DT,
       REG_USER_ID, MOD_USER_ID)
VALUES (?, ?, ?, ?, ?, ?, 1,
       ?, NOW(), ?, ?, ?,
       'ACTIVE', 'USER', 'GENERAL', NOW(),
       ?, ?)
`;

/** 약관 동의 등록 (항목별 1행) — 바인딩: agreeId, userId, agreeTypeCd, agreeVer, agreeYn, regUserId, modUserId */
export const Query_A_Dawon_AUT_SGN_REG_010000_000012 = `
INSERT INTO TB_USER_AGREE (
       AGREE_ID, USER_ID, AGREE_TYPE_CD, AGREE_VER, AGREE_YN, AGREE_DT,
       REG_USER_ID, MOD_USER_ID)
VALUES (?, ?, ?, ?, ?, NOW(), ?, ?)
`;

/**
 * 비밀번호 이력 등록 (JOIN, 기기·IP 암호문) — 세션 등록(_000014) 뒤에 실행(FK)
 * 바인딩: pwdHistId, userId, pwdHash, sessionId, deviceTypeCd, deviceNm, osNm, appVer, chgIpEnc, regUserId, modUserId
 */
export const Query_A_Dawon_AUT_SGN_REG_010000_000013 = `
INSERT INTO TB_USER_PWD_HIST (
       PWD_HIST_ID, USER_ID, PWD_CHG_TYPE_CD, PWD_HASH, CHG_DT,
       SESSION_ID, DEVICE_TYPE_CD, DEVICE_NM, OS_NM, APP_VER, CHG_IP_ENC,
       REG_USER_ID, MOD_USER_ID)
VALUES (?, ?, 'JOIN', ?, NOW(),
       ?, ?, ?, ?, ?, ?,
       ?, ?)
`;

/**
 * 로그인 세션 등록 (Refresh 해시, 90일)
 * 바인딩: sessionId, userId, deviceTypeCd, deviceUuid, deviceNm, osNm, appVer, refreshHash, refreshDays, pushToken, lastIpEnc, regUserId, modUserId
 */
export const Query_A_Dawon_AUT_SGN_REG_010000_000014 = `
INSERT INTO TB_USER_SESSION (
       SESSION_ID, USER_ID, DEVICE_TYPE_CD, DEVICE_UUID, DEVICE_NM, OS_NM, APP_VER,
       REFRESH_HASH, REFRESH_EXPIRE_DT, PUSH_TOKEN, LOGIN_DT, LAST_USE_DT, LAST_IP_ENC,
       SESSION_STS_CD, REG_USER_ID, MOD_USER_ID)
VALUES (?, ?, ?, ?, ?, ?, ?,
       ?, DATE_ADD(NOW(), INTERVAL ? DAY), ?, NOW(), NOW(), ?,
       'ACTIVE', ?, ?)
`;

/** 초대 코드 조회 (유효 여부·초대자 이름, FOR UPDATE) — 바인딩: inviteCd */
export const Query_A_Dawon_AUT_SGN_REG_010000_000015 = `
SELECT I.INVITE_ID       AS inviteId,
       I.INVITE_TYPE_CD  AS inviteTypeCd,
       I.INVITER_USER_ID AS inviterUserId,
       COALESCE(NULLIF(U.NICK_NM, ''), U.USER_NM) AS inviterNm,
       I.REF_ID          AS refId,
       (SELECT MAX(G.GRP_NM) FROM TB_MEMBER_GROUP G WHERE G.GRP_ID = I.REF_ID AND G.DEL_YN = 'N') AS grpNm,
       I.EXPIRE_DT       AS expireDt
  FROM TB_USER_INVITE I
  JOIN TB_USER U
    ON U.USER_ID = I.INVITER_USER_ID
   AND U.USER_STS_CD = 'ACTIVE'
   AND U.DEL_YN = 'N'
 WHERE I.INVITE_CD = ?
   AND I.INVITE_STS_CD = 'ISSUED'
   AND I.DEL_YN = 'N'
   AND I.EXPIRE_DT > NOW()
   FOR UPDATE
`;

/** 초대 가입 처리 (JOINED, 가입 회원번호) — 바인딩: joinUserId, modUserId, inviteId */
export const Query_A_Dawon_AUT_SGN_REG_010000_000016 = `
UPDATE TB_USER_INVITE
   SET INVITE_STS_CD = 'JOINED',
       JOIN_USER_ID = ?,
       JOIN_DT = NOW(),
       MOD_USER_ID = ?
 WHERE INVITE_ID = ?
`;

/**
 * 친구 관계 두 행 등록 (초대 친구 자동 수락, 경로 INVITE)
 * 바인딩: userId, friendUserId, regUserId, modUserId, friendUserId, userId, regUserId, modUserId
 */
export const Query_A_Dawon_AUT_SGN_REG_010000_000017 = `
INSERT INTO TB_USER_FRIEND (
       USER_ID, FRIEND_USER_ID, FRIEND_STS_CD, FRIEND_SRC_CD, REQ_DT, ACCEPT_DT,
       REG_USER_ID, MOD_USER_ID)
VALUES (?, ?, 'ACCEPTED', 'INVITE', NOW(), NOW(), ?, ?),
       (?, ?, 'ACCEPTED', 'INVITE', NOW(), NOW(), ?, ?)
`;

/**
 * 알림 등록 (번호 해제 안내·초대자 가입 안내)
 * 바인딩: noticeId, rcvUserId, noticeTypeCd, noticeTitle, noticeCn, linkPgmId, refId, regUserId, modUserId
 */
export const Query_A_Dawon_AUT_SGN_REG_010000_000018 = `
INSERT INTO TB_NOTICE_MSG (
       NOTICE_ID, RCV_USER_ID, NOTICE_TYPE_CD, NOTICE_TITLE, NOTICE_CN, LINK_PGM_ID, REF_ID,
       READ_YN, REG_USER_ID, MOD_USER_ID)
VALUES (?, ?, ?, ?, ?, ?, ?,
       'N', ?, ?)
`;

/** 친구 코드 중복 확인 (FRIEND_CD) — 바인딩: friendCd */
export const Query_A_Dawon_AUT_SGN_REG_010000_000019 = `
SELECT COUNT(*) AS cnt
  FROM TB_USER
 WHERE FRIEND_CD = ?
`;

/** 가입에 쓰는 약관 버전 (보이는 범위는 common/terms.js 가 정함, 2027-01-01 D-61) */
export const Query_A_Dawon_AUT_SGN_REG_010000_000021 = `
SELECT TERMS_TYPE_CD AS termsTypeCd, TERMS_VER AS termsVer, TERMS_STS_CD AS termsStsCd,
       DATE_FORMAT(EFFECT_DT, '%Y-%m-%d') AS effectDt, DATE_FORMAT(CURRENT_DATE, '%Y-%m-%d') AS todayDt,
       SAVE_PATH AS savePath, SAVE_FILE_NM AS saveFileNm, FILE_HASH AS fileHash
  FROM TB_TERMS
 WHERE TERMS_TYPE_CD IN ('TERMS', 'PRIVACY', 'MARKETING')
`;

/** 그룹 초대 확인 (초대한 사람이 아직 그룹장·관리자인지, 2027-01-01 D-64) — grpId, inviterUserId */
export const Query_A_Dawon_AUT_SGN_REG_010000_000022 = `
SELECT GRP_NM AS grpNm, GRP_TYPE_CD AS grpTypeCd, GRP_DESC AS grpDesc
  FROM TB_MEMBER_GROUP
 WHERE GRP_ID = ?
   AND USER_ID = ?
   AND GRP_ROLE_CD IN ('OWNER', 'ADMIN')
   AND JOIN_STS_CD = 'ACCEPTED'
   AND DEL_YN = 'N'
   FOR UPDATE
`;

/** 그룹 가입 요청 등록 (가입한 회원이 받은 초대에서 수락, 2027-01-01 D-64) — grpId, userId, grpNm, grpTypeCd, grpDesc, regUserId, modUserId(초대한 사람) */
export const Query_A_Dawon_AUT_SGN_REG_010000_000023 = `
INSERT INTO TB_MEMBER_GROUP (
       GRP_ID, USER_ID, GRP_NM, GRP_TYPE_CD, GRP_DESC, GRP_ROLE_CD, JOIN_STS_CD,
       REG_USER_ID, MOD_USER_ID)
VALUES (?, ?, ?, ?, ?, 'MEMBER', 'REQUESTED', ?, ?)
`;
