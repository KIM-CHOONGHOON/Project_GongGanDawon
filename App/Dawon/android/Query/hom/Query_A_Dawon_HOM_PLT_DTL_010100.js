// Query_A_Dawon_HOM_PLT_DTL_010100 — 플랫폼 상세 (안드로이드, 공개, 2027-01-01 D-72)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_HOM_PLT_DTL_010100 (플랫폼 상세).md §2 · 2027-01-01 작성 (D-65)
// _000003~_000005(앱 링크 문자)는 보류했습니다 — 이미 앱을 쓰고 있어 Google Play 를 바로 엽니다 (2027-01-02, D-72).

/** 플랫폼 상세 (노출 중) — platformId */
export const Query_A_Dawon_HOM_PLT_DTL_010100_000001 = `
  SELECT PLATFORM_ID AS platformId, PLATFORM_NM AS platformNm, ICON_NM AS iconNm, SUMMARY_CN AS summaryCn, DESC_CN AS descCn,
         PLAY_STORE_URL AS playStoreUrl, WEB_URL AS webUrl,
         LOGO_SAVE_PATH AS logoSavePath, LOGO_SAVE_FILE_NM AS logoSaveFileNm, QR_SAVE_PATH AS qrSavePath, QR_SAVE_FILE_NM AS qrSaveFileNm,
         UNIX_TIMESTAMP(MOD_DT) AS imgVer
    FROM TB_HOM_PLATFORM
   WHERE PLATFORM_ID = ?
     AND DISP_YN = 'Y'
     AND DEL_YN = 'N'`;

/** 플랫폼 영상 목록 (노출, 순서) — platformId */
export const Query_A_Dawon_HOM_PLT_DTL_010100_000002 = `
  SELECT VIDEO_ID AS videoId, YOUTUBE_VIDEO_ID AS youtubeVideoId, VIDEO_TITLE AS videoTitle, DURATION_SEC AS durationSec
    FROM TB_HOM_VIDEO
   WHERE PLATFORM_ID = ?
     AND DISP_YN = 'Y'
     AND DEL_YN = 'N'
   ORDER BY SORT_ORD, VIDEO_ID`;

/** 다른 플랫폼 (노출, 순서) — platformId */
export const Query_A_Dawon_HOM_PLT_DTL_010100_000006 = `
  SELECT PLATFORM_ID AS platformId, PLATFORM_NM AS platformNm
    FROM TB_HOM_PLATFORM
   WHERE PLATFORM_ID <> ?
     AND DISP_YN = 'Y'
     AND DEL_YN = 'N'
   ORDER BY SORT_ORD, PLATFORM_ID`;
