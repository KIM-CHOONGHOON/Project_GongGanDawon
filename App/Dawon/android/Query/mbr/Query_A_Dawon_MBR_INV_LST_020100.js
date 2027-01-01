// Query_A_Dawon_MBR_INV_LST_020100 — 받은 초대·소속 수락 (안드로이드, 2027-01-01 D-72)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_MBR_INV_LST_020100 (받은 초대·소속 수락).md §2
// Query ID 1개 = SQL 1개, Placeholder 바인딩만 씁니다. 모든 조회·갱신은 본인(USER_ID = 토큰의 회원번호) 행만 다룹니다.
// 업체·거래처 Query(_000002·_000003·_000007~_000013)는 2027-01-01 폐지했습니다(D-53). 번호는 다시 쓰지 않습니다.
// 요청한 사람: 수락 대기 중이면 마지막으로 요청을 보낸 사람(MOD_USER_ID, 재요청 시 갱신), 처리 후에는 처음 등록한 사람(REG_USER_ID).

/** 받은 그룹 가입 요청 목록 — userId, tabCd('PENDING'|'DONE') ×2 */
export const Query_A_Dawon_MBR_INV_LST_020100_000001 = `
  SELECT 'GROUP'         AS refTypeCd,
         G.GRP_ID        AS refId,
         G.GRP_NM        AS refNm,
         G.GRP_ROLE_CD   AS roleCd,
         G.JOIN_STS_CD   AS joinStsCd,
         RU.USER_NM      AS reqUserNm,
         G.MOD_DT        AS reqDt,
         G.ACCEPT_DT     AS acceptDt
    FROM TB_MEMBER_GROUP G
    LEFT JOIN TB_USER RU
      ON RU.USER_ID = CASE WHEN G.JOIN_STS_CD = 'REQUESTED' THEN G.MOD_USER_ID ELSE G.REG_USER_ID END
   WHERE G.USER_ID = ?
     AND G.DEL_YN = 'N'
     AND ((? = 'PENDING' AND G.JOIN_STS_CD = 'REQUESTED')
       OR (? = 'DONE' AND G.JOIN_STS_CD IN ('ACCEPTED', 'REJECTED') AND G.MOD_DT >= DATE_SUB(NOW(), INTERVAL 30 DAY)))
   ORDER BY G.MOD_DT DESC
   LIMIT 100`;

/** 수락 대기 건수 (그룹 가입 요청) — userId */
export const Query_A_Dawon_MBR_INV_LST_020100_000004 = `
  SELECT COUNT(*) AS pendingCnt
    FROM TB_MEMBER_GROUP G
   WHERE G.USER_ID = ?
     AND G.DEL_YN = 'N'
     AND G.JOIN_STS_CD = 'REQUESTED'`;

/** 그룹 요청 잠금 조회 (본인 행, FOR UPDATE) — grpId, userId */
export const Query_A_Dawon_MBR_INV_LST_020100_000005 = `
  SELECT G.GRP_ID      AS refId,
         G.GRP_NM      AS refNm,
         G.GRP_ROLE_CD AS roleCd,
         G.JOIN_STS_CD AS joinStsCd,
         G.MOD_USER_ID AS reqUserId,
         U.USER_NM     AS myNm
    FROM TB_MEMBER_GROUP G
    JOIN TB_USER U ON U.USER_ID = G.USER_ID
   WHERE G.GRP_ID = ?
     AND G.USER_ID = ?
     AND G.DEL_YN = 'N'
     FOR UPDATE`; // 본인 이름(myNm)은 요청자 알림용

/** 그룹 가입 수락·거절 (ACCEPTED·REJECTED, 수락일시) — joinStsCd, joinStsCd(수락일시 판단), userId(수정자), grpId, userId */
export const Query_A_Dawon_MBR_INV_LST_020100_000006 = `
  UPDATE TB_MEMBER_GROUP
     SET JOIN_STS_CD = ?,
         ACCEPT_DT = CASE WHEN ? = 'ACCEPTED' THEN NOW() ELSE NULL END,
         MOD_USER_ID = ?,
         MOD_DT = CURRENT_TIMESTAMP
   WHERE GRP_ID = ?
     AND USER_ID = ?
     AND JOIN_STS_CD = 'REQUESTED'`;

/** 요청자 알림 등록 (수락·거절 결과) — noticeId, rcvUserId, noticeTypeCd, title, cn, refId, 등록자ID ×2 */
export const Query_A_Dawon_MBR_INV_LST_020100_000014 = `
  INSERT INTO TB_NOTICE_MSG (NOTICE_ID, RCV_USER_ID, NOTICE_TYPE_CD, NOTICE_TITLE, NOTICE_CN, REF_ID, READ_YN,
                             REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, ?, ?, ?, ?, 'N', ?, ?)`;
