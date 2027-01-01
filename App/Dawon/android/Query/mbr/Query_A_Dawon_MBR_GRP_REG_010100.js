// Query_A_Dawon_MBR_GRP_REG_010100 — 회원 및 그룹 등록 (안드로이드, 2027-01-01 D-72)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_MBR_GRP_REG_010100 (회원 및 그룹 등록).md §2 · 2027-01-01 작성 (D-64)
// Query ID 1개 = SQL 1개, Placeholder 바인딩만 씁니다. 여러 회원은 쉼표로 이은 문자열을 FIND_IN_SET 으로 받습니다.
// _000002(회원 등록)는 2026-12-20 폐지했습니다.

/** 회원 조회 (번호 찾기를 허용한 MOBILE_HASH·EMAIL_HASH·FRIEND_CD 일치, ACTIVE) — mobileHash, emailHash, friendCd (안 쓰는 값은 NULL) */
export const Query_A_Dawon_MBR_GRP_REG_010100_000001 = `
  SELECT U.USER_ID AS userId, U.USER_NM AS userNm, NULLIF(U.NICK_NM, '') AS nickNm
    FROM TB_USER U
   WHERE U.USER_STS_CD = 'ACTIVE'
     AND U.DEL_YN = 'N'
     AND ((U.MOBILE_HASH = ? AND U.PHONE_SEARCH_YN = 'Y') OR U.EMAIL_HASH = ? OR U.FRIEND_CD = ?)
   LIMIT 1`;

/** 그룹-회원 등록 (거절·취소·나간 행은 다시 씀) — grpId, userId, grpNm, grpTypeCd, grpDesc, grpRoleCd, mbrAliasNm, joinStsCd, joinStsCd, regUserId, modUserId */
export const Query_A_Dawon_MBR_GRP_REG_010100_000003 = `
  INSERT INTO TB_MEMBER_GROUP (GRP_ID, USER_ID, GRP_NM, GRP_TYPE_CD, GRP_DESC, GRP_ROLE_CD, MBR_ALIAS_NM,
                               JOIN_STS_CD, ACCEPT_DT, DEL_YN, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, IF(? = 'ACCEPTED', NOW(), NULL), 'N', ?, ?)
  ON DUPLICATE KEY UPDATE
         GRP_NM       = VALUES(GRP_NM),
         GRP_TYPE_CD  = VALUES(GRP_TYPE_CD),
         GRP_DESC     = VALUES(GRP_DESC),
         GRP_ROLE_CD  = VALUES(GRP_ROLE_CD),
         MBR_ALIAS_NM = VALUES(MBR_ALIAS_NM),
         JOIN_STS_CD  = VALUES(JOIN_STS_CD),
         ACCEPT_DT    = VALUES(ACCEPT_DT),
         DEL_YN       = 'N',
         MOD_USER_ID  = VALUES(MOD_USER_ID),
         MOD_DT       = CURRENT_TIMESTAMP`;

/** 그룹 전체 행 잠금 조회 (권한·기존 회원·거절 30일 확인, FOR UPDATE) — grpId */
export const Query_A_Dawon_MBR_GRP_REG_010100_000004 = `
  SELECT USER_ID     AS userId,
         GRP_NM      AS grpNm,
         GRP_TYPE_CD AS grpTypeCd,
         GRP_DESC    AS grpDesc,
         GRP_ROLE_CD AS grpRoleCd,
         JOIN_STS_CD AS joinStsCd,
         DEL_YN      AS delYn,
         MOD_DT > DATE_SUB(NOW(), INTERVAL 30 DAY) AS in30dYn
    FROM TB_MEMBER_GROUP
   WHERE GRP_ID = ?
   ORDER BY USER_ID
     FOR UPDATE`;

/** 대상 회원 알림 등록 (그룹 가입 요청) — noticeId, rcvUserId, noticeTitle, noticeCn, linkPgmId, regUserId, modUserId */
export const Query_A_Dawon_MBR_GRP_REG_010100_000005 = `
  INSERT INTO TB_NOTICE_MSG (NOTICE_ID, RCV_USER_ID, NOTICE_TYPE_CD, NOTICE_TITLE, NOTICE_CN, LINK_PGM_ID, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, 'SYSTEM', ?, ?, ?, ?, ?)`;

/** 추가할 수 있는 내 친구 — userId */
export const Query_A_Dawon_MBR_GRP_REG_010100_000006 = `
  SELECT F.FRIEND_USER_ID AS userId,
         COALESCE(NULLIF(F.FRIEND_NICK_NM, ''), NULLIF(U.NICK_NM, ''), U.USER_NM) AS dispNm
    FROM TB_USER_FRIEND F
    JOIN TB_USER_FRIEND B ON B.USER_ID = F.FRIEND_USER_ID AND B.FRIEND_USER_ID = F.USER_ID AND B.DEL_YN = 'N'
                         AND B.FRIEND_STS_CD IN ('ACCEPTED', 'BLOCKED')
    JOIN TB_USER U ON U.USER_ID = F.FRIEND_USER_ID AND U.USER_STS_CD = 'ACTIVE' AND U.DEL_YN = 'N'
   WHERE F.USER_ID = ?
     AND F.FRIEND_STS_CD = 'ACCEPTED'
     AND F.DEL_YN = 'N'
   ORDER BY F.FAVORITE_YN DESC, dispNm
   LIMIT 1000`;

/** 그룹 정보 수정 (같은 GRP_ID 전체 행) — grpNm, grpTypeCd, grpDesc, grpId. 수정 시각과 수정자는 바꾸지 않음(거절 30일·요청한 사람 기준) */
export const Query_A_Dawon_MBR_GRP_REG_010100_000007 = `
  UPDATE TB_MEMBER_GROUP
     SET GRP_NM = ?, GRP_TYPE_CD = ?, GRP_DESC = ?, MOD_DT = MOD_DT
   WHERE GRP_ID = ?`;

/** 추가할 회원의 상태와 나와의 관계 — userId, userId, 회원 목록(쉼표 문자열) */
export const Query_A_Dawon_MBR_GRP_REG_010100_000008 = `
  SELECT U.USER_ID AS userId, F.FRIEND_STS_CD AS myStsCd, B.FRIEND_STS_CD AS peerStsCd
    FROM TB_USER U
    LEFT JOIN TB_USER_FRIEND F ON F.USER_ID = ? AND F.FRIEND_USER_ID = U.USER_ID AND F.DEL_YN = 'N'
    LEFT JOIN TB_USER_FRIEND B ON B.USER_ID = U.USER_ID AND B.FRIEND_USER_ID = ? AND B.DEL_YN = 'N'
   WHERE FIND_IN_SET(U.USER_ID, ?) > 0
     AND U.USER_STS_CD = 'ACTIVE'
     AND U.DEL_YN = 'N'`;

/** 내 표시 이름과 친구 요청 제한 (알림 글, 친구가 아닌 회원 초대 확인) — userId */
export const Query_A_Dawon_MBR_GRP_REG_010100_000009 = `
  SELECT COALESCE(NULLIF(NICK_NM, ''), USER_NM) AS dispNm, CASE WHEN FRIEND_REQ_LIMIT_DT > NOW() THEN FRIEND_REQ_LIMIT_DT END AS limitDt
    FROM TB_USER
   WHERE USER_ID = ?`;
