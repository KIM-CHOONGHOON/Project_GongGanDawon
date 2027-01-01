// Query_W_Dawon_HOM_TRM_LST_540000 — 약관 등록·게시 관리 (WEB 관리자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_HOM_TRM_LST_540000 (약관 등록·게시 관리).md §2 · 2027-01-01 작성 (D-66)

const COLS = `T.TERMS_ID AS termsId, T.TERMS_TYPE_CD AS termsTypeCd, T.TERMS_VER AS termsVer, T.TERMS_STS_CD AS termsStsCd,
         DATE_FORMAT(T.EFFECT_DT, '%Y-%m-%d') AS effectDt, DATE_FORMAT(CURRENT_DATE, '%Y-%m-%d') AS todayDt,
         T.SAVE_PATH AS savePath, T.SAVE_FILE_NM AS saveFileNm, T.FILE_HASH AS fileHash, T.MOD_DT AS modDt`;

/** 약관 버전 전체 (그 버전에 동의한 회원 수) */
export const Query_W_Dawon_HOM_TRM_LST_540000_000001 = `
  SELECT ${COLS}, U.USER_NM AS modUserNm,
         (SELECT COUNT(DISTINCT A.USER_ID)
            FROM TB_USER_AGREE A
           WHERE A.AGREE_TYPE_CD = T.TERMS_TYPE_CD AND A.AGREE_VER = T.TERMS_VER AND A.AGREE_YN = 'Y') AS agreeCnt
    FROM TB_TERMS T
    LEFT JOIN TB_USER U ON U.USER_ID = T.MOD_USER_ID`;

/** 같은 종류의 버전 잠금 조회 (올리기·게시를 한 줄로 세움, FOR UPDATE) — termsTypeCd */
export const Query_W_Dawon_HOM_TRM_LST_540000_000002 = `
  SELECT ${COLS}
    FROM TB_TERMS T
   WHERE T.TERMS_TYPE_CD = ?
     FOR UPDATE`;

/** 새 버전 초안 등록 — termsId, termsTypeCd, termsVer, savePath, saveFileNm, 관리자ID ×2 */
export const Query_W_Dawon_HOM_TRM_LST_540000_000003 = `
  INSERT INTO TB_TERMS (TERMS_ID, TERMS_TYPE_CD, TERMS_VER, TERMS_STS_CD, SAVE_PATH, SAVE_FILE_NM, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, ?, 'DRAFT', ?, ?, ?, ?)`;

/** 게시 (시행일·파일 해시 확정) — effectDt, fileHash, 관리자ID, termsId */
export const Query_W_Dawon_HOM_TRM_LST_540000_000004 = `
  UPDATE TB_TERMS
     SET TERMS_STS_CD = 'PUBLISHED', EFFECT_DT = ?, FILE_HASH = ?, MOD_USER_ID = ?, MOD_DT = CURRENT_TIMESTAMP
   WHERE TERMS_ID = ? AND TERMS_STS_CD = 'DRAFT'`;

/** 다른 직원 관리자 목록 (변경 알림 대상) — 관리자ID */
export const Query_W_Dawon_HOM_TRM_LST_540000_000005 = `
  SELECT USER_ID AS userId
    FROM TB_USER
   WHERE USER_ROLE_CD = 'ADMIN' AND USER_TYPE_CD = 'STAFF' AND USER_STS_CD = 'ACTIVE' AND DEL_YN = 'N' AND USER_ID <> ?`;

/** 변경 알림 등록 — noticeId, rcvUserId, title, cn, 관리자ID ×2 */
export const Query_W_Dawon_HOM_TRM_LST_540000_000006 = `
  INSERT INTO TB_NOTICE_MSG (NOTICE_ID, RCV_USER_ID, NOTICE_TYPE_CD, NOTICE_TITLE, NOTICE_CN, LINK_PGM_ID, READ_YN, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, 'SYSTEM', ?, ?, 'W_Dawon_HOM_TRM_LST_540000', 'N', ?, ?)`;

/** 약관 한 건 — termsId */
export const Query_W_Dawon_HOM_TRM_LST_540000_000007 = `
  SELECT ${COLS}
    FROM TB_TERMS T
   WHERE T.TERMS_ID = ?`;

/** 초안 파일을 바꾼 기록 (수정자·일시) — 관리자ID, termsId */
export const Query_W_Dawon_HOM_TRM_LST_540000_000008 = `
  UPDATE TB_TERMS
     SET MOD_USER_ID = ?, MOD_DT = CURRENT_TIMESTAMP
   WHERE TERMS_ID = ? AND TERMS_STS_CD = 'DRAFT'`;
