// Query_W_Dawon_SYS_SIT_MNG_520000 — 사이트·키 관리 (WEB 관리자 전용, SYS)
// 거래별 MD: docs/Web/Dawon/W_Dawon_SYS_SIT_MNG_520000 (사이트·키 관리).md §2 · 2027-01-01 작성 (D-66)
// 비밀값 암호문은 원문 보기(_000009)에서만 읽습니다. 목록·상세는 등록 여부와 뒤 4자리만 읽습니다.

// siteOwnerCd ×2, siteTypeCd ×2, platformNm ×2, like ×3
const WHERE = `
   WHERE S.DEL_YN = 'N'
     AND (? IS NULL OR S.SITE_OWNER_CD = ?)
     AND (? IS NULL OR S.SITE_TYPE_CD = ?)
     AND (? IS NULL OR S.PLATFORM_NM = ?)
     AND (? IS NULL OR S.SITE_NM LIKE ? OR S.SITE_URL LIKE ?)`;

/** 사이트 목록 (키 수·가장 빠른 만료일, 페이징) — 조건 9개, size, offset */
export const Query_W_Dawon_SYS_SIT_MNG_520000_000001 = `
  SELECT S.SITE_ID AS siteId, S.SITE_OWNER_CD AS siteOwnerCd, S.PLATFORM_NM AS platformNm, S.SITE_TYPE_CD AS siteTypeCd,
         S.SITE_NM AS siteNm, S.SITE_URL AS siteUrl, S.USE_YN AS useYn, U.USER_NM AS mgrUserNm,
         (SELECT COUNT(*) FROM TB_SITE_KEY K WHERE K.SITE_ID = S.SITE_ID AND K.DEL_YN = 'N') AS keyCnt,
         (SELECT MIN(K.EXPIRE_DT) FROM TB_SITE_KEY K WHERE K.SITE_ID = S.SITE_ID AND K.DEL_YN = 'N') AS minExpireDt
    FROM TB_SITE S
    LEFT JOIN TB_USER U ON U.USER_ID = S.MGR_USER_ID${WHERE}
   ORDER BY S.SORT_ORD, S.SITE_NM, S.SITE_ID
   LIMIT ? OFFSET ?`;

/** 사이트 건수 — 조건 9개 */
export const Query_W_Dawon_SYS_SIT_MNG_520000_000002 = `
  SELECT COUNT(*) AS totalCnt FROM TB_SITE S${WHERE}`;

/** 사이트의 키 목록 (암호문 제외, 등록 여부와 뒤 4자리) — siteId */
export const Query_W_Dawon_SYS_SIT_MNG_520000_000003 = `
  SELECT SITE_KEY_ID AS siteKeyId, KEY_TYPE_CD AS keyTypeCd, KEY_NM AS keyNm,
         CASE WHEN LOGIN_ID_ENC IS NULL THEN 'N' ELSE 'Y' END AS loginIdYn,
         CASE WHEN SECRET_ENC IS NULL THEN 'N' ELSE 'Y' END AS secretYn, SECRET_TAIL AS secretTail,
         ENV_VAR_NM AS envVarNm, USE_PLACE_CN AS usePlaceCn, DATE_FORMAT(ISSUE_DT, '%Y-%m-%d') AS issueDt,
         DATE_FORMAT(EXPIRE_DT, '%Y-%m-%d') AS expireDt, CEIL(TIMESTAMPDIFF(MINUTE, NOW(), EXPIRE_DT) / 1440) AS remainDays,
         CASE WHEN EXPIRE_DT <= NOW() THEN 'EXPIRED' ELSE KEY_STS_CD END AS keyStsCd,
         ALERT_DAYS AS alertDays, LAST_ROTATE_DT AS lastRotateDt, MOD_DT AS modDt
    FROM TB_SITE_KEY
   WHERE SITE_ID = ? AND DEL_YN = 'N'
   ORDER BY SITE_KEY_ID`;

