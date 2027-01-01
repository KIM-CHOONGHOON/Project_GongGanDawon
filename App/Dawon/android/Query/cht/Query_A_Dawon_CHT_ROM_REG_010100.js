// Query_A_Dawon_CHT_ROM_REG_010100 — 1대1 및 N대N 대화방 개설 (안드로이드, 2027-01-01 D-72)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_CHT_ROM_REG_010100 (1대1 및 N대N 대화방 개설).md §2
// Query ID 1개 = SQL 1개, Placeholder 바인딩만 씁니다. 여러 회원 목록은 쉼표로 이은 문자열 하나를 FIND_IN_SET 으로 받습니다.
// 직원 상담방(STAFF, D-32)은 공간다원 직원만 열고 친구 조건을 보지 않습니다.

/** 1:1 기존 방 조회 (DIRECT_KEY) — directKey */
export const Query_A_Dawon_CHT_ROM_REG_010100_000001 = `
  SELECT ROOM_ID AS roomId, DEL_YN AS delYn
    FROM TB_CHAT_ROOM
   WHERE DIRECT_KEY = ?
     FOR UPDATE`;

/** 대화방 등록 — roomId, roomTypeCd, roomNm, directKey, grpId, regUserId, modUserId */
export const Query_A_Dawon_CHT_ROM_REG_010100_000002 = `
  INSERT INTO TB_CHAT_ROOM (ROOM_ID, ROOM_TYPE_CD, ROOM_NM, DIRECT_KEY, GRP_ID, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, ?, ?, ?, ?, ?)`;

/**
 * 참여자 등록 — 이미 있으면(퇴장 회원) 다시 입장시키고, 대화명이 오면 바꿉니다
 * roomId, userId, roomRoleCd, roomNickNm(NULL 가능), regUserId, modUserId
 */
export const Query_A_Dawon_CHT_ROM_REG_010100_000003 = `
  INSERT INTO TB_CHAT_ROOM_MBR (ROOM_ID, USER_ID, ROOM_ROLE_CD, ROOM_NICK_NM, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, ?, ?, ?, ?)
  ON DUPLICATE KEY UPDATE
     JOIN_DT      = IF(LEAVE_YN = 'Y', NOW(), JOIN_DT),
     LEAVE_YN     = 'N',
     LEAVE_DT     = NULL,
     ROOM_NICK_NM = COALESCE(VALUES(ROOM_NICK_NM), ROOM_NICK_NM),
     MOD_USER_ID  = VALUES(MOD_USER_ID)`;

/** 그룹 회원 조회 (가입 수락 회원만, 내 행 ACCEPTED 확인) — grpId */
export const Query_A_Dawon_CHT_ROM_REG_010100_000004 = `
  SELECT G.USER_ID AS userId,
         G.GRP_NM  AS grpNm,
         G.GRP_ROLE_CD AS grpRoleCd
    FROM TB_MEMBER_GROUP G
    JOIN TB_USER U
      ON U.USER_ID = G.USER_ID
     AND U.USER_STS_CD = 'ACTIVE'
     AND U.DEL_YN = 'N'
   WHERE G.GRP_ID = ?
     AND G.DEL_YN = 'N'
     AND G.JOIN_STS_CD = 'ACCEPTED'`;

/** 개설 시스템 메시지 등록 — msgId, roomId, sendUserId, msgCn, regUserId, modUserId */
export const Query_A_Dawon_CHT_ROM_REG_010100_000005 = `
  INSERT INTO TB_CHAT_MSG (MSG_ID, ROOM_ID, SEND_USER_ID, MSG_TYPE_CD, MSG_CN, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, ?, 'SYSTEM', ?, ?, ?)`;

/** 대화방 최근 메시지 갱신 — lastMsgId, modUserId, roomId */
export const Query_A_Dawon_CHT_ROM_REG_010100_000006 = `
  UPDATE TB_CHAT_ROOM
     SET LAST_MSG_ID = ?,
         LAST_MSG_DT = NOW(),
         MOD_USER_ID = ?
   WHERE ROOM_ID = ?`;

/** 친구 여부 확인 (두 행 ACCEPTED, 차단 제외) — userId, 대상 회원 목록(쉼표 문자열) */
export const Query_A_Dawon_CHT_ROM_REG_010100_000007 = `
  SELECT F.FRIEND_USER_ID AS friendUserId
    FROM TB_USER_FRIEND F
    JOIN TB_USER_FRIEND B
      ON B.USER_ID = F.FRIEND_USER_ID
     AND B.FRIEND_USER_ID = F.USER_ID
     AND B.FRIEND_STS_CD = 'ACCEPTED'
     AND B.DEL_YN = 'N'
   WHERE F.USER_ID = ?
     AND F.FRIEND_STS_CD = 'ACCEPTED'
     AND F.DEL_YN = 'N'
     AND FIND_IN_SET(F.FRIEND_USER_ID, ?) > 0`;

