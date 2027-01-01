// Query_W_Dawon_MBR_INV_REG_520000 — 초대 현황 (WEB 관리자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_MBR_INV_REG_520000 (초대 현황).md §2 · 2027-01-01 작성 (D-68)
// 초대 코드는 조회하지 않습니다(유효한 코드는 누구나 가입에 쓸 수 있음). 받는 사람의 번호는 저장하지 않으므로 없습니다.
// 배송 분리(D-53)로 친구·그룹 초대만 다룹니다. 기한이 지난 초대는 EXPIRED 로 계산합니다.

const STS = `CASE WHEN I.INVITE_STS_CD = 'ISSUED' AND I.EXPIRE_DT <= NOW() THEN 'EXPIRED' ELSE I.INVITE_STS_CD END`;
const PERIOD = `I.DEL_YN = 'N' AND I.INVITE_TYPE_CD IN ('FRIEND', 'GROUP') AND I.REG_DT >= ? AND I.REG_DT < DATE_ADD(?, INTERVAL 1 DAY)`;
// fromDt, toDt, inviteTypeCd ×2, inviteStsCd ×2, 초대한 회원 like ×2
const WHERE = `
   WHERE ${PERIOD} AND (? IS NULL OR I.INVITE_TYPE_CD = ?) AND (? IS NULL OR ${STS} = ?) AND (? IS NULL OR U.USER_NM LIKE ?)`;

/** 일자·유형별 발급·가입 전환 (기간) — fromDt, toDt */
export const Query_W_Dawon_MBR_INV_REG_520000_000001 = `
  SELECT DATE_FORMAT(I.REG_DT, '%Y-%m-%d') AS dt, I.INVITE_TYPE_CD AS inviteTypeCd, COUNT(*) AS issueCnt, SUM(I.INVITE_STS_CD = 'JOINED') AS joinCnt,
         SUM(${STS} = 'CANCELED') AS cancelCnt, SUM(${STS} = 'EXPIRED') AS expireCnt
    FROM TB_USER_INVITE I
   WHERE ${PERIOD}
   GROUP BY dt, I.INVITE_TYPE_CD`;

/** 초대자 상위 20 (발급 수·가입 수·지금 유효한 초대 수) — fromDt, toDt */
export const Query_W_Dawon_MBR_INV_REG_520000_000002 = `
  SELECT I.INVITER_USER_ID AS inviterUserId, U.USER_NM AS inviterNm, COUNT(*) AS issueCnt, SUM(I.INVITE_STS_CD = 'JOINED') AS joinCnt, SUM(${STS} = 'ISSUED') AS validCnt
    FROM TB_USER_INVITE I
    JOIN TB_USER U ON U.USER_ID = I.INVITER_USER_ID
   WHERE ${PERIOD}
   GROUP BY I.INVITER_USER_ID, U.USER_NM
   ORDER BY issueCnt DESC, joinCnt DESC, I.INVITER_USER_ID
   LIMIT 20`;

/** 초대 목록 (유형·상태·기간·초대한 회원 이름, 페이징) — 조건 8개, size, offset */
export const Query_W_Dawon_MBR_INV_REG_520000_000003 = `
  SELECT I.INVITE_ID AS inviteId, I.INVITE_TYPE_CD AS inviteTypeCd, ${STS} AS inviteStsCd, I.INVITER_USER_ID AS inviterUserId, U.USER_NM AS inviterNm, J.USER_NM AS joinUserNm,
         (SELECT MAX(G.GRP_NM) FROM TB_MEMBER_GROUP G WHERE G.GRP_ID = I.REF_ID) AS grpNm, I.EXPIRE_DT AS expireDt, I.JOIN_DT AS joinDt, I.REG_DT AS regDt
    FROM TB_USER_INVITE I
    JOIN TB_USER U ON U.USER_ID = I.INVITER_USER_ID
    LEFT JOIN TB_USER J ON J.USER_ID = I.JOIN_USER_ID${WHERE}
   ORDER BY I.INVITE_ID DESC
   LIMIT ? OFFSET ?`;

/** 초대 건수 — 조건 8개 */
export const Query_W_Dawon_MBR_INV_REG_520000_000004 = `
  SELECT COUNT(*) AS totalCnt FROM TB_USER_INVITE I JOIN TB_USER U ON U.USER_ID = I.INVITER_USER_ID${WHERE}`;

/** 초대자 유효 초대 잠금 조회 (FOR UPDATE) — inviterUserId */
export const Query_W_Dawon_MBR_INV_REG_520000_000005 = `
  SELECT INVITE_ID AS inviteId
    FROM TB_USER_INVITE
   WHERE INVITER_USER_ID = ? AND INVITE_STS_CD = 'ISSUED' AND EXPIRE_DT > NOW() AND DEL_YN = 'N'
     FOR UPDATE`;

/** 초대 일괄 취소 (CANCELED) — 관리자ID, inviterUserId */
export const Query_W_Dawon_MBR_INV_REG_520000_000006 = `
  UPDATE TB_USER_INVITE
     SET INVITE_STS_CD = 'CANCELED', MOD_USER_ID = ?
   WHERE INVITER_USER_ID = ? AND INVITE_STS_CD = 'ISSUED' AND EXPIRE_DT > NOW() AND DEL_YN = 'N'`;

/** 초대자 알림 등록 (사유) — noticeId, rcvUserId, title, cn, 관리자ID ×2 */
export const Query_W_Dawon_MBR_INV_REG_520000_000007 = `
  INSERT INTO TB_NOTICE_MSG (NOTICE_ID, RCV_USER_ID, NOTICE_TYPE_CD, NOTICE_TITLE, NOTICE_CN, LINK_PGM_ID, READ_YN, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, 'SYSTEM', ?, ?, 'W_Dawon_MBR_INV_REG_020000', 'N', ?, ?)`;
