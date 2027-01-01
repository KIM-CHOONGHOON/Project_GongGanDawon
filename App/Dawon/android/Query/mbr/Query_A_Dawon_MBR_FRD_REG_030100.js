// Query_A_Dawon_MBR_FRD_REG_030100 — 친구 찾기·요청 (안드로이드, 2027-01-01 D-72)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_MBR_FRD_REG_030100 (친구 찾기·요청).md §2 · 2027-01-01 작성 (D-64)
// Query ID 1개 = SQL 1개, Placeholder 바인딩만 씁니다. 회원 찾기는 해시·코드 전체 일치만 합니다(부분 검색 없음).
// _000004(연락처 일치 회원)는 만들지 않습니다(D-64·D-72: 주소록 권한을 묻지 않음).

const FOUND = `
  SELECT U.USER_ID AS userId, U.USER_NM AS userNm, NULLIF(U.NICK_NM, '') AS nickNm
    FROM TB_USER U
   WHERE U.USER_STS_CD = 'ACTIVE'
     AND U.DEL_YN = 'N'`;

/** 회원 찾기 (MOBILE_HASH, 번호 찾기 허용, ACTIVE) — mobileHash */
export const Query_A_Dawon_MBR_FRD_REG_030100_000001 = `${FOUND}
     AND U.PHONE_SEARCH_YN = 'Y'
     AND U.MOBILE_HASH = ?`;

/** 회원 찾기 (EMAIL_HASH, ACTIVE) — emailHash */
export const Query_A_Dawon_MBR_FRD_REG_030100_000002 = `${FOUND}
     AND U.EMAIL_HASH = ?`;

/** 회원 찾기 (FRIEND_CD, ACTIVE) — friendCd */
export const Query_A_Dawon_MBR_FRD_REG_030100_000003 = `${FOUND}
     AND U.FRIEND_CD = ?`;

/** 관계 상태 조회 (내 행·상대 행) — userId, friendUserId, friendUserId, userId */
export const Query_A_Dawon_MBR_FRD_REG_030100_000005 = `
  SELECT USER_ID AS userId, FRIEND_STS_CD AS friendStsCd, FRIEND_NICK_NM AS friendNickNm
    FROM TB_USER_FRIEND
   WHERE ((USER_ID = ? AND FRIEND_USER_ID = ?) OR (USER_ID = ? AND FRIEND_USER_ID = ?))
     AND DEL_YN = 'N'`;

/** 보낸 요청 건수 (당일·답을 기다리는 것) — userId. 취소한 것도 당일 건수에 셉니다 */
export const Query_A_Dawon_MBR_FRD_REG_030100_000006 = `
  SELECT COALESCE(SUM(REQ_DT >= CURDATE()), 0) AS todayCnt,
         COALESCE(SUM(DEL_YN = 'N'), 0)        AS waitCnt
    FROM TB_USER_FRIEND
   WHERE USER_ID = ?
     AND FRIEND_STS_CD = 'REQUESTED'`;

/** 내 표시 이름과 친구 요청 제한 확인 (FRIEND_REQ_LIMIT_DT) — userId */
export const Query_A_Dawon_MBR_FRD_REG_030100_000007 = `
  SELECT COALESCE(NULLIF(NICK_NM, ''), USER_NM) AS dispNm,
         CASE WHEN FRIEND_REQ_LIMIT_DT > NOW() THEN FRIEND_REQ_LIMIT_DT END AS limitDt
    FROM TB_USER
   WHERE USER_ID = ?`;

/** 관계 두 행 잠금 조회 (지운 행 포함, 거절 30일·취소 24시간 경과 여부, FOR UPDATE) — userId, friendUserId, friendUserId, userId */
export const Query_A_Dawon_MBR_FRD_REG_030100_000008 = `
  SELECT USER_ID        AS userId,
         FRIEND_STS_CD  AS friendStsCd,
         DEL_YN         AS delYn,
         MOD_DT <= DATE_SUB(NOW(), INTERVAL 30 DAY) AS over30dYn,
         REQ_DT >  DATE_SUB(NOW(), INTERVAL 24 HOUR) AS req24hYn
    FROM TB_USER_FRIEND
   WHERE (USER_ID = ? AND FRIEND_USER_ID = ?) OR (USER_ID = ? AND FRIEND_USER_ID = ?)
   ORDER BY USER_ID
     FOR UPDATE`;

