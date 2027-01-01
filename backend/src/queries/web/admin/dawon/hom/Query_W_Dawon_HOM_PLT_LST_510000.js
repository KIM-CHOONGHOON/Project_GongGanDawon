// Query_W_Dawon_HOM_PLT_LST_510000 — 홈페이지 플랫폼 노출 관리 (WEB 관리자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_HOM_PLT_LST_510000 (홈페이지 플랫폼 노출 관리).md §2 · 2027-01-01 작성 (D-65)
// _000009(소속 영상 일괄 숨김)는 쓰지 않습니다 — 공개 화면이 삭제된 플랫폼의 영상을 이미 제외합니다(복원하면 영상도 그대로 돌아옴).

const WHERE = `
   WHERE P.DEL_YN = 'N'
     AND (? IS NULL OR P.DISP_YN = ?)
     AND (? IS NULL OR P.PLATFORM_NM LIKE ?)`;

/** 플랫폼 목록 (노출·키워드, 영상 수·최근 30일 문자 수, 페이징) — dispYn ×2, like ×2, size, offset */
export const Query_W_Dawon_HOM_PLT_LST_510000_000001 = `
  SELECT P.PLATFORM_ID AS platformId, P.SORT_ORD AS sortOrd, P.PLATFORM_NM AS platformNm, P.ICON_NM AS iconNm, P.SUMMARY_CN AS summaryCn, P.DESC_CN AS descCn,
         P.PLAY_STORE_URL AS playStoreUrl, P.WEB_URL AS webUrl, P.DISP_YN AS dispYn, P.MOD_DT AS modDt, U.USER_NM AS modUserNm,
         P.LOGO_SAVE_PATH AS logoSavePath, P.LOGO_SAVE_FILE_NM AS logoSaveFileNm, P.QR_SAVE_PATH AS qrSavePath, P.QR_SAVE_FILE_NM AS qrSaveFileNm,
         (SELECT COUNT(*) FROM TB_HOM_VIDEO V WHERE V.PLATFORM_ID = P.PLATFORM_ID AND V.DEL_YN = 'N') AS videoCnt,
         (SELECT COUNT(*) FROM TB_HOM_SMS_LOG S WHERE S.PLATFORM_ID = P.PLATFORM_ID AND S.SEND_STS_CD = 'SENT' AND S.REG_DT >= CURDATE() - INTERVAL 29 DAY) AS smsCnt30d
    FROM TB_HOM_PLATFORM P
    LEFT JOIN TB_USER U ON U.USER_ID = P.MOD_USER_ID${WHERE}
   ORDER BY P.SORT_ORD, P.PLATFORM_ID
   LIMIT ? OFFSET ?`;

/** 플랫폼 건수 — dispYn ×2, like ×2 */
export const Query_W_Dawon_HOM_PLT_LST_510000_000002 = `
  SELECT COUNT(*) AS totalCnt FROM TB_HOM_PLATFORM P${WHERE}`;

/** 플랫폼명 중복 확인 (삭제 행 포함, FOR UPDATE) — platformNm */
export const Query_W_Dawon_HOM_PLT_LST_510000_000003 = `
  SELECT PLATFORM_ID AS platformId, DEL_YN AS delYn
    FROM TB_HOM_PLATFORM
   WHERE PLATFORM_NM = ?
     FOR UPDATE`;

