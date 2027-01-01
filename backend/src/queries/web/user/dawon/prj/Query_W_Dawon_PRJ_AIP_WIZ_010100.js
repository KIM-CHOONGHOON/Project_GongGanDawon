// Query_W_Dawon_PRJ_AIP_WIZ_010100 — AI 프롬프트 생성 마법사 (WEB 직원 전용, PRJ, 2027-01-01)
// 거래별 MD: docs/Web/Dawon/W_Dawon_PRJ_AIP_WIZ_010100 (AI 프롬프트 생성 마법사).md §2

/** 프로젝트 선택 목록 (종료 제외) */
export const Query_W_Dawon_PRJ_AIP_WIZ_010100_000001 = `
  SELECT PRJ_ID AS prjId, PRJ_NM AS prjNm, PRJ_CD AS prjCd
    FROM TB_PRJ
   WHERE DEL_YN = 'N' AND PRJ_STS_CD <> 'CLOSED'
   ORDER BY MOD_DT DESC, PRJ_ID DESC`;

/** 공통 코드 (이 화면이 쓰는 그룹) */
export const Query_W_Dawon_PRJ_AIP_WIZ_010100_000002 = `
  SELECT G.GRP_CD AS grpCd, D.DTL_CD AS dtlCd, D.DTL_NM AS dtlNm
    FROM TB_COMM_CODE_GRP G
    JOIN TB_COMM_CODE_DTL D
      ON D.CODE_GRP_ID = G.CODE_GRP_ID
     AND D.USE_YN = 'Y'
   WHERE G.GRP_CD IN ('PRJ_TYPE', 'PRJ_LRG', 'STACK_WEB', 'STACK_APP', 'STACK_BACK', 'STACK_DB', 'AUTH_WEB', 'AUTH_APP', 'UT_STS', 'PROMPT_STS')
   ORDER BY G.GRP_CD, D.SORT_ORD`;

/** 프로젝트 상세 (발주처는 있는지만) — prjId */
export const Query_W_Dawon_PRJ_AIP_WIZ_010100_000003 = `
  SELECT PRJ_ID AS prjId, PRJ_CD AS prjCd, PRJ_NM AS prjNm, PRJ_TYPE_CD AS prjTypeCd, PRJ_STS_CD AS prjStsCd,
         ROOT_PATH AS rootPath, STORAGE_PATH AS storagePath, WEB_URL AS webUrl, API_URL AS apiUrl, CONCEPT_CN AS conceptCn,
         WEB_YN AS webYn, APP_YN AS appYn, IOS_YN AS iosYn, WEB_STACK_CD AS webStackCd, APP_STACK_CD AS appStackCd,
         BACK_STACK_CD AS backStackCd, DB_CD AS dbCd, ENV_KEY_CN AS envKeyCn, AUTH_WEB_CDS AS authWebCds, AUTH_APP_CDS AS authAppCds,
         VERSION_NO AS versionNo, MOD_DT AS modDt
    FROM TB_PRJ
   WHERE PRJ_ID = ? AND DEL_YN = 'N'`;

/** 업무 분류 목록 — prjId */
export const Query_W_Dawon_PRJ_AIP_WIZ_010100_000004 = `
  SELECT LRG_CD AS lrgCd, MID_NM AS midNm, DIRECTION_CN AS directionCn, FOCUS_CN AS focusCn, PROMPT_YN AS promptYn
    FROM TB_PRJ_DOMAIN
   WHERE PRJ_ID = ? AND DEL_YN = 'N'
   ORDER BY DOMAIN_SEQ`;

/** 우선순위·시험 상태 — prjId */
export const Query_W_Dawon_PRJ_AIP_WIZ_010100_000005 = `
  SELECT G.GATE_SEQ AS gateSeq, G.GATE_NM AS gateNm, G.TARGET_CN AS targetCn, G.UT_STS_CD AS utStsCd,
         G.EVIDENCE_CN AS evidenceCn, G.CHECK_DT AS checkDt, U.USER_NM AS checkUserNm
    FROM TB_PRJ_GATE G
    LEFT JOIN TB_USER U ON U.USER_ID = G.CHECK_USER_ID
   WHERE G.PRJ_ID = ?
   ORDER BY G.GATE_SEQ`;

