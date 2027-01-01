// Query_A_Dawon_MBR_INV_REG_020000 — 회원 초대 (안드로이드, 2027-01-01 D-72)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_MBR_INV_REG_020000 (회원 초대).md §2 · 2027-01-01 작성 (D-64)
// Query ID 1개 = SQL 1개, Placeholder 바인딩만 씁니다. 받는 사람의 번호·이메일은 받지도 저장하지도 않습니다.
// _000008·_000009(업체·거래처 권한)는 배송 분리(D-53)로 만들지 않습니다.

/** 초대 코드 중복 확인 — inviteCd */
export const Query_A_Dawon_MBR_INV_REG_020000_000001 = `
  SELECT COUNT(*) AS cnt FROM TB_USER_INVITE WHERE INVITE_CD = ?`;

/** 초대 등록 (7일) — inviteId, inviteCd, inviterUserId, inviteTypeCd, refId, regUserId, modUserId */
export const Query_A_Dawon_MBR_INV_REG_020000_000002 = `
  INSERT INTO TB_USER_INVITE (INVITE_ID, INVITE_CD, INVITER_USER_ID, INVITE_TYPE_CD, REF_ID, EXPIRE_DT, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, ?, ?, ?, DATE_ADD(NOW(), INTERVAL 7 DAY), ?, ?)`;

/** 내 초대 목록 (그룹 이름, 가입자 대화명, 최근 100건) — inviterUserId */
export const Query_A_Dawon_MBR_INV_REG_020000_000003 = `
  SELECT I.INVITE_ID      AS inviteId,
         I.INVITE_CD      AS inviteCd,
         I.INVITE_TYPE_CD AS inviteTypeCd,
         (SELECT MAX(G.GRP_NM) FROM TB_MEMBER_GROUP G WHERE G.GRP_ID = I.REF_ID) AS refNm,
         CASE WHEN I.INVITE_STS_CD = 'ISSUED' AND I.EXPIRE_DT <= NOW() THEN 'EXPIRED' ELSE I.INVITE_STS_CD END AS inviteStsCd,
         COALESCE(NULLIF(U.NICK_NM, ''), U.USER_NM) AS joinDispNm,
         I.EXPIRE_DT      AS expireDt,
         I.JOIN_DT        AS joinDt,
         I.REG_DT         AS regDt
    FROM TB_USER_INVITE I
    LEFT JOIN TB_USER U ON U.USER_ID = I.JOIN_USER_ID
   WHERE I.INVITER_USER_ID = ?
     AND I.DEL_YN = 'N'
   ORDER BY I.INVITE_ID DESC
   LIMIT 100`;

/** 당일 발급 건수 — inviterUserId */
export const Query_A_Dawon_MBR_INV_REG_020000_000004 = `
  SELECT COUNT(*) AS cnt FROM TB_USER_INVITE WHERE INVITER_USER_ID = ? AND REG_DT >= CURDATE()`;

/** 초대 잠금 조회 (본인·발급 상태·기한 안, FOR UPDATE) — inviteId, inviterUserId */
export const Query_A_Dawon_MBR_INV_REG_020000_000005 = `
  SELECT INVITE_ID AS inviteId
    FROM TB_USER_INVITE
   WHERE INVITE_ID = ?
     AND INVITER_USER_ID = ?
     AND INVITE_STS_CD = 'ISSUED'
     AND EXPIRE_DT > NOW()
     AND DEL_YN = 'N'
     FOR UPDATE`;

/** 초대 취소 (CANCELED) — modUserId, inviteId */
export const Query_A_Dawon_MBR_INV_REG_020000_000006 = `
  UPDATE TB_USER_INVITE SET INVITE_STS_CD = 'CANCELED', MOD_USER_ID = ? WHERE INVITE_ID = ?`;

/** 내가 초대할 수 있는 그룹 (그룹장·관리자, 내 행 ACCEPTED) — userId */
export const Query_A_Dawon_MBR_INV_REG_020000_000007 = `
  SELECT GRP_ID AS grpId, GRP_NM AS grpNm
    FROM TB_MEMBER_GROUP
   WHERE USER_ID = ?
     AND GRP_ROLE_CD IN ('OWNER', 'ADMIN')
     AND JOIN_STS_CD = 'ACCEPTED'
     AND DEL_YN = 'N'
   ORDER BY GRP_NM`;

/** 내 행 잠금과 표시 이름 (하루 한도를 정확히 세기 위해 한 줄로 세움, FOR UPDATE) — userId */
export const Query_A_Dawon_MBR_INV_REG_020000_000010 = `
  SELECT COALESCE(NULLIF(NICK_NM, ''), USER_NM) AS dispNm FROM TB_USER WHERE USER_ID = ? FOR UPDATE`;