/** 사이트 등록 — siteId, siteOwnerCd, platformNm, siteTypeCd, siteNm, siteUrl, mgrUserId, memoCn, useYn, 관리자ID ×2 */
export const Query_W_Dawon_SYS_SIT_MNG_520000_000004 = `
  INSERT INTO TB_SITE (SITE_ID, SITE_OWNER_CD, PLATFORM_NM, SITE_TYPE_CD, SITE_NM, SITE_URL, MGR_USER_ID, MEMO_CN, USE_YN, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

/** 사이트 수정 — siteOwnerCd, platformNm, siteTypeCd, siteNm, siteUrl, mgrUserId, memoCn, useYn, 관리자ID, siteId */
export const Query_W_Dawon_SYS_SIT_MNG_520000_000005 = `
  UPDATE TB_SITE
     SET SITE_OWNER_CD = ?, PLATFORM_NM = ?, SITE_TYPE_CD = ?, SITE_NM = ?, SITE_URL = ?, MGR_USER_ID = ?, MEMO_CN = ?, USE_YN = ?,
         MOD_USER_ID = ?, MOD_DT = CURRENT_TIMESTAMP
   WHERE SITE_ID = ?`;

/** 사이트 삭제 (논리 삭제) — 관리자ID, siteId */
export const Query_W_Dawon_SYS_SIT_MNG_520000_000006 = `
  UPDATE TB_SITE SET DEL_YN = 'Y', USE_YN = 'N', MOD_USER_ID = ? WHERE SITE_ID = ?`;

/** 키 등록 — siteKeyId, siteId, keyTypeCd, keyNm, loginIdEnc, secretEnc, secretTail, envVarNm, usePlaceCn, issueDt, expireDt, alertDays, keyStsCd, 관리자ID ×2 */
export const Query_W_Dawon_SYS_SIT_MNG_520000_000007 = `
  INSERT INTO TB_SITE_KEY (SITE_KEY_ID, SITE_ID, KEY_TYPE_CD, KEY_NM, LOGIN_ID_ENC, SECRET_ENC, SECRET_TAIL, ENV_VAR_NM, USE_PLACE_CN,
                           ISSUE_DT, EXPIRE_DT, ALERT_DAYS, KEY_STS_CD, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

/** 키 수정·교체 (만료일이 바뀌면 알림 기록을 지움) — keyNm, loginIdEnc, secretEnc, secretTail, envVarNm, usePlaceCn, issueDt, expireDt ×2, alertDays, keyStsCd, rotateYn, 관리자ID, siteKeyId */
export const Query_W_Dawon_SYS_SIT_MNG_520000_000008 = `
  UPDATE TB_SITE_KEY
     SET KEY_NM = ?, LOGIN_ID_ENC = ?, SECRET_ENC = ?, SECRET_TAIL = ?, ENV_VAR_NM = ?, USE_PLACE_CN = ?, ISSUE_DT = ?,
         LAST_ALERT_DT = CASE WHEN EXPIRE_DT <=> ? THEN LAST_ALERT_DT ELSE NULL END,
         EXPIRE_DT = ?, ALERT_DAYS = ?, KEY_STS_CD = ?,
         LAST_ROTATE_DT = CASE WHEN ? = 'Y' THEN NOW() ELSE LAST_ROTATE_DT END,
         MOD_USER_ID = ?, MOD_DT = CURRENT_TIMESTAMP
   WHERE SITE_KEY_ID = ?`;

/** 키 잠금 조회 (암호문 포함, FOR UPDATE) — siteKeyId */
export const Query_W_Dawon_SYS_SIT_MNG_520000_000009 = `
  SELECT K.SITE_KEY_ID AS siteKeyId, K.SITE_ID AS siteId, K.KEY_TYPE_CD AS keyTypeCd, K.LOGIN_ID_ENC AS loginIdEnc, K.SECRET_ENC AS secretEnc,
         K.SECRET_TAIL AS secretTail, K.MOD_DT AS modDt
    FROM TB_SITE_KEY K
    JOIN TB_SITE S ON S.SITE_ID = K.SITE_ID AND S.DEL_YN = 'N'
   WHERE K.SITE_KEY_ID = ? AND K.DEL_YN = 'N'
     FOR UPDATE`;

/** 키 폐기 (한 개 또는 사이트의 모든 키, 논리 삭제) — 관리자ID, siteId, siteKeyId ×2 */
export const Query_W_Dawon_SYS_SIT_MNG_520000_000010 = `
  UPDATE TB_SITE_KEY SET DEL_YN = 'Y', KEY_STS_CD = 'REVOKED', MOD_USER_ID = ?
   WHERE SITE_ID = ? AND (? IS NULL OR SITE_KEY_ID = ?) AND DEL_YN = 'N'`;

/** 이력 등록 — siteLogId, siteKeyId, siteId, logTypeCd, reasonCn, ipEnc, ipHash, 관리자ID ×2 */
export const Query_W_Dawon_SYS_SIT_MNG_520000_000011 = `
  INSERT INTO TB_SITE_KEY_LOG (SITE_LOG_ID, SITE_KEY_ID, SITE_ID, LOG_TYPE_CD, REASON_CN, ACCESS_IP_ENC, ACCESS_IP_HASH, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`;

/** 이력 목록 (폐기한 키·삭제한 사이트 포함, 전체 건수, 페이징) — siteId ×2, siteKeyId ×2, logTypeCd ×2, fromDt, toDt, size, offset */
export const Query_W_Dawon_SYS_SIT_MNG_520000_000012 = `
  SELECT L.SITE_LOG_ID AS siteLogId, S.SITE_NM AS siteNm, K.KEY_NM AS keyNm, L.LOG_TYPE_CD AS logTypeCd, L.REASON_CN AS reasonCn,
         U.USER_NM AS regUserNm, L.ACCESS_IP_ENC AS ipEnc, L.REG_DT AS regDt, COUNT(*) OVER () AS totalCnt
    FROM TB_SITE_KEY_LOG L
    JOIN TB_SITE S ON S.SITE_ID = L.SITE_ID
    LEFT JOIN TB_SITE_KEY K ON K.SITE_KEY_ID = L.SITE_KEY_ID
    LEFT JOIN TB_USER U ON U.USER_ID = L.REG_USER_ID
   WHERE (? IS NULL OR L.SITE_ID = ?)
     AND (? IS NULL OR L.SITE_KEY_ID = ?)
     AND (? IS NULL OR L.LOG_TYPE_CD = ?)
     AND L.REG_DT >= ? AND L.REG_DT < DATE_ADD(?, INTERVAL 1 DAY)
   ORDER BY L.SITE_LOG_ID DESC
   LIMIT ? OFFSET ?`;

/** 만료 임박·만료 키 목록 (기준 일수 안) — days */
export const Query_W_Dawon_SYS_SIT_MNG_520000_000013 = `
  SELECT K.SITE_KEY_ID AS siteKeyId, K.SITE_ID AS siteId, S.SITE_NM AS siteNm, K.KEY_NM AS keyNm, DATE_FORMAT(K.EXPIRE_DT, '%Y-%m-%d') AS expireDt,
         CEIL(TIMESTAMPDIFF(MINUTE, NOW(), K.EXPIRE_DT) / 1440) AS remainDays,
         CASE WHEN K.EXPIRE_DT <= NOW() THEN 'EXPIRED' ELSE K.KEY_STS_CD END AS keyStsCd, U.USER_NM AS mgrUserNm
    FROM TB_SITE_KEY K
    JOIN TB_SITE S ON S.SITE_ID = K.SITE_ID AND S.DEL_YN = 'N'
    LEFT JOIN TB_USER U ON U.USER_ID = S.MGR_USER_ID
   WHERE K.DEL_YN = 'N' AND K.EXPIRE_DT <= DATE_ADD(NOW(), INTERVAL ? DAY)
   ORDER BY K.EXPIRE_DT
   LIMIT 200`;

/** 본인 비밀번호 확인용 잠금 조회 (응답에 넣지 않음, FOR UPDATE) — 관리자ID */
export const Query_W_Dawon_SYS_SIT_MNG_520000_000014 = `
  SELECT USER_ID AS userId, PWD_HASH AS pwdHash, LOGIN_FAIL_CNT AS loginFailCnt, TIMESTAMPDIFF(SECOND, NOW(), LOCK_UNTIL_DT) AS lockRemainSec
    FROM TB_USER
   WHERE USER_ID = ? AND DEL_YN = 'N'
     FOR UPDATE`;

/** 비밀번호 확인 실패 횟수·잠금 (로그인과 함께 셈, 5회면 10분) — 관리자ID ×2 */
export const Query_W_Dawon_SYS_SIT_MNG_520000_000015 = `
  UPDATE TB_USER
     SET LOCK_UNTIL_DT  = CASE WHEN LOGIN_FAIL_CNT + 1 >= 5 THEN DATE_ADD(NOW(), INTERVAL 10 MINUTE) ELSE NULL END,
         LOGIN_FAIL_CNT = CASE WHEN LOGIN_FAIL_CNT + 1 >= 5 THEN 0 ELSE LOGIN_FAIL_CNT + 1 END,
         MOD_USER_ID    = ?
   WHERE USER_ID = ?`;

/** 사이트 한 건 (잠금, FOR UPDATE) — siteId */
export const Query_W_Dawon_SYS_SIT_MNG_520000_000016 = `
  SELECT SITE_ID AS siteId, SITE_OWNER_CD AS siteOwnerCd, PLATFORM_NM AS platformNm, SITE_TYPE_CD AS siteTypeCd, SITE_NM AS siteNm,
         SITE_URL AS siteUrl, MGR_USER_ID AS mgrUserId, MEMO_CN AS memoCn, USE_YN AS useYn, MOD_DT AS modDt
    FROM TB_SITE
   WHERE SITE_ID = ? AND DEL_YN = 'N'
     FOR UPDATE`;

/** 담당자로 고를 직원 목록 */
export const Query_W_Dawon_SYS_SIT_MNG_520000_000017 = `
  SELECT USER_ID AS userId, USER_NM AS userNm
    FROM TB_USER
   WHERE USER_TYPE_CD = 'STAFF' AND USER_STS_CD = 'ACTIVE' AND DEL_YN = 'N'
   ORDER BY USER_NM, USER_ID`;

/** 플랫폼 이름 목록 (소유가 서비스 플랫폼일 때 고름) */
export const Query_W_Dawon_SYS_SIT_MNG_520000_000018 = `
  SELECT PLATFORM_NM AS platformNm FROM TB_HOM_PLATFORM WHERE DEL_YN = 'N'
   UNION
  SELECT PLATFORM_NM FROM TB_SITE WHERE DEL_YN = 'N' AND PLATFORM_NM IS NOT NULL
   ORDER BY platformNm`;
