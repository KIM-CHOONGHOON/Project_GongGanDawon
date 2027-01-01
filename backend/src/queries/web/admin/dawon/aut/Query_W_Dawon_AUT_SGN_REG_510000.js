// Query_W_Dawon_AUT_SGN_REG_510000 — 가입·인증 현황 (WEB 관리자, 조회만)
// 거래별 MD: docs/Web/Dawon/W_Dawon_AUT_SGN_REG_510000 (가입·인증 현황).md §2 · 2027-01-01 작성 (D-66)
// 인증번호·번호·IP 해시는 응답하지 않습니다. IP 암호문은 Service 가 가려서 보냅니다.

/** 일자별 가입 수 (기간) — fromDt, toDt */
export const Query_W_Dawon_AUT_SGN_REG_510000_000001 = `
  SELECT DATE_FORMAT(REG_DT, '%Y-%m-%d') AS dt, COUNT(*) AS joinCnt
    FROM TB_USER
   WHERE REG_DT >= ? AND REG_DT < DATE_ADD(?, INTERVAL 1 DAY)
   GROUP BY dt`;

/** 일자·용도별 인증번호 발송·성공·실패(5번 틀림)·만료 (기간) — fromDt, toDt */
export const Query_W_Dawon_AUT_SGN_REG_510000_000002 = `
  SELECT DATE_FORMAT(REG_DT, '%Y-%m-%d') AS dt, SMS_PURPOSE_CD AS smsPurposeCd, COUNT(*) AS sendCnt,
         SUM(VERIFY_DT IS NOT NULL) AS verifyCnt,
         SUM(VERIFY_DT IS NULL AND TRY_CNT >= 5) AS failCnt,
         SUM(VERIFY_DT IS NULL AND TRY_CNT < 5 AND EXPIRE_DT <= NOW()) AS expireCnt
    FROM TB_AUTH_SMS
   WHERE REG_DT >= ? AND REG_DT < DATE_ADD(?, INTERVAL 1 DAY)
   GROUP BY dt, SMS_PURPOSE_CD`;

/** IP별 발송 상위 20 (2건 이상, 기간) — fromDt, toDt */
export const Query_W_Dawon_AUT_SGN_REG_510000_000003 = `
  SELECT MAX(REQ_IP_ENC) AS ipEnc, COUNT(*) AS sendCnt, SUM(VERIFY_DT IS NOT NULL) AS verifyCnt, MAX(REG_DT) AS lastDt
    FROM TB_AUTH_SMS
   WHERE REG_DT >= ? AND REG_DT < DATE_ADD(?, INTERVAL 1 DAY)
   GROUP BY REQ_IP_HASH
  HAVING COUNT(*) >= 2
   ORDER BY sendCnt DESC, lastDt DESC
   LIMIT 20`;

/** 약관 유형별 동의 회원 수 (기간에 가입한 회원, 마지막 동의 기준) — fromDt, toDt */
export const Query_W_Dawon_AUT_SGN_REG_510000_000004 = `
  SELECT A.AGREE_TYPE_CD AS agreeTypeCd, SUM(A.AGREE_YN = 'Y') AS agreeCnt
    FROM TB_USER_AGREE A
    JOIN TB_USER U ON U.USER_ID = A.USER_ID
   WHERE U.REG_DT >= ? AND U.REG_DT < DATE_ADD(?, INTERVAL 1 DAY)
     AND A.AGREE_ID = (SELECT MAX(B.AGREE_ID) FROM TB_USER_AGREE B WHERE B.USER_ID = A.USER_ID AND B.AGREE_TYPE_CD = A.AGREE_TYPE_CD)
   GROUP BY A.AGREE_TYPE_CD`;

/** 번호 해제 이력 (다른 회원이 같은 번호로 인증해 해제됨, 기간, 페이징) — fromDt, toDt, size, offset */
export const Query_W_Dawon_AUT_SGN_REG_510000_000005 = `
  SELECT USER_ID AS userId, USER_NM AS userNm, EMAIL_ENC AS emailEnc, MOBILE_RELEASE_DT AS mobileReleaseDt, USER_STS_CD AS userStsCd,
         CASE WHEN MOBILE_HASH IS NULL THEN 'N' ELSE 'Y' END AS mobileYn
    FROM TB_USER
   WHERE DEL_YN = 'N' AND MOBILE_RELEASE_DT >= ? AND MOBILE_RELEASE_DT < DATE_ADD(?, INTERVAL 1 DAY)
   ORDER BY MOBILE_RELEASE_DT DESC, USER_ID
   LIMIT ? OFFSET ?`;

/** 번호 해제 건수 — fromDt, toDt */
export const Query_W_Dawon_AUT_SGN_REG_510000_000006 = `
  SELECT COUNT(*) AS totalCnt
    FROM TB_USER
   WHERE DEL_YN = 'N' AND MOBILE_RELEASE_DT >= ? AND MOBILE_RELEASE_DT < DATE_ADD(?, INTERVAL 1 DAY)`;
