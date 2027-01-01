// Query_A_Dawon_MBR_NTC_LST_050000 — 알림함 (안드로이드, 2027-01-01 D-72)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_MBR_NTC_LST_050000 (알림함).md §2
// 모두 본인(RCV_USER_ID) 알림만, 최근 90일만 다룹니다.

const MINE = `
   WHERE RCV_USER_ID = ?
     AND REG_DT >= CURRENT_TIMESTAMP - INTERVAL 90 DAY`;
const FILTER = `
     AND (? = 'N' OR READ_YN = 'N')
     AND (? IS NULL OR NOTICE_TYPE_CD = ?)`;

/** 알림 목록 (최신순, 페이징) — userId, 안 읽음만 YN, noticeTypeCd ×2, size, offset */
export const Query_A_Dawon_MBR_NTC_LST_050000_000001 = `
  SELECT NOTICE_ID AS noticeId, NOTICE_TYPE_CD AS noticeTypeCd, NOTICE_TITLE AS noticeTitle, NOTICE_CN AS noticeCn,
         LINK_PGM_ID AS linkPgmId, REF_ID AS refId, READ_YN AS readYn, REG_DT AS regDt
    FROM TB_NOTICE_MSG${MINE}${FILTER}
   ORDER BY NOTICE_ID DESC
   LIMIT ? OFFSET ?`;

/** 알림 건수 — userId, 안 읽음만 YN, noticeTypeCd ×2 */
export const Query_A_Dawon_MBR_NTC_LST_050000_000002 = `
  SELECT COUNT(*) AS totalCnt
    FROM TB_NOTICE_MSG${MINE}${FILTER}`;

/** 안 읽은 알림 수 (종 모양 배지) — userId */
export const Query_A_Dawon_MBR_NTC_LST_050000_000003 = `
  SELECT COUNT(*) AS unreadCnt
    FROM TB_NOTICE_MSG${MINE}
     AND READ_YN = 'N'`;

/** 한 건 읽음 — userId(수정자), noticeId, userId */
export const Query_A_Dawon_MBR_NTC_LST_050000_000004 = `
  UPDATE TB_NOTICE_MSG
     SET READ_DT = CASE WHEN READ_YN = 'N' THEN CURRENT_TIMESTAMP ELSE READ_DT END,
         READ_YN = 'Y', MOD_USER_ID = ?
   WHERE NOTICE_ID = ?
     AND RCV_USER_ID = ?`;

/** 모두 읽음 — userId(수정자), userId */
export const Query_A_Dawon_MBR_NTC_LST_050000_000005 = `
  UPDATE TB_NOTICE_MSG
     SET READ_YN = 'Y', READ_DT = CURRENT_TIMESTAMP, MOD_USER_ID = ?
   WHERE RCV_USER_ID = ?
     AND READ_YN = 'N'`;

/** 내 알림인지 확인 — noticeId, userId */
export const Query_A_Dawon_MBR_NTC_LST_050000_000006 = `
  SELECT NOTICE_ID AS noticeId
    FROM TB_NOTICE_MSG
   WHERE NOTICE_ID = ?
     AND RCV_USER_ID = ?`;
