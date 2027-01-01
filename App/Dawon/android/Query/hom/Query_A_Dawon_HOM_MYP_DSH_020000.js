// Query_A_Dawon_HOM_MYP_DSH_020000 — 회원 홈 (안드로이드, 2027-01-01 D-72)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_HOM_MYP_DSH_020000 (회원 홈).md §2 · 2027-01-01 작성 (D-65)

/** 내 정보 (이름·대화명·회원 구분) — userId */
export const Query_A_Dawon_HOM_MYP_DSH_020000_000001 = `
  SELECT USER_NM AS userNm, NULLIF(NICK_NM, '') AS nickNm, USER_TYPE_CD AS userTypeCd
    FROM TB_USER
   WHERE USER_ID = ?`;

/** 대상별 공지 (게시 중, 고정 우선 최근 20건) — 쉼표로 이은 대상 코드 */
export const Query_A_Dawon_HOM_MYP_DSH_020000_000002 = `
  SELECT HOM_NOTICE_ID AS homNoticeId, NOTICE_TARGET_CD AS noticeTargetCd, NOTICE_TITLE AS noticeTitle, NOTICE_CN AS noticeCn,
         PIN_YN AS pinYn, POST_START_DT AS postStartDt
    FROM TB_HOM_NOTICE
   WHERE FIND_IN_SET(NOTICE_TARGET_CD, ?) > 0
     AND DEL_YN = 'N'
     AND POST_START_DT <= NOW()
     AND (POST_END_DT IS NULL OR POST_END_DT > NOW())
   ORDER BY PIN_YN DESC, POST_START_DT DESC, HOM_NOTICE_ID DESC
   LIMIT 20`;

/** 플랫폼 바로가기 (노출, 순서) */
export const Query_A_Dawon_HOM_MYP_DSH_020000_000003 = `
  SELECT PLATFORM_ID AS platformId, PLATFORM_NM AS platformNm, ICON_NM AS iconNm, SUMMARY_CN AS summaryCn,
         PLAY_STORE_URL AS playStoreUrl, WEB_URL AS webUrl,
         LOGO_SAVE_PATH AS logoSavePath, LOGO_SAVE_FILE_NM AS logoSaveFileNm, QR_SAVE_PATH AS qrSavePath, QR_SAVE_FILE_NM AS qrSaveFileNm,
         UNIX_TIMESTAMP(MOD_DT) AS imgVer
    FROM TB_HOM_PLATFORM
   WHERE DISP_YN = 'Y'
     AND DEL_YN = 'N'
   ORDER BY SORT_ORD, PLATFORM_ID`;

/** 오늘 내 일정 수와 내가 완료한 수 (달력의 "내 일정"과 같은 조건) — userId, userId */
export const Query_A_Dawon_HOM_MYP_DSH_020000_000004 = `
  SELECT COUNT(*) AS todayTaskCnt, COALESCE(SUM(MY.TASK_STS_CD = 'DONE'), 0) AS todayDoneCnt
    FROM TB_TASK_MBR MY
    JOIN TB_TASK_ITEM T ON T.TASK_ID = MY.TASK_ID AND T.DEL_YN = 'N'
    JOIN TB_CHAT_ROOM R ON R.ROOM_ID = T.ROOM_ID AND R.DEL_YN = 'N'
    JOIN TB_CHAT_ROOM_MBR RM ON RM.ROOM_ID = T.ROOM_ID AND RM.USER_ID = ? AND RM.LEAVE_YN = 'N'
   WHERE MY.USER_ID = ?
     AND MY.DEL_YN = 'N'
     AND COALESCE(T.START_DT, T.DUE_DT) < DATE_ADD(CURDATE(), INTERVAL 1 DAY)
     AND COALESCE(T.CHANGED_DUE_DT, T.DUE_DT) >= CURDATE()`;

/** 안 읽은 대화방 수 (대화방 목록과 같은 조건, 내가 차단한 1:1 방 제외) — userId */
export const Query_A_Dawon_HOM_MYP_DSH_020000_000005 = `
  SELECT COUNT(*) AS unreadRoomCnt
    FROM TB_CHAT_ROOM_MBR ME
    JOIN TB_CHAT_ROOM R ON R.ROOM_ID = ME.ROOM_ID AND R.DEL_YN = 'N'
   WHERE ME.USER_ID = ?
     AND ME.LEAVE_YN = 'N'
     AND EXISTS (SELECT 1 FROM TB_CHAT_MSG M
                  WHERE M.ROOM_ID = ME.ROOM_ID
                    AND M.DEL_YN = 'N'
                    AND M.SEND_USER_ID <> ME.USER_ID
                    AND M.MSG_ID > COALESCE(ME.LAST_READ_MSG_ID, ''))
     AND NOT (R.ROOM_TYPE_CD = 'DIRECT' AND EXISTS (
           SELECT 1 FROM TB_CHAT_ROOM_MBR O
             JOIN TB_USER_FRIEND F ON F.USER_ID = ME.USER_ID AND F.FRIEND_USER_ID = O.USER_ID AND F.FRIEND_STS_CD = 'BLOCKED' AND F.DEL_YN = 'N'
            WHERE O.ROOM_ID = R.ROOM_ID AND O.USER_ID <> ME.USER_ID))`;

/** 받은 요청 수 (친구 요청·그룹 가입 요청, 친구 메뉴 배지와 같은 조건) — userId, userId */
export const Query_A_Dawon_HOM_MYP_DSH_020000_000006 = `
  SELECT (SELECT COUNT(*)
            FROM TB_USER_FRIEND F
            JOIN TB_USER_FRIEND B ON B.USER_ID = F.FRIEND_USER_ID AND B.FRIEND_USER_ID = F.USER_ID AND B.FRIEND_STS_CD = 'REQUESTED' AND B.DEL_YN = 'N'
            JOIN TB_USER U ON U.USER_ID = F.FRIEND_USER_ID AND U.USER_STS_CD = 'ACTIVE' AND U.DEL_YN = 'N'
           WHERE F.USER_ID = ? AND F.FRIEND_STS_CD = 'RECEIVED' AND F.DEL_YN = 'N') AS friendReqCnt,
         (SELECT COUNT(*) FROM TB_MEMBER_GROUP G WHERE G.USER_ID = ? AND G.JOIN_STS_CD = 'REQUESTED' AND G.DEL_YN = 'N') AS joinReqCnt`;
