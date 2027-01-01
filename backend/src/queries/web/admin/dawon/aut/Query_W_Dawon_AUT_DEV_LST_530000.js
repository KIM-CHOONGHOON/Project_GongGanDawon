// Query_W_Dawon_AUT_DEV_LST_530000 — 회원 기기 조회·강제 로그아웃 (WEB 관리자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_AUT_DEV_LST_530000 (회원 기기 조회·강제 로그아웃).md §2 · 2027-01-01 작성 (D-66)
// Refresh 해시와 푸시 토큰은 조회하지 않습니다.

// like ×2, emailHash ×2, mobileHash ×2
const WHERE = `
   WHERE U.DEL_YN = 'N'
     AND (? IS NULL OR U.USER_NM LIKE ?)
     AND (? IS NULL OR U.EMAIL_HASH = ?)
     AND (? IS NULL OR U.MOBILE_HASH = ?)`;

/** 회원 검색 (이름 부분·해시 일치, 로그인 중인 기기 수, 페이징) — 조건 6개, size, offset */
export const Query_W_Dawon_AUT_DEV_LST_530000_000001 = `
  SELECT U.USER_ID AS userId, U.USER_NM AS userNm, U.EMAIL_ENC AS emailEnc, U.USER_STS_CD AS userStsCd, U.LAST_LOGIN_DT AS lastLoginDt,
         (SELECT COUNT(*) FROM TB_USER_SESSION S
           WHERE S.USER_ID = U.USER_ID AND S.SESSION_STS_CD = 'ACTIVE' AND S.REFRESH_EXPIRE_DT > NOW()) AS activeSessionCnt
    FROM TB_USER U${WHERE}
   ORDER BY activeSessionCnt DESC, U.LAST_LOGIN_DT DESC, U.USER_ID DESC
   LIMIT ? OFFSET ?`;

/** 회원 건수 — 조건 6개 */
export const Query_W_Dawon_AUT_DEV_LST_530000_000002 = `
  SELECT COUNT(*) AS totalCnt FROM TB_USER U${WHERE}`;

/** 회원 기기 목록 (로그인 중 + 최근 30일 안에 끝난 것) — userId */
export const Query_W_Dawon_AUT_DEV_LST_530000_000003 = `
  SELECT X.*
    FROM (SELECT SESSION_ID AS sessionId, DEVICE_TYPE_CD AS deviceTypeCd, DEVICE_NM AS deviceNm, OS_NM AS osNm, APP_VER AS appVer, LOGIN_DT AS loginDt,
                 LAST_USE_DT AS lastUseDt, LAST_IP_ENC AS ipEnc, COALESCE(END_DT, CASE WHEN REFRESH_EXPIRE_DT <= NOW() THEN REFRESH_EXPIRE_DT END) AS endDt,
                 CASE WHEN SESSION_STS_CD = 'ACTIVE' AND REFRESH_EXPIRE_DT <= NOW() THEN 'EXPIRED' ELSE SESSION_STS_CD END AS sessionStsCd
            FROM TB_USER_SESSION
           WHERE USER_ID = ?) X
   WHERE X.sessionStsCd = 'ACTIVE' OR X.endDt >= DATE_SUB(NOW(), INTERVAL 30 DAY)
   ORDER BY (X.sessionStsCd = 'ACTIVE') DESC, X.lastUseDt DESC
   LIMIT 50`;

/** 대상 기기 잠금 조회 (그 회원의 것만, FOR UPDATE) — userId, sessionIds(쉼표로 이은 글) */
export const Query_W_Dawon_AUT_DEV_LST_530000_000004 = `
  SELECT SESSION_ID AS sessionId, SESSION_STS_CD AS sessionStsCd
    FROM TB_USER_SESSION
   WHERE USER_ID = ? AND FIND_IN_SET(SESSION_ID, ?) > 0
     FOR UPDATE`;

/** 강제 로그아웃 (REVOKED, 푸시 토큰 삭제) — endReason, 관리자ID, userId, sessionIds(쉼표로 이은 글) */
export const Query_W_Dawon_AUT_DEV_LST_530000_000005 = `
  UPDATE TB_USER_SESSION
     SET SESSION_STS_CD = 'REVOKED', END_DT = NOW(), END_REASON = ?, PUSH_TOKEN = NULL, MOD_USER_ID = ?
   WHERE USER_ID = ? AND FIND_IN_SET(SESSION_ID, ?) > 0 AND SESSION_STS_CD = 'ACTIVE'`;

/** 대상 알림 등록 (사유) — noticeId, rcvUserId, title, cn, 관리자ID ×2 */
export const Query_W_Dawon_AUT_DEV_LST_530000_000006 = `
  INSERT INTO TB_NOTICE_MSG (NOTICE_ID, RCV_USER_ID, NOTICE_TYPE_CD, NOTICE_TITLE, NOTICE_CN, LINK_PGM_ID, READ_YN, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, 'AUTH', ?, ?, 'W_Dawon_AUT_DEV_LST_030000', 'N', ?, ?)`;
