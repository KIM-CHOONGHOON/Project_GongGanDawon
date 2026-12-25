// Query_W_Dawon_SYS_SYM_MNG_530000 — 공간톡 심볼 관리 (WEB 관리자 전용, SYS)
// 거래별 MD: docs/Web/Dawon/W_Dawon_SYS_SYM_MNG_530000 (공간톡 심볼 관리).md §2
// Query ID 1개 = SQL 1개, Placeholder 바인딩만 씁니다.

/** 심볼 목록 (삭제 제외, 사용 중지 포함, 순서) */
export const Query_W_Dawon_SYS_SYM_MNG_530000_000001 = `
  SELECT S.SYMBOL_ID AS symbolId, S.SYMBOL_CD AS symbolCd, S.SYMBOL_NM AS symbolNm, S.SYMBOL_TXT AS symbolTxt,
         S.MEANING_CN AS meaningCn, S.USE_SITU_CN AS useSituCn, S.ALT_TXT AS altTxt, S.TONE_CD AS toneCd,
         S.ORG_FILE_NM AS orgFileNm, S.FILE_EXT AS fileExt, S.WEB_FILE_NM AS webFileNm, S.IMG_VER AS imgVer,
         S.SORT_ORD AS sortOrd, S.USE_YN AS useYn, U.USER_NM AS modUserNm, S.MOD_DT AS modDt
    FROM TB_SYMBOL S
    LEFT JOIN TB_USER U ON U.USER_ID = S.MOD_USER_ID
   WHERE S.DEL_YN = 'N'
   ORDER BY S.SORT_ORD, S.SYMBOL_ID`;

/** 심볼 코드 중복 확인 (삭제 행 포함 — 한 번 쓴 코드는 다시 쓰지 않음) — symbolCd */
export const Query_W_Dawon_SYS_SYM_MNG_530000_000002 = `
  SELECT SYMBOL_ID AS symbolId, DEL_YN AS delYn
    FROM TB_SYMBOL
   WHERE SYMBOL_CD = ?`;

/** 심볼 등록 (이미지 정보는 _000006) — symbolId, symbolCd, symbolNm, symbolTxt, meaningCn, useSituCn, altTxt, toneCd, sortOrd, useYn, 등록자ID ×2 */
export const Query_W_Dawon_SYS_SYM_MNG_530000_000003 = `
  INSERT INTO TB_SYMBOL (SYMBOL_ID, SYMBOL_CD, SYMBOL_NM, SYMBOL_TXT, MEANING_CN, USE_SITU_CN, ALT_TXT, TONE_CD,
                         SORT_ORD, USE_YN, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

/** 심볼 잠금 조회 (삭제 제외, FOR UPDATE) — symbolId */
export const Query_W_Dawon_SYS_SYM_MNG_530000_000004 = `
  SELECT SYMBOL_ID AS symbolId, SYMBOL_CD AS symbolCd, SYMBOL_NM AS symbolNm, USE_YN AS useYn, IMG_VER AS imgVer
    FROM TB_SYMBOL
   WHERE SYMBOL_ID = ?
     AND DEL_YN = 'N'
     FOR UPDATE`;

/** 심볼 정보 수정 (코드 제외) — symbolNm, symbolTxt, meaningCn, useSituCn, altTxt, toneCd, sortOrd, useYn, 수정자ID, symbolId */
export const Query_W_Dawon_SYS_SYM_MNG_530000_000005 = `
  UPDATE TB_SYMBOL
     SET SYMBOL_NM = ?, SYMBOL_TXT = ?, MEANING_CN = ?, USE_SITU_CN = ?, ALT_TXT = ?, TONE_CD = ?,
         SORT_ORD = ?, USE_YN = ?, MOD_USER_ID = ?, MOD_DT = CURRENT_TIMESTAMP
   WHERE SYMBOL_ID = ?
     AND DEL_YN = 'N'`;

/** 이미지 정보 갱신 (갱신 번호 +1) — savePath, orgFileNm, fileExt, saveFileNm, webFileNm, 수정자ID, symbolId */
export const Query_W_Dawon_SYS_SYM_MNG_530000_000006 = `
  UPDATE TB_SYMBOL
     SET SAVE_PATH = ?, ORG_FILE_NM = ?, FILE_EXT = ?, SAVE_FILE_NM = ?, WEB_FILE_NM = ?,
         IMG_VER = IMG_VER + 1, MOD_USER_ID = ?, MOD_DT = CURRENT_TIMESTAMP
   WHERE SYMBOL_ID = ?
     AND DEL_YN = 'N'`;

/** 심볼 삭제 (논리 삭제·사용 중지) — 수정자ID, symbolId */
export const Query_W_Dawon_SYS_SYM_MNG_530000_000007 = `
  UPDATE TB_SYMBOL
     SET DEL_YN = 'Y', USE_YN = 'N', MOD_USER_ID = ?, MOD_DT = CURRENT_TIMESTAMP
   WHERE SYMBOL_ID = ?
     AND DEL_YN = 'N'`;

/** 직원 관리자 목록 (변경 알림 대상, 본인 제외) — 관리자ID */
export const Query_W_Dawon_SYS_SYM_MNG_530000_000008 = `
  SELECT USER_ID AS userId
    FROM TB_USER
   WHERE USER_ROLE_CD = 'ADMIN'
     AND USER_TYPE_CD = 'STAFF'
     AND USER_STS_CD  = 'ACTIVE'
     AND DEL_YN       = 'N'
     AND USER_ID     <> ?`;

/** 직원 관리자 알림 등록 (변경 내용·사유) — noticeId, rcvUserId, title, cn, 관리자ID ×2 */
export const Query_W_Dawon_SYS_SYM_MNG_530000_000009 = `
  INSERT INTO TB_NOTICE_MSG (NOTICE_ID, RCV_USER_ID, NOTICE_TYPE_CD, NOTICE_TITLE, NOTICE_CN, LINK_PGM_ID,
                             READ_YN, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, 'SYSTEM', ?, ?, 'W_Dawon_SYS_SYM_MNG_530000', 'N', ?, ?)`;

/** 미리보기 이미지 파일 (삭제 제외, 사용 중지 포함) — symbolId */
export const Query_W_Dawon_SYS_SYM_MNG_530000_000010 = `
  SELECT SAVE_PATH AS savePath, WEB_FILE_NM AS webFileNm
    FROM TB_SYMBOL
   WHERE SYMBOL_ID = ?
     AND DEL_YN = 'N'`;
