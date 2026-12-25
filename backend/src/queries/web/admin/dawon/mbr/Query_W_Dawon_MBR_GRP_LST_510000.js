// Query_W_Dawon_MBR_GRP_LST_510000 — 전체 그룹·회원 관리 목록 (WEB 관리자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_MBR_GRP_LST_510000 (전체 그룹·회원 관리 목록).md §2
// Query ID 1개 = SQL 1개, Placeholder 바인딩만 씁니다. 연락처는 *_ENC 만 읽고(Service 가 마스킹), 해시는 응답하지 않습니다.
// TB_MEMBER_GROUP 은 그룹 + 회원 매핑 겸용이라 GROUP BY GRP_ID 로 그룹 1건을 만듭니다.

// 그룹 목록·건수 공통 — 바인딩: grpTypeCd×2, keyword×2(키워드, %키워드%), includeDeleted
const GROUP_FROM = `
    FROM TB_MEMBER_GROUP G
   GROUP BY G.GRP_ID
  HAVING (? IS NULL OR MAX(G.GRP_TYPE_CD) = ?)
     AND (? IS NULL OR MAX(G.GRP_NM) LIKE ?)
     AND (? = 'Y' OR SUM(G.DEL_YN = 'N') > 0)`;

/** 전체 그룹 목록 (유형·키워드, 페이징, 수락 회원 수·수락 대기 수·그룹장) — GROUP_FROM 바인딩 + size, offset */
export const Query_W_Dawon_MBR_GRP_LST_510000_000001 = `
  SELECT X.grpId, X.grpNm, X.grpTypeCd, X.grpDesc, X.regDt, X.mbrCnt, X.reqCnt, X.delYn,
         X.ownerJoinStsCd, U.USER_NM AS ownerUserNm
    FROM (
      SELECT G.GRP_ID                                               AS grpId,
             MAX(G.GRP_NM)                                          AS grpNm,
             MAX(G.GRP_TYPE_CD)                                     AS grpTypeCd,
             MAX(G.GRP_DESC)                                        AS grpDesc,
             MIN(G.REG_DT)                                          AS regDt,
             SUM(G.JOIN_STS_CD = 'ACCEPTED'  AND G.DEL_YN = 'N')    AS mbrCnt,
             SUM(G.JOIN_STS_CD = 'REQUESTED' AND G.DEL_YN = 'N')    AS reqCnt,
             CASE WHEN SUM(G.DEL_YN = 'N') = 0 THEN 'Y' ELSE 'N' END AS delYn,
             MAX(CASE WHEN G.GRP_ROLE_CD = 'OWNER' AND G.DEL_YN = 'N' THEN G.USER_ID END)     AS ownerUserId,
             MAX(CASE WHEN G.GRP_ROLE_CD = 'OWNER' AND G.DEL_YN = 'N' THEN G.JOIN_STS_CD END) AS ownerJoinStsCd
      ${GROUP_FROM}
    ) X
    LEFT JOIN TB_USER U ON U.USER_ID = X.ownerUserId
   ORDER BY X.regDt DESC, X.grpId DESC
   LIMIT ? OFFSET ?`;

/** 전체 그룹 건수 — GROUP_FROM 바인딩 */
export const Query_W_Dawon_MBR_GRP_LST_510000_000002 = `
  SELECT COUNT(*) AS totalCnt
    FROM (SELECT G.GRP_ID ${GROUP_FROM}) X`;

/** 그룹별 회원 목록 (권한·상태·가입 수락 상태) — grpId, includeDeleted */
export const Query_W_Dawon_MBR_GRP_LST_510000_000003 = `
  SELECT U.USER_ID      AS userId,
         U.USER_NM      AS userNm,
         G.MBR_ALIAS_NM AS mbrAliasNm,
         G.GRP_ROLE_CD  AS grpRoleCd,
         G.JOIN_STS_CD  AS joinStsCd,
         G.DEL_YN       AS delYn,
         U.USER_STS_CD  AS userStsCd,
         U.USER_ROLE_CD AS userRoleCd,
         U.USER_TYPE_CD AS userTypeCd,
         U.EMAIL_ENC    AS emailEnc,
         U.MOBILE_ENC   AS mobileEnc,
         G.REG_DT       AS joinDt,
         G.ACCEPT_DT    AS acceptDt
    FROM TB_MEMBER_GROUP G
    JOIN TB_USER U ON U.USER_ID = G.USER_ID
   WHERE G.GRP_ID = ?
     AND (? = 'Y' OR G.DEL_YN = 'N')
   ORDER BY FIELD(G.GRP_ROLE_CD, 'OWNER', 'ADMIN', 'MEMBER'), G.DEL_YN, U.USER_NM`;

// 회원 목록·건수 공통 — 바인딩: userStsCd×2, userRoleCd×2, userTypeCd×2, keyword×2, includeDeleted
const USER_FILTER = `
   WHERE (? IS NULL OR U.USER_STS_CD = ?)
     AND (? IS NULL OR U.USER_ROLE_CD = ?)
     AND (? IS NULL OR U.USER_TYPE_CD = ?)
     AND (? IS NULL OR U.USER_NM LIKE ?)
     AND (? = 'Y' OR U.DEL_YN = 'N')`;

const USER_COLUMNS = `
  SELECT U.USER_ID       AS userId,
         U.USER_NM       AS userNm,
         U.NICK_NM       AS nickNm,
         U.EMAIL_ENC     AS emailEnc,
         U.MOBILE_ENC    AS mobileEnc,
         U.USER_STS_CD   AS userStsCd,
         U.USER_ROLE_CD  AS userRoleCd,
         U.USER_TYPE_CD  AS userTypeCd,
         U.DEL_YN        AS delYn,
         U.LAST_LOGIN_DT AS lastLoginDt,
         U.REG_DT        AS regDt,
         (SELECT COUNT(*) FROM TB_MEMBER_GROUP M
           WHERE M.USER_ID = U.USER_ID AND M.DEL_YN = 'N' AND M.JOIN_STS_CD = 'ACCEPTED') AS grpCnt
    FROM TB_USER U`;

/** 전체 회원 목록 (상태·권한·회원 구분·이름 키워드, 페이징, 소속 그룹 수, MOBILE_ENC·EMAIL_ENC) — USER_FILTER + size, offset */
export const Query_W_Dawon_MBR_GRP_LST_510000_000004 = `
  ${USER_COLUMNS}
  ${USER_FILTER}
   ORDER BY U.REG_DT DESC, U.USER_ID DESC
   LIMIT ? OFFSET ?`;

/** 전체 회원 건수 (회원 구분 조건 포함) — USER_FILTER */
export const Query_W_Dawon_MBR_GRP_LST_510000_000005 = `
  SELECT COUNT(*) AS totalCnt
    FROM TB_USER U
  ${USER_FILTER}`;

/** 회원 검색 (EMAIL_HASH·MOBILE_HASH 완전 일치) — emailHash×2, mobileHash×2 (하나만 값, 나머지 NULL) */
export const Query_W_Dawon_MBR_GRP_LST_510000_000006 = `
  ${USER_COLUMNS}
   WHERE (? IS NULL OR U.EMAIL_HASH = ?)
     AND (? IS NULL OR U.MOBILE_HASH = ?)
   LIMIT 5`;
