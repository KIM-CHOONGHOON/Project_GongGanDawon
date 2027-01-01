// Query_A_Dawon_HOM_PLT_LST_010000 — 공간다원 홈 (안드로이드, 2027-01-01 D-72)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_HOM_PLT_LST_010000 (공간다원 홈).md §2
// Query ID 1개 = SQL 1개. 값은 Placeholder(?) 로만 바인딩합니다.

/** 노출 플랫폼 목록 (순서, 영상 수, 로고·QR 저장 파일 위치 — 위치는 Service 에서 확인 후 응답에서 제외) */
export const Query_A_Dawon_HOM_PLT_LST_010000_000001 = `
SELECT P.PLATFORM_ID       AS platformId,
       P.PLATFORM_NM       AS platformNm,
       P.ICON_NM           AS iconNm,
       P.SUMMARY_CN        AS summaryCn,
       P.DESC_CN           AS descCn,
       P.PLAY_STORE_URL    AS playStoreUrl,
       P.WEB_URL           AS webUrl,
       P.LOGO_SAVE_PATH    AS logoSavePath,
       P.LOGO_SAVE_FILE_NM AS logoSaveFileNm,
       P.QR_SAVE_PATH      AS qrSavePath,
       P.QR_SAVE_FILE_NM   AS qrSaveFileNm,
       UNIX_TIMESTAMP(P.MOD_DT) AS imgVer,
       (SELECT COUNT(*)
          FROM TB_HOM_VIDEO V
         WHERE V.PLATFORM_ID = P.PLATFORM_ID
           AND V.DISP_YN = 'Y'
           AND V.DEL_YN = 'N') AS videoCnt
  FROM TB_HOM_PLATFORM P
 WHERE P.DISP_YN = 'Y'
   AND P.DEL_YN = 'N'
 ORDER BY P.SORT_ORD, P.PLATFORM_ID
`;

/** 노출 영상 목록 (플랫폼 필터, 순서) — 바인딩: platformId, platformId (없으면 NULL) */
export const Query_A_Dawon_HOM_PLT_LST_010000_000002 = `
SELECT V.VIDEO_ID         AS videoId,
       V.PLATFORM_ID      AS platformId,
       P.PLATFORM_NM      AS platformNm,
       V.YOUTUBE_VIDEO_ID AS youtubeVideoId,
       V.VIDEO_TITLE      AS videoTitle,
       V.DURATION_SEC     AS durationSec
  FROM TB_HOM_VIDEO V
  JOIN TB_HOM_PLATFORM P
    ON P.PLATFORM_ID = V.PLATFORM_ID
   AND P.DISP_YN = 'Y'
   AND P.DEL_YN = 'N'
 WHERE V.DISP_YN = 'Y'
   AND V.DEL_YN = 'N'
   AND (? IS NULL OR V.PLATFORM_ID = ?)
 ORDER BY P.SORT_ORD, V.SORT_ORD, V.VIDEO_ID
`;

/** 전체 대상 공지 (게시 중, 고정 우선 최근 5건) */
export const Query_A_Dawon_HOM_PLT_LST_010000_000003 = `
SELECT N.HOM_NOTICE_ID AS homNoticeId,
       N.NOTICE_TITLE  AS noticeTitle,
       N.NOTICE_CN     AS noticeCn,
       N.PIN_YN        AS pinYn,
       DATE_FORMAT(N.POST_START_DT, '%Y-%m-%d %H:%i:%s') AS postStartDt
  FROM TB_HOM_NOTICE N
 WHERE N.NOTICE_TARGET_CD = 'ALL'
   AND N.DEL_YN = 'N'
   AND N.POST_START_DT <= NOW()
   AND (N.POST_END_DT IS NULL OR N.POST_END_DT > NOW())
 ORDER BY N.PIN_YN DESC, N.POST_START_DT DESC, N.HOM_NOTICE_ID DESC
 LIMIT 5
`;

// _000004~_000007(앱 링크 문자)은 보류했습니다 — 이미 앱을 쓰고 있어 Google Play 를 바로 엽니다 (2027-01-02, D-72).
