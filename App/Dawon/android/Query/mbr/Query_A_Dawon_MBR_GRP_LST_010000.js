// Query_A_Dawon_MBR_GRP_LST_010000 — 회원 그룹 목록 (안드로이드, 2027-01-01 D-72)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_MBR_GRP_LST_010000 (회원 그룹 목록).md §2 · 2027-01-01 작성 (D-64)
// Query ID 1개 = SQL 1개, Placeholder 바인딩만 씁니다. 로그인한 회원이 수락한 그룹만 다룹니다.

/** 내 그룹 목록 (내 행 ACCEPTED, 수락 회원 수·수락 대기 수) — userId */
export const Query_A_Dawon_MBR_GRP_LST_010000_000001 = `
  SELECT ME.GRP_ID      AS grpId,
         ME.GRP_NM      AS grpNm,
         ME.GRP_TYPE_CD AS grpTypeCd,
         ME.GRP_DESC    AS grpDesc,
         ME.GRP_ROLE_CD AS myRoleCd,
         SUM(G.JOIN_STS_CD = 'ACCEPTED')  AS mbrCnt,
         SUM(G.JOIN_STS_CD = 'REQUESTED') AS pendingCnt
    FROM TB_MEMBER_GROUP ME
    JOIN TB_MEMBER_GROUP G ON G.GRP_ID = ME.GRP_ID AND G.DEL_YN = 'N'
   WHERE ME.USER_ID = ?
     AND ME.JOIN_STS_CD = 'ACCEPTED'
     AND ME.DEL_YN = 'N'
   GROUP BY ME.GRP_ID, ME.GRP_NM, ME.GRP_TYPE_CD, ME.GRP_DESC, ME.GRP_ROLE_CD
   ORDER BY ME.GRP_NM, ME.GRP_ID`;

/** 그룹 회원 목록 (가입 수락 상태, 나와의 친구 관계) — userId, userId, grpId */
export const Query_A_Dawon_MBR_GRP_LST_010000_000002 = `
  SELECT G.USER_ID        AS userId,
         U.USER_NM        AS userNm,
         NULLIF(U.NICK_NM, '')        AS nickNm,
         NULLIF(G.MBR_ALIAS_NM, '')   AS mbrAliasNm,
         NULLIF(F.FRIEND_NICK_NM, '') AS friendNickNm,
         G.GRP_ROLE_CD    AS grpRoleCd,
         G.JOIN_STS_CD    AS joinStsCd,
         G.ACCEPT_DT      AS acceptDt,
         F.FRIEND_STS_CD  AS myStsCd,
         B.FRIEND_STS_CD  AS peerStsCd
    FROM TB_MEMBER_GROUP G
    JOIN TB_USER U ON U.USER_ID = G.USER_ID AND U.USER_STS_CD = 'ACTIVE' AND U.DEL_YN = 'N'
    LEFT JOIN TB_USER_FRIEND F ON F.USER_ID = ? AND F.FRIEND_USER_ID = G.USER_ID AND F.DEL_YN = 'N'
    LEFT JOIN TB_USER_FRIEND B ON B.USER_ID = G.USER_ID AND B.FRIEND_USER_ID = ? AND B.DEL_YN = 'N'
   WHERE G.GRP_ID = ?
     AND G.DEL_YN = 'N'
     AND G.JOIN_STS_CD IN ('ACCEPTED', 'REQUESTED')
   ORDER BY FIELD(G.JOIN_STS_CD, 'ACCEPTED', 'REQUESTED'), FIELD(G.GRP_ROLE_CD, 'OWNER', 'ADMIN', 'MEMBER'), U.USER_NM
   LIMIT 1000`;

/** 그룹 전체 행 잠금 (권한·상태 확인, FOR UPDATE) — grpId */
export const Query_A_Dawon_MBR_GRP_LST_010000_000003 = `
  SELECT G.USER_ID     AS userId,
         G.GRP_NM      AS grpNm,
         G.GRP_ROLE_CD AS grpRoleCd,
         G.JOIN_STS_CD AS joinStsCd,
         COALESCE(NULLIF(G.MBR_ALIAS_NM, ''), NULLIF(U.NICK_NM, ''), U.USER_NM) AS dispNm,
         U.USER_STS_CD AS userStsCd
    FROM TB_MEMBER_GROUP G
    JOIN TB_USER U ON U.USER_ID = G.USER_ID
   WHERE G.GRP_ID = ?
     AND G.DEL_YN = 'N'
   ORDER BY G.USER_ID
     FOR UPDATE`;

/** 그룹에서 빠짐 (나가기·제외·요청 취소, 논리 삭제) — joinStsCd, modUserId, grpId, userId */
export const Query_A_Dawon_MBR_GRP_LST_010000_000004 = `
  UPDATE TB_MEMBER_GROUP
     SET DEL_YN = 'Y',
         JOIN_STS_CD = ?,
         GRP_ROLE_CD = 'MEMBER',
         MOD_USER_ID = ?
   WHERE GRP_ID = ? AND USER_ID = ?`;

/** 역할 변경 — grpRoleCd, modUserId, grpId, userId */
export const Query_A_Dawon_MBR_GRP_LST_010000_000005 = `
  UPDATE TB_MEMBER_GROUP SET GRP_ROLE_CD = ?, MOD_USER_ID = ? WHERE GRP_ID = ? AND USER_ID = ?`;

/** 그룹 삭제 (전체 행 논리 삭제, 수락 대기는 취소) — modUserId, grpId */
export const Query_A_Dawon_MBR_GRP_LST_010000_000006 = `
  UPDATE TB_MEMBER_GROUP
     SET JOIN_STS_CD = IF(JOIN_STS_CD = 'REQUESTED', 'CANCELED', JOIN_STS_CD),
         DEL_YN = 'Y',
         MOD_USER_ID = ?
   WHERE GRP_ID = ? AND DEL_YN = 'N'`;

/** 알림 등록 (제외·역할 변경·삭제·나감) — noticeId, rcvUserId, noticeTitle, noticeCn, linkPgmId, regUserId, modUserId */
export const Query_A_Dawon_MBR_GRP_LST_010000_000007 = `
  INSERT INTO TB_NOTICE_MSG (NOTICE_ID, RCV_USER_ID, NOTICE_TYPE_CD, NOTICE_TITLE, NOTICE_CN, LINK_PGM_ID, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, 'SYSTEM', ?, ?, ?, ?, ?)`;
