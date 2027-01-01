// Query_A_Dawon_MBR_FRD_LST_030000 — 친구 목록 (안드로이드, 2027-01-01 D-72)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_MBR_FRD_LST_030000 (친구 목록).md §2 · 2027-01-01 작성 (D-64)
// Query ID 1개 = SQL 1개, Placeholder 바인딩만 씁니다. 모든 조회·변경은 로그인한 회원이 낀 관계만 다룹니다.
// _000002~_000004(탭별 목록)는 _000001 하나로 합쳤습니다. 번호는 다시 쓰지 않습니다.

/** 관계 목록 (내 행 상태별, 상대 행 상태 포함) — userId, friendStsCd */
export const Query_A_Dawon_MBR_FRD_LST_030000_000001 = `
  SELECT F.FRIEND_USER_ID AS friendUserId,
         U.USER_NM        AS userNm,
         NULLIF(U.NICK_NM, '')        AS nickNm,
         NULLIF(F.FRIEND_NICK_NM, '') AS friendNickNm,
         F.FRIEND_STS_CD  AS myStsCd,
         B.FRIEND_STS_CD  AS peerStsCd,
         F.FRIEND_SRC_CD  AS friendSrcCd,
         F.REQ_MSG        AS reqMsg,
         F.REQ_DT         AS reqDt,
         F.ACCEPT_DT      AS acceptDt,
         F.FAVORITE_YN    AS favoriteYn,
         F.HIDE_YN        AS hideYn
    FROM TB_USER_FRIEND F
    JOIN TB_USER U
      ON U.USER_ID = F.FRIEND_USER_ID
     AND U.USER_STS_CD = 'ACTIVE'
     AND U.DEL_YN = 'N'
    LEFT JOIN TB_USER_FRIEND B
      ON B.USER_ID = F.FRIEND_USER_ID
     AND B.FRIEND_USER_ID = F.USER_ID
     AND B.DEL_YN = 'N'
   WHERE F.USER_ID = ?
     AND F.FRIEND_STS_CD = ?
     AND F.DEL_YN = 'N'
   ORDER BY F.REQ_DT DESC
   LIMIT 1000`;

/** 받은 요청 건수 (친구 요청·그룹 가입 요청, 메뉴 배지) — userId, userId */
export const Query_A_Dawon_MBR_FRD_LST_030000_000005 = `
  SELECT (SELECT COUNT(*)
            FROM TB_USER_FRIEND F
            JOIN TB_USER_FRIEND B
              ON B.USER_ID = F.FRIEND_USER_ID AND B.FRIEND_USER_ID = F.USER_ID
             AND B.FRIEND_STS_CD = 'REQUESTED' AND B.DEL_YN = 'N'
            JOIN TB_USER U
              ON U.USER_ID = F.FRIEND_USER_ID AND U.USER_STS_CD = 'ACTIVE' AND U.DEL_YN = 'N'
           WHERE F.USER_ID = ? AND F.FRIEND_STS_CD = 'RECEIVED' AND F.DEL_YN = 'N') AS receivedCnt,
         (SELECT COUNT(*)
            FROM TB_MEMBER_GROUP G
           WHERE G.USER_ID = ? AND G.JOIN_STS_CD = 'REQUESTED' AND G.DEL_YN = 'N') AS groupCnt`;

/** 관계 두 행 잠금 조회 (FOR UPDATE) — userId, friendUserId, friendUserId, userId */
export const Query_A_Dawon_MBR_FRD_LST_030000_000006 = `
  SELECT USER_ID AS userId, FRIEND_STS_CD AS friendStsCd
    FROM TB_USER_FRIEND
   WHERE ((USER_ID = ? AND FRIEND_USER_ID = ?) OR (USER_ID = ? AND FRIEND_USER_ID = ?))
     AND DEL_YN = 'N'
   ORDER BY USER_ID
     FOR UPDATE`;

/** 두 행 수락 (ACCEPTED, 수락일시) — modUserId, userId, friendUserId, friendUserId, userId */
export const Query_A_Dawon_MBR_FRD_LST_030000_000007 = `
  UPDATE TB_USER_FRIEND
     SET FRIEND_STS_CD = 'ACCEPTED',
         ACCEPT_DT = NOW(),
         MOD_USER_ID = ?
   WHERE (USER_ID = ? AND FRIEND_USER_ID = ?) OR (USER_ID = ? AND FRIEND_USER_ID = ?)`;

