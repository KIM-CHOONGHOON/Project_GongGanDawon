// Query_W_Dawon_PRJ_AIP_APR_510100 — 프롬프트 승인·반려 (WEB 관리자, PRJ, 2027-01-01)
// 거래별 MD: docs/Web/Dawon/W_Dawon_PRJ_AIP_APR_510100 (프롬프트 승인·반려).md §2

/** 승인 대상 목록 (초안 제외, 승인 요청 먼저) — 상태 ×2, 검색어 ×2, size, offset */
export const Query_W_Dawon_PRJ_AIP_APR_510100_000001 = `
  SELECT R.PROMPT_ID AS promptId, R.VER_NO AS verNo, R.PROMPT_STS_CD AS promptStsCd, R.REQ_USER_ID AS reqUserId,
         P.PRJ_NM AS prjNm, P.PRJ_CD AS prjCd, U.USER_NM AS reqUserNm, R.REQ_DT AS reqDt, A.USER_NM AS apprUserNm, R.APPR_DT AS apprDt
    FROM TB_PRJ_PROMPT R
    JOIN TB_PRJ P ON P.PRJ_ID = R.PRJ_ID AND P.DEL_YN = 'N'
    LEFT JOIN TB_USER U ON U.USER_ID = R.REQ_USER_ID
    LEFT JOIN TB_USER A ON A.USER_ID = R.APPR_USER_ID
   WHERE R.PROMPT_STS_CD <> 'DRAFT'
     AND (? IS NULL OR R.PROMPT_STS_CD = ?)
     AND (? IS NULL OR P.PRJ_NM LIKE CONCAT('%', ?, '%'))
   ORDER BY FIELD(R.PROMPT_STS_CD, 'READY', 'REJECTED', 'LOCKED'), R.REQ_DT DESC, R.PROMPT_ID DESC
   LIMIT ? OFFSET ?`;

/** 건수와 승인 대기 수 — 상태 ×2, 검색어 ×2 */
export const Query_W_Dawon_PRJ_AIP_APR_510100_000002 = `
  SELECT COUNT(*) AS cnt,
         (SELECT COUNT(*) FROM TB_PRJ_PROMPT X WHERE X.PROMPT_STS_CD = 'READY') AS readyCnt
    FROM TB_PRJ_PROMPT R
    JOIN TB_PRJ P ON P.PRJ_ID = R.PRJ_ID AND P.DEL_YN = 'N'
   WHERE R.PROMPT_STS_CD <> 'DRAFT'
     AND (? IS NULL OR R.PROMPT_STS_CD = ?)
     AND (? IS NULL OR P.PRJ_NM LIKE CONCAT('%', ?, '%'))`;

/** 상세 (본문) — promptId */
export const Query_W_Dawon_PRJ_AIP_APR_510100_000003 = `
  SELECT R.PROMPT_ID AS promptId, R.PRJ_ID AS prjId, R.VER_NO AS verNo, R.PROMPT_STS_CD AS promptStsCd, R.PROMPT_CN AS promptCn,
         R.REQ_USER_ID AS reqUserId, R.REQ_DT AS reqDt, U.USER_NM AS reqUserNm, P.PRJ_NM AS prjNm, P.PRJ_CD AS prjCd
    FROM TB_PRJ_PROMPT R
    JOIN TB_PRJ P ON P.PRJ_ID = R.PRJ_ID AND P.DEL_YN = 'N'
    LEFT JOIN TB_USER U ON U.USER_ID = R.REQ_USER_ID
   WHERE R.PROMPT_ID = ? AND R.PROMPT_STS_CD <> 'DRAFT'`;

/** 처리 이력 — promptId */
export const Query_W_Dawon_PRJ_AIP_APR_510100_000004 = `
  SELECT H.APPR_ID AS apprId, H.APPR_ACT_CD AS apprActCd, H.REASON_CN AS reasonCn, H.REG_DT AS regDt, U.USER_NM AS userNm
    FROM TB_PRJ_APPR H
    LEFT JOIN TB_USER U ON U.USER_ID = H.REG_USER_ID
   WHERE H.PROMPT_ID = ?
   ORDER BY H.APPR_ID DESC`;

/** 바로 앞 승인본 (달라진 줄 비교용) — prjId, verNo */
export const Query_W_Dawon_PRJ_AIP_APR_510100_000005 = `
  SELECT VER_NO AS verNo, PROMPT_CN AS promptCn
    FROM TB_PRJ_PROMPT
   WHERE PRJ_ID = ? AND VER_NO < ? AND PROMPT_STS_CD = 'LOCKED'
   ORDER BY VER_NO DESC
   LIMIT 1`;

/** 처리 대상 잠금 조회 (FOR UPDATE) — promptId */
export const Query_W_Dawon_PRJ_AIP_APR_510100_000006 = `
  SELECT P.PRJ_ID AS prjId, P.PRJ_NM AS prjNm, R.VER_NO AS verNo, R.PROMPT_STS_CD AS promptStsCd, R.REQ_USER_ID AS reqUserId, R.PROMPT_CN AS promptCn
    FROM TB_PRJ_PROMPT R
    JOIN TB_PRJ P ON P.PRJ_ID = R.PRJ_ID AND P.DEL_YN = 'N'
   WHERE R.PROMPT_ID = ?
     FOR UPDATE`;

/** 승인·반려 — 상태(LOCKED/REJECTED), 처리자ID, 수정자ID, promptId */
export const Query_W_Dawon_PRJ_AIP_APR_510100_000007 = `
  UPDATE TB_PRJ_PROMPT
     SET PROMPT_STS_CD = ?, APPR_USER_ID = ?, APPR_DT = CURRENT_TIMESTAMP, MOD_USER_ID = ?
   WHERE PROMPT_ID = ? AND PROMPT_STS_CD = 'READY'`;

/** 승인 이력 등록 — apprId, promptId, 처리(APPROVE/REJECT), 사유, 등록자ID ×2 */
export const Query_W_Dawon_PRJ_AIP_APR_510100_000008 = `
  INSERT INTO TB_PRJ_APPR (APPR_ID, PROMPT_ID, APPR_ACT_CD, REASON_CN, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, ?, ?, ?, ?)`;

/** 요청자 알림 등록 — noticeId, 요청자ID, 제목, 내용, promptId, 등록자ID ×2 */
export const Query_W_Dawon_PRJ_AIP_APR_510100_000009 = `
  INSERT INTO TB_NOTICE_MSG (NOTICE_ID, RCV_USER_ID, NOTICE_TYPE_CD, NOTICE_TITLE, NOTICE_CN, LINK_PGM_ID, REF_ID, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, 'SYSTEM', ?, ?, 'W_Dawon_PRJ_AIP_WIZ_010100', ?, ?, ?)`;
