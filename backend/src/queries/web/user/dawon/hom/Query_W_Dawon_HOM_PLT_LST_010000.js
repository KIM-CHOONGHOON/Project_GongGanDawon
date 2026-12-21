// Query_W_Dawon_HOM_PLT_LST_010000 — 공간다원 홈 (WEB 일반 사용자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_HOM_PLT_LST_010000 (공간다원 홈).md §2
// Query ID 1개 = SQL 1개. 값은 Placeholder(?) 로만 바인딩합니다.

/** 노출 플랫폼 목록 (순서, 영상 수, 로고·QR 저장 파일 위치 — 위치는 Service 에서 확인 후 응답에서 제외) */
export const Query_W_Dawon_HOM_PLT_LST_010000_000001 = `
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
export const Query_W_Dawon_HOM_PLT_LST_010000_000002 = `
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
export const Query_W_Dawon_HOM_PLT_LST_010000_000003 = `
SELECT N.HOM_NOTICE_ID AS homNoticeId,
       N.NOTICE_TITLE  AS noticeTitle,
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

/** 번호별 당일 문자 건수 (MOBILE_HASH, 실제 발송 시도 SENT·FAILED 만) — 바인딩: mobileHash */
export const Query_W_Dawon_HOM_PLT_LST_010000_000004 = `
SELECT COUNT(*) AS dayCnt
  FROM TB_HOM_SMS_LOG
 WHERE MOBILE_HASH = ?
   AND REG_DT >= CURDATE()
   AND SEND_STS_CD IN ('SENT', 'FAILED')
`;

/** IP별 당일·1분 문자 건수 (REQ_IP_HASH, 차단 포함 전체 요청) — 바인딩: ipHash */
export const Query_W_Dawon_HOM_PLT_LST_010000_000005 = `
SELECT COALESCE(SUM(REG_DT >= CURDATE()), 0)                    AS dayCnt,
       COALESCE(SUM(REG_DT >= NOW() - INTERVAL 1 MINUTE), 0)    AS minuteCnt
  FROM TB_HOM_SMS_LOG
 WHERE REQ_IP_HASH = ?
   AND REG_DT >= LEAST(CURDATE(), NOW() - INTERVAL 1 MINUTE)
`;

/** 문자 대상 플랫폼 확인 (노출 중, Google Play 주소 있음) — 바인딩: platformId */
export const Query_W_Dawon_HOM_PLT_LST_010000_000006 = `
SELECT P.PLATFORM_ID    AS platformId,
       P.PLATFORM_NM    AS platformNm,
       P.PLAY_STORE_URL AS playStoreUrl
  FROM TB_HOM_PLATFORM P
 WHERE P.PLATFORM_ID = ?
   AND P.DISP_YN = 'Y'
   AND P.DEL_YN = 'N'
   AND P.PLAY_STORE_URL IS NOT NULL
   AND P.PLAY_STORE_URL <> ''
`;

/** 문자 발송 이력 등록 (해시·결과, 번호 미저장)
 *  바인딩: homSmsLogId, platformId, channelCd, mobileHash, reqIpHash, agreeYn, sendStsCd, failCd, regUserId, modUserId */
export const Query_W_Dawon_HOM_PLT_LST_010000_000007 = `
INSERT INTO TB_HOM_SMS_LOG
       (HOM_SMS_LOG_ID, PLATFORM_ID, CHANNEL_CD, MOBILE_HASH, REQ_IP_HASH,
        AGREE_YN, SEND_STS_CD, FAIL_CD, REG_USER_ID, MOD_USER_ID)
VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`;

/** 플랫폼 로고·QR 저장 파일 조회 (노출 중 플랫폼) — 바인딩: platformId */
export const Query_W_Dawon_HOM_PLT_LST_010000_000008 = `
SELECT P.PLATFORM_ID       AS platformId,
       P.LOGO_SAVE_PATH    AS logoSavePath,
       P.LOGO_SAVE_FILE_NM AS logoSaveFileNm,
       P.QR_SAVE_PATH      AS qrSavePath,
       P.QR_SAVE_FILE_NM   AS qrSaveFileNm
  FROM TB_HOM_PLATFORM P
 WHERE P.PLATFORM_ID = ?
   AND P.DISP_YN = 'Y'
   AND P.DEL_YN = 'N'
`;
