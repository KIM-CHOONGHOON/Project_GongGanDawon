// Query_W_Dawon_MBR_FRD_REG_530100 — 친구 요청 제한 관리 (WEB 관리자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_MBR_FRD_REG_530100 (친구 요청 제한 관리).md §2 · 2027-01-01 작성 (D-68)
// 친구 목록·비밀번호·검색 해시는 조회하지 않고 건수만 셉니다.

// like ×2, emailHash ×2, mobileHash ×2, limitYn
const WHERE = `
   WHERE U.DEL_YN = 'N' AND (? IS NULL OR U.USER_NM LIKE ?) AND (? IS NULL OR U.EMAIL_HASH = ?) AND (? IS NULL OR U.MOBILE_HASH = ?) AND (? = 'N' OR U.FRIEND_REQ_LIMIT_DT > NOW())`;

/** 제한 대상 목록 (이름 부분·이메일/휴대전화 해시 일치·제한 중, 7일 요청 수·받은 신고 수, 페이징) — 조건 7개, size, offset */
export const Query_W_Dawon_MBR_FRD_REG_530100_000001 = `
  SELECT U.USER_ID AS userId, U.USER_NM AS userNm, U.EMAIL_ENC AS emailEnc, CASE WHEN U.FRIEND_REQ_LIMIT_DT > NOW() THEN U.FRIEND_REQ_LIMIT_DT END AS friendReqLimitDt,
         (SELECT COUNT(*) FROM TB_USER_FRIEND F WHERE F.USER_ID = U.USER_ID AND F.FRIEND_SRC_CD <> 'INVITE' AND F.REQ_DT >= DATE_SUB(NOW(), INTERVAL 7 DAY)
             AND (F.FRIEND_STS_CD = 'REQUESTED' OR (F.FRIEND_STS_CD = 'ACCEPTED' AND F.REG_USER_ID = F.USER_ID))) AS reqCnt7d,
         (SELECT COUNT(*) FROM TB_USER_REPORT P WHERE P.TARGET_USER_ID = U.USER_ID AND P.DEL_YN = 'N' AND P.REPORT_STS_CD <> 'DISMISSED') AS reportCnt
    FROM TB_USER U${WHERE}
   ORDER BY (U.FRIEND_REQ_LIMIT_DT > NOW()) DESC, reportCnt DESC, reqCnt7d DESC, U.USER_ID DESC
   LIMIT ? OFFSET ?`;

/** 제한 대상 건수 — 조건 7개 */
export const Query_W_Dawon_MBR_FRD_REG_530100_000002 = `
  SELECT COUNT(*) AS totalCnt FROM TB_USER U${WHERE}`;

/** 회원 잠금 조회 (FOR UPDATE) — userId */
export const Query_W_Dawon_MBR_FRD_REG_530100_000003 = `
  SELECT CASE WHEN FRIEND_REQ_LIMIT_DT > NOW() THEN 'Y' ELSE 'N' END AS limitYn FROM TB_USER WHERE USER_ID = ? AND DEL_YN = 'N' FOR UPDATE`;

/** 친구 요청 제한 설정·해제 (FRIEND_REQ_LIMIT_DT) — limitDt(해제는 NULL), 관리자ID, userId */
export const Query_W_Dawon_MBR_FRD_REG_530100_000004 = `
  UPDATE TB_USER SET FRIEND_REQ_LIMIT_DT = ?, MOD_USER_ID = ? WHERE USER_ID = ?`;

/** 대상 알림 등록 (사유·기간) — noticeId, rcvUserId, title, cn, 관리자ID ×2 */
export const Query_W_Dawon_MBR_FRD_REG_530100_000005 = `
  INSERT INTO TB_NOTICE_MSG (NOTICE_ID, RCV_USER_ID, NOTICE_TYPE_CD, NOTICE_TITLE, NOTICE_CN, LINK_PGM_ID, READ_YN, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, 'FRIEND', ?, ?, 'W_Dawon_MBR_FRD_LST_030000', 'N', ?, ?)`;