/** 프롬프트 버전 목록 (본문 제외, 마지막 처리 사유) — prjId */
export const Query_W_Dawon_PRJ_AIP_WIZ_010100_000006 = `
  SELECT R.PROMPT_ID AS promptId, R.VER_NO AS verNo, R.PROMPT_STS_CD AS promptStsCd, R.REQ_DT AS reqDt, R.APPR_DT AS apprDt,
         R.MOD_DT AS modDt, Q.USER_NM AS reqUserNm, A.USER_NM AS apprUserNm,
         (SELECT H.REASON_CN FROM TB_PRJ_APPR H WHERE H.PROMPT_ID = R.PROMPT_ID ORDER BY H.APPR_ID DESC LIMIT 1) AS reasonCn
    FROM TB_PRJ_PROMPT R
    LEFT JOIN TB_USER Q ON Q.USER_ID = R.REQ_USER_ID
    LEFT JOIN TB_USER A ON A.USER_ID = R.APPR_USER_ID
   WHERE R.PRJ_ID = ?
   ORDER BY R.VER_NO DESC`;

/** 프로젝트 잠금 조회 (FOR UPDATE) — prjId */
export const Query_W_Dawon_PRJ_AIP_WIZ_010100_000007 = `
  SELECT PRJ_ID AS prjId, PRJ_CD AS prjCd, PRJ_STS_CD AS prjStsCd, CLIENT_NM AS clientNm, VERSION_NO AS versionNo
    FROM TB_PRJ
   WHERE PRJ_ID = ? AND DEL_YN = 'N'
     FOR UPDATE`;

/** 개념·기술·인증 저장 (버전 +1) — prjNm, 유형, 루트, 저장소, 화면 주소, API 주소, 개념, 웹·앱·iOS, 웹·앱·서버 기술, DB, 환경 변수 이름, 웹 인증, 앱 인증, 수정자ID, prjId */
export const Query_W_Dawon_PRJ_AIP_WIZ_010100_000008 = `
  UPDATE TB_PRJ
     SET PRJ_NM = ?, PRJ_TYPE_CD = ?, ROOT_PATH = ?, STORAGE_PATH = ?, WEB_URL = ?, API_URL = ?, CONCEPT_CN = ?,
         WEB_YN = ?, APP_YN = ?, IOS_YN = ?, WEB_STACK_CD = ?, APP_STACK_CD = ?, BACK_STACK_CD = ?, DB_CD = ?,
         ENV_KEY_CN = ?, AUTH_WEB_CDS = ?, AUTH_APP_CDS = ?,
         VERSION_NO = VERSION_NO + 1, MOD_USER_ID = ?, MOD_DT = CURRENT_TIMESTAMP
   WHERE PRJ_ID = ?`;

/** 업무 분류 비우기 (논리 삭제, 이어서 _000010 으로 다시 채움) — 수정자ID, prjId */
export const Query_W_Dawon_PRJ_AIP_WIZ_010100_000009 = `
  UPDATE TB_PRJ_DOMAIN SET DEL_YN = 'Y', MOD_USER_ID = ? WHERE PRJ_ID = ? AND DEL_YN = 'N'`;

/** 업무 분류 저장 (같은 순서의 행은 다시 씀) — prjId, 순서, 대분류, 중분류, 개발 방향, 중점 관리, 반영 여부, 등록자ID ×2 */
export const Query_W_Dawon_PRJ_AIP_WIZ_010100_000010 = `
  INSERT INTO TB_PRJ_DOMAIN (PRJ_ID, DOMAIN_SEQ, LRG_CD, MID_NM, DIRECTION_CN, FOCUS_CN, PROMPT_YN, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  ON DUPLICATE KEY UPDATE LRG_CD = VALUES(LRG_CD), MID_NM = VALUES(MID_NM), DIRECTION_CN = VALUES(DIRECTION_CN),
         FOCUS_CN = VALUES(FOCUS_CN), PROMPT_YN = VALUES(PROMPT_YN), DEL_YN = 'N', MOD_USER_ID = VALUES(MOD_USER_ID)`;

/** 우선순위 이름·통과 기준 저장 — 이름, 통과 기준, 수정자ID, prjId, 순서 */
export const Query_W_Dawon_PRJ_AIP_WIZ_010100_000011 = `
  UPDATE TB_PRJ_GATE SET GATE_NM = ?, TARGET_CN = ?, MOD_USER_ID = ? WHERE PRJ_ID = ? AND GATE_SEQ = ?`;

/** 최신 프롬프트 잠금 조회 (FOR UPDATE) — prjId */
export const Query_W_Dawon_PRJ_AIP_WIZ_010100_000012 = `
  SELECT PROMPT_ID AS promptId, VER_NO AS verNo, PROMPT_STS_CD AS promptStsCd, REQ_USER_ID AS reqUserId
    FROM TB_PRJ_PROMPT
   WHERE PRJ_ID = ?
   ORDER BY VER_NO DESC
   LIMIT 1
     FOR UPDATE`;

