// Query_W_Dawon_HOM_PLT_DTL_510100 — 플랫폼 영상 관리 (WEB 관리자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_HOM_PLT_DTL_510100 (플랫폼 영상 관리).md §2 · 2027-01-01 작성 (D-65)

/** 플랫폼 목록 (고르기용, 삭제 제외, 영상 수) */
export const Query_W_Dawon_HOM_PLT_DTL_510100_000001 = `
  SELECT P.PLATFORM_ID AS platformId, P.PLATFORM_NM AS platformNm, P.DISP_YN AS dispYn,
         (SELECT COUNT(*) FROM TB_HOM_VIDEO V WHERE V.PLATFORM_ID = P.PLATFORM_ID AND V.DEL_YN = 'N') AS videoCnt
    FROM TB_HOM_PLATFORM P
   WHERE P.DEL_YN = 'N'
   ORDER BY P.SORT_ORD, P.PLATFORM_ID`;

/** 영상 목록 (숨김 포함, 순서) — platformId */
export const Query_W_Dawon_HOM_PLT_DTL_510100_000002 = `
  SELECT V.VIDEO_ID AS videoId, V.SORT_ORD AS sortOrd, V.YOUTUBE_VIDEO_ID AS youtubeVideoId, V.VIDEO_TITLE AS videoTitle,
         V.DURATION_SEC AS durationSec, V.DISP_YN AS dispYn, V.MOD_DT AS modDt, U.USER_NM AS modUserNm
    FROM TB_HOM_VIDEO V
    LEFT JOIN TB_USER U ON U.USER_ID = V.MOD_USER_ID
   WHERE V.PLATFORM_ID = ?
     AND V.DEL_YN = 'N'
   ORDER BY V.SORT_ORD, V.VIDEO_ID`;

/** 영상 중복 확인 (같은 플랫폼·영상 ID, 삭제 행 포함, FOR UPDATE) — platformId, youtubeVideoId */
export const Query_W_Dawon_HOM_PLT_DTL_510100_000003 = `
  SELECT VIDEO_ID AS videoId, DEL_YN AS delYn
    FROM TB_HOM_VIDEO
   WHERE PLATFORM_ID = ? AND YOUTUBE_VIDEO_ID = ?
     FOR UPDATE`;

/** 영상 등록 — videoId, platformId, youtubeVideoId, videoTitle, durationSec, dispYn, sortOrd, 관리자ID ×2 */
export const Query_W_Dawon_HOM_PLT_DTL_510100_000004 = `
  INSERT INTO TB_HOM_VIDEO (VIDEO_ID, PLATFORM_ID, YOUTUBE_VIDEO_ID, VIDEO_TITLE, DURATION_SEC, DISP_YN, SORT_ORD, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`;

/** 영상 잠금 조회 (FOR UPDATE) — videoId */
export const Query_W_Dawon_HOM_PLT_DTL_510100_000005 = `
  SELECT VIDEO_ID AS videoId, MOD_DT AS modDt
    FROM TB_HOM_VIDEO
   WHERE VIDEO_ID = ? AND DEL_YN = 'N'
     FOR UPDATE`;

/** 영상 수정 (제목·길이·노출) — videoTitle, durationSec, dispYn, 관리자ID, videoId */
export const Query_W_Dawon_HOM_PLT_DTL_510100_000006 = `
  UPDATE TB_HOM_VIDEO
     SET VIDEO_TITLE = ?, DURATION_SEC = ?, DISP_YN = ?, MOD_USER_ID = ?, MOD_DT = CURRENT_TIMESTAMP
   WHERE VIDEO_ID = ?`;

/** 노출 순서 변경 (수정 일시는 그대로) — sortOrd, videoId */
export const Query_W_Dawon_HOM_PLT_DTL_510100_000007 = `
  UPDATE TB_HOM_VIDEO SET SORT_ORD = ?, MOD_DT = MOD_DT WHERE VIDEO_ID = ?`;

/** 영상 삭제 (논리 삭제) — 관리자ID, videoId */
export const Query_W_Dawon_HOM_PLT_DTL_510100_000008 = `
  UPDATE TB_HOM_VIDEO SET DEL_YN = 'Y', MOD_USER_ID = ?, MOD_DT = CURRENT_TIMESTAMP WHERE VIDEO_ID = ?`;

/** 삭제한 영상 복원 (같은 영상 다시 등록) — youtubeVideoId, videoTitle, durationSec, dispYn, sortOrd, 관리자ID, videoId */
export const Query_W_Dawon_HOM_PLT_DTL_510100_000009 = `
  UPDATE TB_HOM_VIDEO
     SET YOUTUBE_VIDEO_ID = ?, VIDEO_TITLE = ?, DURATION_SEC = ?, DISP_YN = ?, SORT_ORD = ?, DEL_YN = 'N', MOD_USER_ID = ?, MOD_DT = CURRENT_TIMESTAMP
   WHERE VIDEO_ID = ?`;

/** 플랫폼 잠금 조회 (영상 등록·순서 변경을 한 줄로 세움, FOR UPDATE) — platformId */
export const Query_W_Dawon_HOM_PLT_DTL_510100_000010 = `
  SELECT PLATFORM_ID AS platformId FROM TB_HOM_PLATFORM WHERE PLATFORM_ID = ? AND DEL_YN = 'N' FOR UPDATE`;
