// Query_W_Dawon_HOM_STF_DSH_530000 — 앱 링크 문자 발송 현황 (WEB 관리자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_HOM_STF_DSH_530000 (앱 링크 문자 발송 현황).md §2 · 2027-01-01 작성 (D-65)
// 휴대전화·IP 해시는 응답하지 않습니다. 반복 요청 출처만 IP 해시 앞 8자리로 구분합니다.

// fromDt, toDt(그날 끝까지), platformId ×2, channelCd ×2
const WHERE = `
   WHERE S.REG_DT >= ? AND S.REG_DT < DATE_ADD(?, INTERVAL 1 DAY)
     AND (? IS NULL OR S.PLATFORM_ID = ?)
     AND (? IS NULL OR S.CHANNEL_CD = ?)`;

/** 일자·결과별 집계 — 기간·플랫폼·채널 */
export const Query_W_Dawon_HOM_STF_DSH_530000_000001 = `
  SELECT DATE_FORMAT(S.REG_DT, '%Y-%m-%d') AS dt, SUM(S.SEND_STS_CD = 'SENT') AS sentCnt, SUM(S.SEND_STS_CD = 'FAILED') AS failedCnt, SUM(S.SEND_STS_CD = 'BLOCKED') AS blockedCnt
    FROM TB_HOM_SMS_LOG S${WHERE}
   GROUP BY dt`;

/** 실패·차단 사유별 건수 — 기간·플랫폼·채널 */
export const Query_W_Dawon_HOM_STF_DSH_530000_000002 = `
  SELECT S.SEND_STS_CD AS sendStsCd, S.FAIL_CD AS failCd, COUNT(*) AS cnt
    FROM TB_HOM_SMS_LOG S${WHERE}
     AND S.SEND_STS_CD <> 'SENT'
   GROUP BY S.SEND_STS_CD, S.FAIL_CD
   ORDER BY cnt DESC`;

/** 반복 요청 출처 상위 20 (2건 이상, IP 해시 앞 8자리) — 기간·플랫폼·채널 */
export const Query_W_Dawon_HOM_STF_DSH_530000_000003 = `
  SELECT LEFT(S.REQ_IP_HASH, 8) AS ipHashPrefix, COUNT(*) AS reqCnt, SUM(S.SEND_STS_CD = 'BLOCKED') AS blockedCnt, MAX(S.REG_DT) AS lastDt
    FROM TB_HOM_SMS_LOG S${WHERE}
   GROUP BY S.REQ_IP_HASH
  HAVING COUNT(*) >= 2
   ORDER BY reqCnt DESC, lastDt DESC
   LIMIT 20`;

/** 발송 목록 (페이징, 해시 미포함) — 기간·플랫폼·채널, sendStsCd ×2, size, offset */
export const Query_W_Dawon_HOM_STF_DSH_530000_000004 = `
  SELECT S.HOM_SMS_LOG_ID AS homSmsLogId, S.REG_DT AS regDt, P.PLATFORM_NM AS platformNm, S.CHANNEL_CD AS channelCd, S.SEND_STS_CD AS sendStsCd, S.FAIL_CD AS failCd
    FROM TB_HOM_SMS_LOG S
    JOIN TB_HOM_PLATFORM P ON P.PLATFORM_ID = S.PLATFORM_ID${WHERE}
     AND (? IS NULL OR S.SEND_STS_CD = ?)
   ORDER BY S.HOM_SMS_LOG_ID DESC
   LIMIT ? OFFSET ?`;

/** 발송 건수 — 기간·플랫폼·채널, sendStsCd ×2 */
export const Query_W_Dawon_HOM_STF_DSH_530000_000005 = `
  SELECT COUNT(*) AS totalCnt FROM TB_HOM_SMS_LOG S${WHERE}
     AND (? IS NULL OR S.SEND_STS_CD = ?)`;

/** 플랫폼 목록 (검색 조건, 삭제 포함) */
export const Query_W_Dawon_HOM_STF_DSH_530000_000006 = `
  SELECT PLATFORM_ID AS platformId, PLATFORM_NM AS platformNm FROM TB_HOM_PLATFORM ORDER BY DEL_YN, SORT_ORD, PLATFORM_ID`;