/** 내 행 상태 갱신 (거절·차단) — friendStsCd, modUserId, userId, friendUserId */
export const Query_A_Dawon_MBR_FRD_LST_030000_000008 = `
  UPDATE TB_USER_FRIEND
     SET FRIEND_STS_CD = ?,
         MOD_USER_ID = ?,
         MOD_DT = CURRENT_TIMESTAMP
   WHERE USER_ID = ? AND FRIEND_USER_ID = ?`;

/** 한 행 논리 삭제 (요청 취소·친구 삭제·차단 해제) — modUserId, userId, friendUserId */
export const Query_A_Dawon_MBR_FRD_LST_030000_000009 = `
  UPDATE TB_USER_FRIEND
     SET DEL_YN = 'Y',
         MOD_USER_ID = ?
   WHERE USER_ID = ? AND FRIEND_USER_ID = ?`;

/** 내 행 설정 갱신 (별명·즐겨찾기·숨김) — friendNickNm, favoriteYn, hideYn, modUserId, userId, friendUserId */
export const Query_A_Dawon_MBR_FRD_LST_030000_000010 = `
  UPDATE TB_USER_FRIEND
     SET FRIEND_NICK_NM = ?,
         FAVORITE_YN = ?,
         HIDE_YN = ?,
         MOD_USER_ID = ?
   WHERE USER_ID = ? AND FRIEND_USER_ID = ? AND DEL_YN = 'N'`;

/** 신고 등록 — reportId, reporterUserId, targetUserId, reportReasonCd, reportCn, regUserId, modUserId */
export const Query_A_Dawon_MBR_FRD_LST_030000_000011 = `
  INSERT INTO TB_USER_REPORT (REPORT_ID, REPORTER_USER_ID, TARGET_USER_ID, REPORT_REASON_CD, REPORT_CN, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, ?, ?, ?, ?, ?)`;

/** 알림 등록 (친구 수락 안내) — noticeId, rcvUserId, noticeTitle, linkPgmId, regUserId, modUserId */
export const Query_A_Dawon_MBR_FRD_LST_030000_000012 = `
  INSERT INTO TB_NOTICE_MSG (NOTICE_ID, RCV_USER_ID, NOTICE_TYPE_CD, NOTICE_TITLE, LINK_PGM_ID, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, 'FRIEND', ?, ?, ?, ?)`;

/** 신고 중복·당일 건수 확인 (같은 대상 24시간) — targetUserId, reporterUserId */
export const Query_A_Dawon_MBR_FRD_LST_030000_000013 = `
  SELECT COALESCE(SUM(TARGET_USER_ID = ? AND REG_DT > DATE_SUB(NOW(), INTERVAL 24 HOUR)), 0) AS sameCnt,
         COALESCE(SUM(REG_DT >= CURDATE()), 0) AS todayCnt
    FROM TB_USER_REPORT
   WHERE REPORTER_USER_ID = ?
     AND REG_DT > DATE_SUB(NOW(), INTERVAL 2 DAY)`;

/** 신고 접수 알림을 받을 직원 관리자 (신고한 사람과 신고당한 사람 제외) — reporterUserId, targetUserId */
export const Query_A_Dawon_MBR_FRD_LST_030000_000015 = `
  SELECT USER_ID AS userId
    FROM TB_USER
   WHERE USER_ROLE_CD = 'ADMIN' AND USER_TYPE_CD = 'STAFF' AND USER_STS_CD = 'ACTIVE' AND DEL_YN = 'N' AND USER_ID NOT IN (?, ?)`;

/** 내 행 잠금과 표시 이름 (같은 회원의 신고·수락을 한 줄로 세움, FOR UPDATE) — userId */
export const Query_A_Dawon_MBR_FRD_LST_030000_000014 = `
  SELECT COALESCE(NULLIF(NICK_NM, ''), USER_NM) AS dispNm
    FROM TB_USER
   WHERE USER_ID = ?
     FOR UPDATE`;
