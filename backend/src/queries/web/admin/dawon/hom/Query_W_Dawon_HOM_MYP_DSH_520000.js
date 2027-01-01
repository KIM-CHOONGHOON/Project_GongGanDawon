// Query_W_Dawon_HOM_MYP_DSH_520000 — 홈페이지 공지 관리 (WEB 관리자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_HOM_MYP_DSH_520000 (홈페이지 공지 관리).md §2 · 2027-01-01 작성 (D-65)

const STS = "CASE WHEN N.POST_START_DT > NOW() THEN 'PLANNED' WHEN N.POST_END_DT IS NOT NULL AND N.POST_END_DT <= NOW() THEN 'ENDED' ELSE 'POSTED' END";
const WHERE = `
   WHERE N.DEL_YN = 'N'
     AND (? IS NULL OR N.NOTICE_TARGET_CD = ?)
     AND (? IS NULL OR ${STS} = ?)
     AND (? IS NULL OR N.NOTICE_TITLE LIKE ?)`;

/** 공지 목록 (대상·게시 상태·제목, 페이징) — noticeTargetCd ×2, postStsCd ×2, like ×2, size, offset */
export const Query_W_Dawon_HOM_MYP_DSH_520000_000001 = `
  SELECT N.HOM_NOTICE_ID AS homNoticeId, N.PIN_YN AS pinYn, N.NOTICE_TARGET_CD AS noticeTargetCd, N.NOTICE_TITLE AS noticeTitle, N.NOTICE_CN AS noticeCn,
         N.POST_START_DT AS postStartDt, N.POST_END_DT AS postEndDt, ${STS} AS postStsCd, N.MOD_DT AS modDt, U.USER_NM AS modUserNm
    FROM TB_HOM_NOTICE N
    LEFT JOIN TB_USER U ON U.USER_ID = N.MOD_USER_ID${WHERE}
   ORDER BY N.PIN_YN DESC, N.POST_START_DT DESC, N.HOM_NOTICE_ID DESC
   LIMIT ? OFFSET ?`;

/** 공지 건수 — noticeTargetCd ×2, postStsCd ×2, like ×2 */
export const Query_W_Dawon_HOM_MYP_DSH_520000_000002 = `
  SELECT COUNT(*) AS totalCnt FROM TB_HOM_NOTICE N${WHERE}`;

/** 공지 등록 — homNoticeId, noticeTargetCd, noticeTitle, noticeCn, postStartDt, postEndDt, pinYn, 관리자ID ×2 */
export const Query_W_Dawon_HOM_MYP_DSH_520000_000003 = `
  INSERT INTO TB_HOM_NOTICE (HOM_NOTICE_ID, NOTICE_TARGET_CD, NOTICE_TITLE, NOTICE_CN, POST_START_DT, POST_END_DT, PIN_YN, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`;

/** 공지 잠금 조회 (FOR UPDATE) — homNoticeId */
export const Query_W_Dawon_HOM_MYP_DSH_520000_000004 = `
  SELECT HOM_NOTICE_ID AS homNoticeId, MOD_DT AS modDt FROM TB_HOM_NOTICE WHERE HOM_NOTICE_ID = ? AND DEL_YN = 'N' FOR UPDATE`;

/** 공지 수정 — noticeTargetCd, noticeTitle, noticeCn, postStartDt, postEndDt, pinYn, 관리자ID, homNoticeId */
export const Query_W_Dawon_HOM_MYP_DSH_520000_000005 = `
  UPDATE TB_HOM_NOTICE
     SET NOTICE_TARGET_CD = ?, NOTICE_TITLE = ?, NOTICE_CN = ?, POST_START_DT = ?, POST_END_DT = ?, PIN_YN = ?, MOD_USER_ID = ?, MOD_DT = CURRENT_TIMESTAMP
   WHERE HOM_NOTICE_ID = ?`;

/** 공지 삭제 (논리 삭제) — 관리자ID, homNoticeId */
export const Query_W_Dawon_HOM_MYP_DSH_520000_000006 = `
  UPDATE TB_HOM_NOTICE SET DEL_YN = 'Y', MOD_USER_ID = ?, MOD_DT = CURRENT_TIMESTAMP WHERE HOM_NOTICE_ID = ?`;