/** 친구 요청 한 행 등록 (지웠거나 거절한 행은 다시 씀) — userId, friendUserId, friendStsCd, friendSrcCd, reqMsg, regUserId, modUserId */
export const Query_A_Dawon_MBR_FRD_REG_030100_000009 = `
  INSERT INTO TB_USER_FRIEND (USER_ID, FRIEND_USER_ID, FRIEND_STS_CD, FRIEND_SRC_CD, REQ_MSG, REQ_DT, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, ?, ?, ?, NOW(), ?, ?)
  ON DUPLICATE KEY UPDATE
         FRIEND_STS_CD  = VALUES(FRIEND_STS_CD),
         FRIEND_SRC_CD  = VALUES(FRIEND_SRC_CD),
         REQ_MSG        = VALUES(REQ_MSG),
         REQ_DT         = NOW(),
         ACCEPT_DT      = NULL,
         FRIEND_NICK_NM = NULL,
         FAVORITE_YN    = 'N',
         HIDE_YN        = 'N',
         DEL_YN         = 'N',
         MOD_USER_ID    = VALUES(MOD_USER_ID)`;

/** 상대 요청 자동 수락 (두 행 ACCEPTED) — modUserId, userId, friendUserId, friendUserId, userId */
export const Query_A_Dawon_MBR_FRD_REG_030100_000010 = `
  UPDATE TB_USER_FRIEND
     SET FRIEND_STS_CD = 'ACCEPTED',
         ACCEPT_DT = NOW(),
         DEL_YN = 'N',
         MOD_USER_ID = ?
   WHERE (USER_ID = ? AND FRIEND_USER_ID = ?) OR (USER_ID = ? AND FRIEND_USER_ID = ?)`;

/** 알림 등록 (요청 받음·수락) — noticeId, rcvUserId, noticeTitle, noticeCn, linkPgmId, regUserId, modUserId */
export const Query_A_Dawon_MBR_FRD_REG_030100_000011 = `
  INSERT INTO TB_NOTICE_MSG (NOTICE_ID, RCV_USER_ID, NOTICE_TYPE_CD, NOTICE_TITLE, NOTICE_CN, LINK_PGM_ID, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, 'FRIEND', ?, ?, ?, ?, ?)`;

/** 내 친구 코드·번호 찾기 허용 조회 — userId */
export const Query_A_Dawon_MBR_FRD_REG_030100_000012 = `
  SELECT FRIEND_CD AS friendCd, PHONE_SEARCH_YN AS phoneSearchYn FROM TB_USER WHERE USER_ID = ?`;

/** 번호로 찾기 허용 변경 — phoneSearchYn, modUserId, userId */
export const Query_A_Dawon_MBR_FRD_REG_030100_000013 = `
  UPDATE TB_USER SET PHONE_SEARCH_YN = ?, MOD_USER_ID = ? WHERE USER_ID = ?`;

/** 두 회원 잠금 (서로 동시에 요청해도 한 줄로 처리, FOR UPDATE) — userId, targetUserId */
export const Query_A_Dawon_MBR_FRD_REG_030100_000014 = `
  SELECT USER_ID AS userId, USER_STS_CD AS userStsCd, DEL_YN AS delYn
    FROM TB_USER
   WHERE USER_ID IN (?, ?)
   ORDER BY USER_ID
     FOR UPDATE`;

/** 같은 대화방에 함께 있는지 — targetUserId, roomId, userId */
export const Query_A_Dawon_MBR_FRD_REG_030100_000015 = `
  SELECT COUNT(*) AS cnt
    FROM TB_CHAT_ROOM_MBR A
    JOIN TB_CHAT_ROOM_MBR B ON B.ROOM_ID = A.ROOM_ID AND B.USER_ID = ? AND B.LEAVE_YN = 'N'
    JOIN TB_CHAT_ROOM R ON R.ROOM_ID = A.ROOM_ID AND R.DEL_YN = 'N'
   WHERE A.ROOM_ID = ? AND A.USER_ID = ? AND A.LEAVE_YN = 'N'`;

/** 같은 그룹 회원인지 (둘 다 수락) — targetUserId, grpId, userId */
export const Query_A_Dawon_MBR_FRD_REG_030100_000016 = `
  SELECT COUNT(*) AS cnt
    FROM TB_MEMBER_GROUP A
    JOIN TB_MEMBER_GROUP B ON B.GRP_ID = A.GRP_ID AND B.USER_ID = ? AND B.JOIN_STS_CD = 'ACCEPTED' AND B.DEL_YN = 'N'
   WHERE A.GRP_ID = ? AND A.USER_ID = ? AND A.JOIN_STS_CD = 'ACCEPTED' AND A.DEL_YN = 'N'`;