/** 새 버전 초안 등록 (승인된 버전 다음) — promptId, prjId, verNo, 전문, 등록자ID ×2 */
export const Query_W_Dawon_PRJ_AIP_WIZ_010100_000013 = `
  INSERT INTO TB_PRJ_PROMPT (PROMPT_ID, PRJ_ID, VER_NO, PROMPT_STS_CD, PROMPT_CN, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, ?, 'DRAFT', ?, ?, ?)`;

/** 초안 본문 갱신 (반려된 건은 다시 초안) — 전문, 수정자ID, promptId */
export const Query_W_Dawon_PRJ_AIP_WIZ_010100_000014 = `
  UPDATE TB_PRJ_PROMPT
     SET PROMPT_STS_CD = 'DRAFT', PROMPT_CN = ?, MOD_USER_ID = ?
   WHERE PROMPT_ID = ? AND PROMPT_STS_CD IN ('DRAFT', 'REJECTED')`;

/** 승인 요청 — 전문, 요청자ID, 수정자ID, promptId */
export const Query_W_Dawon_PRJ_AIP_WIZ_010100_000015 = `
  UPDATE TB_PRJ_PROMPT
     SET PROMPT_STS_CD = 'READY', PROMPT_CN = ?, REQ_USER_ID = ?, REQ_DT = CURRENT_TIMESTAMP,
         APPR_USER_ID = NULL, APPR_DT = NULL, MOD_USER_ID = ?
   WHERE PROMPT_ID = ?`;

/** 승인 요청 취소 — 수정자ID, promptId */
export const Query_W_Dawon_PRJ_AIP_WIZ_010100_000016 = `
  UPDATE TB_PRJ_PROMPT
     SET PROMPT_STS_CD = 'DRAFT', REQ_USER_ID = NULL, REQ_DT = NULL, MOD_USER_ID = ?
   WHERE PROMPT_ID = ? AND PROMPT_STS_CD = 'READY'`;

/** 승인 이력 등록 — apprId, promptId, 처리(REQUEST/CANCEL), 등록자ID ×2 */
export const Query_W_Dawon_PRJ_AIP_WIZ_010100_000017 = `
  INSERT INTO TB_PRJ_APPR (APPR_ID, PROMPT_ID, APPR_ACT_CD, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, ?, ?, ?)`;

/** 승인할 수 있는 직원 관리자 (본인 제외) — userId */
export const Query_W_Dawon_PRJ_AIP_WIZ_010100_000018 = `
  SELECT USER_ID AS userId
    FROM TB_USER
   WHERE USER_ROLE_CD = 'ADMIN' AND USER_TYPE_CD = 'STAFF' AND USER_STS_CD = 'ACTIVE' AND DEL_YN = 'N'
     AND USER_ID <> ?`;

/** 승인 요청 알림 등록 — noticeId, 수신자ID, 제목, 내용, promptId, 등록자ID ×2 */
export const Query_W_Dawon_PRJ_AIP_WIZ_010100_000019 = `
  INSERT INTO TB_NOTICE_MSG (NOTICE_ID, RCV_USER_ID, NOTICE_TYPE_CD, NOTICE_TITLE, NOTICE_CN, LINK_PGM_ID, REF_ID, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, 'SYSTEM', ?, ?, 'W_Dawon_PRJ_AIP_APR_510100', ?, ?, ?)`;

/** 시험 결과 저장 — 상태, 증빙, 확인자ID, 수정자ID, prjId, 순서 */
export const Query_W_Dawon_PRJ_AIP_WIZ_010100_000020 = `
  UPDATE TB_PRJ_GATE
     SET UT_STS_CD = ?, EVIDENCE_CN = ?, CHECK_USER_ID = ?, CHECK_DT = CURRENT_TIMESTAMP, MOD_USER_ID = ?
   WHERE PRJ_ID = ? AND GATE_SEQ = ?`;

/** 통과 표시 되돌리기 (통과 기준이 바뀌었거나 앞 순위가 통과가 아닐 때, 증빙은 남김) — 수정자ID, prjId, 시작 순서 */
export const Query_W_Dawon_PRJ_AIP_WIZ_010100_000021 = `
  UPDATE TB_PRJ_GATE
     SET UT_STS_CD = 'WAIT', MOD_USER_ID = ?
   WHERE PRJ_ID = ? AND GATE_SEQ >= ? AND UT_STS_CD = 'PASSED'`;

/** 버전 본문 — promptId */
export const Query_W_Dawon_PRJ_AIP_WIZ_010100_000022 = `
  SELECT PROMPT_ID AS promptId, VER_NO AS verNo, PROMPT_STS_CD AS promptStsCd, PROMPT_CN AS promptCn
    FROM TB_PRJ_PROMPT
   WHERE PROMPT_ID = ?`;