/**
 * 직원 회원 검색 (D-32) — 이름·대화명 부분 일치, 이메일·휴대전화는 해시 전체 일치. ACTIVE 회원, 나 제외, 최대 30명
 * userId, likeKw ×3(NULL 가능), emailHash ×2(NULL 가능), mobileHash ×2(NULL 가능)
 */
export const Query_A_Dawon_CHT_ROM_REG_010100_000008 = `
  SELECT U.USER_ID      AS userId,
         U.USER_NM      AS userNm,
         U.NICK_NM      AS nickNm,
         U.USER_TYPE_CD AS userTypeCd,
         U.EMAIL_ENC    AS emailEnc
    FROM TB_USER U
   WHERE U.USER_ID <> ?
     AND U.USER_STS_CD = 'ACTIVE'
     AND U.DEL_YN = 'N'
     AND ((? IS NOT NULL AND (U.USER_NM LIKE ? OR U.NICK_NM LIKE ?))
       OR (? IS NOT NULL AND U.EMAIL_HASH = ?)
       OR (? IS NOT NULL AND U.MOBILE_HASH = ?))
   ORDER BY U.USER_NM, U.USER_ID
   LIMIT 30`;

/** 친구 후보 목록 (D-32) — 두 행 ACCEPTED 친구, 즐겨찾기 먼저. userId */
export const Query_A_Dawon_CHT_ROM_REG_010100_000009 = `
  SELECT U.USER_ID AS userId,
         COALESCE(NULLIF(F.FRIEND_NICK_NM, ''), NULLIF(U.NICK_NM, ''), U.USER_NM) AS dispNm,
         F.FAVORITE_YN AS favoriteYn
    FROM TB_USER_FRIEND F
    JOIN TB_USER_FRIEND B
      ON B.USER_ID = F.FRIEND_USER_ID
     AND B.FRIEND_USER_ID = F.USER_ID
     AND B.FRIEND_STS_CD = 'ACCEPTED'
     AND B.DEL_YN = 'N'
    JOIN TB_USER U
      ON U.USER_ID = F.FRIEND_USER_ID
     AND U.USER_STS_CD = 'ACTIVE'
     AND U.DEL_YN = 'N'
   WHERE F.USER_ID = ?
     AND F.FRIEND_STS_CD = 'ACCEPTED'
     AND F.DEL_YN = 'N'
     AND F.HIDE_YN = 'N'
   ORDER BY F.FAVORITE_YN DESC, dispNm
   LIMIT 500`;

/** 기존 직원 상담 1:1 방 조회 (D-32) — 방 이름 없는 STAFF 방 중 참여 행이 나와 상대 둘뿐인 방. userId, targetUserId */
export const Query_A_Dawon_CHT_ROM_REG_010100_000010 = `
  SELECT R.ROOM_ID AS roomId
    FROM TB_CHAT_ROOM R
   WHERE R.ROOM_TYPE_CD = 'STAFF'
     AND R.ROOM_NM IS NULL
     AND R.DEL_YN = 'N'
     AND EXISTS (SELECT 1 FROM TB_CHAT_ROOM_MBR A WHERE A.ROOM_ID = R.ROOM_ID AND A.USER_ID = ?)
     AND EXISTS (SELECT 1 FROM TB_CHAT_ROOM_MBR B WHERE B.ROOM_ID = R.ROOM_ID AND B.USER_ID = ?)
     AND (SELECT COUNT(*) FROM TB_CHAT_ROOM_MBR C WHERE C.ROOM_ID = R.ROOM_ID) = 2
   ORDER BY COALESCE(R.LAST_MSG_DT, R.REG_DT) DESC
   LIMIT 1
     FOR UPDATE`;

/** 대상·본인 회원 확인 (D-32) — ACTIVE 회원의 표시 이름·구분. 회원 목록(쉼표 문자열) */
export const Query_A_Dawon_CHT_ROM_REG_010100_000011 = `
  SELECT U.USER_ID      AS userId,
         COALESCE(NULLIF(U.NICK_NM, ''), U.USER_NM) AS dispNm,
         U.USER_TYPE_CD AS userTypeCd
    FROM TB_USER U
   WHERE FIND_IN_SET(U.USER_ID, ?) > 0
     AND U.USER_STS_CD = 'ACTIVE'
     AND U.DEL_YN = 'N'`;
