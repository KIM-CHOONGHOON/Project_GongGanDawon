// Query_W_Dawon_AUT_LGN_DTL_520000 — 로그인 이력 조회·잠금 해제 (WEB 관리자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_AUT_LGN_DTL_520000 (로그인 이력 조회·잠금 해제).md §2 · 2027-01-01 작성 (D-66)
// 비밀번호·검색 해시·Refresh 해시·푸시 토큰은 조회하지 않습니다.

// like ×2, emailHash ×2, mobileHash ×2, lockYn
const WHERE = `
   WHERE DEL_YN = 'N'
     AND (? IS NULL OR USER_NM LIKE ?)
     AND (? IS NULL OR EMAIL_HASH = ?)
     AND (? IS NULL OR MOBILE_HASH = ?)
     AND (? = 'N' OR LOCK_UNTIL_DT > NOW())`;

/** 회원 검색 (이름 부분·이메일/휴대전화 해시 일치, 잠금 여부, 페이징) — 조건 7개, size, offset */
export const Query_W_Dawon_AUT_LGN_DTL_520000_000001 = `
  SELECT USER_ID AS userId, USER_NM AS userNm, EMAIL_ENC AS emailEnc, MOBILE_ENC AS mobileEnc, USER_STS_CD AS userStsCd, LOGIN_FAIL_CNT AS loginFailCnt,
         CASE WHEN LOCK_UNTIL_DT > NOW() THEN LOCK_UNTIL_DT END AS lockUntilDt, LAST_LOGIN_DT AS lastLoginDt
    FROM TB_USER${WHERE}
   ORDER BY (LOCK_UNTIL_DT > NOW()) DESC, LAST_LOGIN_DT DESC, USER_ID DESC
   LIMIT ? OFFSET ?`;

/** 회원 건수 — 조건 7개 */
export const Query_W_Dawon_AUT_LGN_DTL_520000_000002 = `
  SELECT COUNT(*) AS totalCnt FROM TB_USER${WHERE}`;

/** 로그인 이력 (로그인 중 + 최근 90일, 최대 100건) — userId */
export const Query_W_Dawon_AUT_LGN_DTL_520000_000003 = `
  SELECT SESSION_ID AS sessionId, DEVICE_TYPE_CD AS deviceTypeCd, DEVICE_NM AS deviceNm, OS_NM AS osNm, LOGIN_DT AS loginDt, LAST_USE_DT AS lastUseDt,
         LAST_IP_ENC AS ipEnc, END_DT AS endDt, END_REASON AS endReason,
         CASE WHEN SESSION_STS_CD = 'ACTIVE' AND REFRESH_EXPIRE_DT <= NOW() THEN 'EXPIRED' ELSE SESSION_STS_CD END AS sessionStsCd
    FROM TB_USER_SESSION
   WHERE USER_ID = ? AND (SESSION_STS_CD = 'ACTIVE' OR LOGIN_DT >= DATE_SUB(NOW(), INTERVAL 90 DAY))
   ORDER BY LOGIN_DT DESC, SESSION_ID DESC
   LIMIT 100`;

/** 회원 잠금 조회 (FOR UPDATE) — userId */
export const Query_W_Dawon_AUT_LGN_DTL_520000_000004 = `
  SELECT USER_ID AS userId, USER_NM AS userNm, CASE WHEN LOCK_UNTIL_DT > NOW() THEN 'Y' ELSE 'N' END AS lockYn
    FROM TB_USER
   WHERE USER_ID = ? AND DEL_YN = 'N'
     FOR UPDATE`;

/** 로그인 잠금 해제 (실패 0, LOCK_UNTIL_DT NULL) — 관리자ID, userId */
export const Query_W_Dawon_AUT_LGN_DTL_520000_000005 = `
  UPDATE TB_USER SET LOGIN_FAIL_CNT = 0, LOCK_UNTIL_DT = NULL, MOD_USER_ID = ? WHERE USER_ID = ?`;

/** 대상 알림 등록 (사유) — noticeId, rcvUserId, title, cn, 관리자ID ×2 */
export const Query_W_Dawon_AUT_LGN_DTL_520000_000006 = `
  INSERT INTO TB_NOTICE_MSG (NOTICE_ID, RCV_USER_ID, NOTICE_TYPE_CD, NOTICE_TITLE, NOTICE_CN, LINK_PGM_ID, READ_YN, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, 'AUTH', ?, ?, 'W_Dawon_AUT_DEV_LST_030000', 'N', ?, ?)`;