/** 플랫폼 등록 — platformId, platformNm, iconNm, summaryCn, descCn, playStoreUrl, webUrl, dispYn, sortOrd, logoSavePath, 관리자ID ×2 */
export const Query_W_Dawon_HOM_PLT_LST_510000_000004 = `
  INSERT INTO TB_HOM_PLATFORM (PLATFORM_ID, PLATFORM_NM, ICON_NM, SUMMARY_CN, DESC_CN, PLAY_STORE_URL, WEB_URL, DISP_YN, SORT_ORD, LOGO_SAVE_PATH, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

/** 플랫폼 잠금 조회 (삭제 제외, FOR UPDATE) — platformId */
export const Query_W_Dawon_HOM_PLT_LST_510000_000005 = `
  SELECT PLATFORM_ID AS platformId, PLATFORM_NM AS platformNm, MOD_DT AS modDt,
         LOGO_SAVE_PATH AS logoSavePath, LOGO_SAVE_FILE_NM AS logoSaveFileNm, QR_SAVE_PATH AS qrSavePath, QR_SAVE_FILE_NM AS qrSaveFileNm
    FROM TB_HOM_PLATFORM
   WHERE PLATFORM_ID = ?
     AND DEL_YN = 'N'
     FOR UPDATE`;

/** 플랫폼 수정 (이름·소개·주소·아이콘·노출) — platformNm, iconNm, summaryCn, descCn, playStoreUrl, webUrl, dispYn, 관리자ID, platformId */
export const Query_W_Dawon_HOM_PLT_LST_510000_000006 = `
  UPDATE TB_HOM_PLATFORM
     SET PLATFORM_NM = ?, ICON_NM = ?, SUMMARY_CN = ?, DESC_CN = ?, PLAY_STORE_URL = ?, WEB_URL = ?, DISP_YN = ?,
         MOD_USER_ID = ?, MOD_DT = CURRENT_TIMESTAMP
   WHERE PLATFORM_ID = ?`;

/** 노출 순서 변경 (수정 일시는 그대로 — 다른 직원의 편집과 부딪히지 않게) — sortOrd, platformId */
export const Query_W_Dawon_HOM_PLT_LST_510000_000007 = `
  UPDATE TB_HOM_PLATFORM SET SORT_ORD = ?, MOD_DT = MOD_DT WHERE PLATFORM_ID = ?`;

/** 플랫폼 삭제 (논리 삭제) — 관리자ID, platformId */
export const Query_W_Dawon_HOM_PLT_LST_510000_000008 = `
  UPDATE TB_HOM_PLATFORM SET DEL_YN = 'Y', MOD_USER_ID = ?, MOD_DT = CURRENT_TIMESTAMP WHERE PLATFORM_ID = ?`;

/** 삭제한 플랫폼 복원 (같은 이름으로 다시 등록) — iconNm, summaryCn, descCn, playStoreUrl, webUrl, dispYn, sortOrd, 관리자ID, platformId */
export const Query_W_Dawon_HOM_PLT_LST_510000_000010 = `
  UPDATE TB_HOM_PLATFORM
     SET ICON_NM = ?, SUMMARY_CN = ?, DESC_CN = ?, PLAY_STORE_URL = ?, WEB_URL = ?, DISP_YN = ?, SORT_ORD = ?, DEL_YN = 'N',
         MOD_USER_ID = ?, MOD_DT = CURRENT_TIMESTAMP
   WHERE PLATFORM_ID = ?`;

/** 전체 플랫폼 순서 잠금 조회 (등록·순서 변경을 한 줄로 세움, FOR UPDATE) */
export const Query_W_Dawon_HOM_PLT_LST_510000_000011 = `
  SELECT PLATFORM_ID AS platformId, SORT_ORD AS sortOrd
    FROM TB_HOM_PLATFORM
   WHERE DEL_YN = 'N'
   ORDER BY SORT_ORD, PLATFORM_ID
     FOR UPDATE`;

/** 이 플랫폼을 쓰는 프로젝트 수 — platformId */
export const Query_W_Dawon_HOM_PLT_LST_510000_000012 = `
  SELECT COUNT(*) AS prjCnt FROM TB_PRJ WHERE PLATFORM_ID = ? AND DEL_YN = 'N'`;

/** 로고 저장 파일 정보 갱신 (지우면 NULL) — savePath, orgFileNm, ext, saveFileNm, 관리자ID, platformId */
export const Query_W_Dawon_HOM_PLT_LST_510000_000013 = `
  UPDATE TB_HOM_PLATFORM
     SET LOGO_SAVE_PATH = ?, LOGO_ORG_FILE_NM = ?, LOGO_FILE_EXT = ?, LOGO_SAVE_FILE_NM = ?, MOD_USER_ID = ?, MOD_DT = CURRENT_TIMESTAMP
   WHERE PLATFORM_ID = ?`;

/** QR 저장 파일 정보 갱신 (지우면 NULL) — savePath, orgFileNm, ext, saveFileNm, 관리자ID, platformId */
export const Query_W_Dawon_HOM_PLT_LST_510000_000014 = `
  UPDATE TB_HOM_PLATFORM
     SET QR_SAVE_PATH = ?, QR_ORG_FILE_NM = ?, QR_FILE_EXT = ?, QR_SAVE_FILE_NM = ?, MOD_USER_ID = ?, MOD_DT = CURRENT_TIMESTAMP
   WHERE PLATFORM_ID = ?`;

/** 미리보기 이미지 파일 조회 (숨긴 플랫폼 포함) — platformId */
export const Query_W_Dawon_HOM_PLT_LST_510000_000015 = `
  SELECT LOGO_SAVE_PATH AS logoSavePath, LOGO_SAVE_FILE_NM AS logoSaveFileNm, QR_SAVE_PATH AS qrSavePath, QR_SAVE_FILE_NM AS qrSaveFileNm
    FROM TB_HOM_PLATFORM
   WHERE PLATFORM_ID = ?
     AND DEL_YN = 'N'`;

/** 수정 일시 조회 (저장한 뒤 화면이 이어서 고칠 수 있게) — platformId */
export const Query_W_Dawon_HOM_PLT_LST_510000_000016 = `
  SELECT MOD_DT AS modDt FROM TB_HOM_PLATFORM WHERE PLATFORM_ID = ?`;
