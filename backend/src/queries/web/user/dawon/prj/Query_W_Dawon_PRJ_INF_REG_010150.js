// Query_W_Dawon_PRJ_INF_REG_010150 — 프로젝트 기본정보 등록 (WEB 직원 전용, PRJ, 2027-01-01)
// 거래별 MD: docs/Web/Dawon/W_Dawon_PRJ_INF_REG_010150 (프로젝트 기본정보 등록).md §2

/** 공통 코드 (이 화면이 쓰는 그룹) */
export const Query_W_Dawon_PRJ_INF_REG_010150_000001 = `
  SELECT G.GRP_CD AS grpCd, D.DTL_CD AS dtlCd, D.DTL_NM AS dtlNm
    FROM TB_COMM_CODE_GRP G
    JOIN TB_COMM_CODE_DTL D
      ON D.CODE_GRP_ID = G.CODE_GRP_ID
     AND D.USE_YN = 'Y'
   WHERE G.GRP_CD IN ('PRJ_TYPE', 'PRJ_STS')
   ORDER BY G.GRP_CD, D.SORT_ORD`;

/** 연결할 홈페이지 플랫폼 목록 */
export const Query_W_Dawon_PRJ_INF_REG_010150_000002 = `
  SELECT PLATFORM_ID AS platformId, PLATFORM_NM AS platformNm
    FROM TB_HOM_PLATFORM
   WHERE DEL_YN = 'N'
   ORDER BY SORT_ORD, PLATFORM_ID`;

/** 담당자로 고를 직원 목록 */
export const Query_W_Dawon_PRJ_INF_REG_010150_000003 = `
  SELECT USER_ID AS userId, USER_NM AS userNm
    FROM TB_USER
   WHERE USER_TYPE_CD = 'STAFF' AND USER_STS_CD = 'ACTIVE' AND DEL_YN = 'N'
   ORDER BY USER_NM, USER_ID`;

/** 프로젝트 기본정보 (최신 프롬프트 상태) — prjId */
export const Query_W_Dawon_PRJ_INF_REG_010150_000004 = `
  SELECT P.PRJ_ID AS prjId, P.PRJ_CD AS prjCd, P.PRJ_NM AS prjNm, P.PRJ_TYPE_CD AS prjTypeCd, P.PRJ_STS_CD AS prjStsCd,
         P.PLATFORM_ID AS platformId, P.CLIENT_NM AS clientNm, P.PM_USER_ID AS pmUserId, P.ROOT_PATH AS rootPath,
         P.STORAGE_PATH AS storagePath, P.WEB_URL AS webUrl, P.API_URL AS apiUrl, P.VERSION_NO AS versionNo,
         (SELECT R.PROMPT_STS_CD FROM TB_PRJ_PROMPT R WHERE R.PRJ_ID = P.PRJ_ID ORDER BY R.VER_NO DESC LIMIT 1) AS promptStsCd
    FROM TB_PRJ P
   WHERE P.PRJ_ID = ?
     AND P.DEL_YN = 'N'`;

/** Git 스코프 중복 확인 (삭제 포함) — prjCd */
export const Query_W_Dawon_PRJ_INF_REG_010150_000005 = `
  SELECT PRJ_ID AS prjId FROM TB_PRJ WHERE PRJ_CD = ?`;

/** 프로젝트 등록 — prjId, prjCd, prjNm, 유형, 상태, 플랫폼ID, 발주처, 담당자ID, 루트 경로, 저장소 경로, 화면 주소, API 주소, 등록자ID ×2 */
export const Query_W_Dawon_PRJ_INF_REG_010150_000006 = `
  INSERT INTO TB_PRJ (PRJ_ID, PRJ_CD, PRJ_NM, PRJ_TYPE_CD, PRJ_STS_CD, PLATFORM_ID, CLIENT_NM, PM_USER_ID,
                      ROOT_PATH, STORAGE_PATH, WEB_URL, API_URL, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

/** 기본 우선순위 등록 — prjId, 순서, 이름, 통과 기준, 등록자ID ×2 */
export const Query_W_Dawon_PRJ_INF_REG_010150_000007 = `
  INSERT INTO TB_PRJ_GATE (PRJ_ID, GATE_SEQ, GATE_NM, TARGET_CN, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, ?, ?, ?, ?)`;

/** 프롬프트 버전 1 초안 등록 — promptId, prjId, 전문, 등록자ID ×2 */
export const Query_W_Dawon_PRJ_INF_REG_010150_000008 = `
  INSERT INTO TB_PRJ_PROMPT (PROMPT_ID, PRJ_ID, VER_NO, PROMPT_STS_CD, PROMPT_CN, REG_USER_ID, MOD_USER_ID)
  VALUES (?, ?, 1, 'DRAFT', ?, ?, ?)`;

/** 프로젝트 잠금 조회 (FOR UPDATE) — prjId */
export const Query_W_Dawon_PRJ_INF_REG_010150_000009 = `
  SELECT PRJ_ID AS prjId, VERSION_NO AS versionNo
    FROM TB_PRJ
   WHERE PRJ_ID = ? AND DEL_YN = 'N'
     FOR UPDATE`;

/** 최신 프롬프트 상태 — prjId */
export const Query_W_Dawon_PRJ_INF_REG_010150_000010 = `
  SELECT PROMPT_STS_CD AS promptStsCd
    FROM TB_PRJ_PROMPT
   WHERE PRJ_ID = ?
   ORDER BY VER_NO DESC
   LIMIT 1`;

/** 기본정보 수정 (Git 스코프 제외, 버전 +1) — prjNm, 유형, 상태, 플랫폼ID, 발주처, 담당자ID, 루트 경로, 저장소 경로, 화면 주소, API 주소, 수정자ID, prjId */
export const Query_W_Dawon_PRJ_INF_REG_010150_000011 = `
  UPDATE TB_PRJ
     SET PRJ_NM = ?, PRJ_TYPE_CD = ?, PRJ_STS_CD = ?, PLATFORM_ID = ?, CLIENT_NM = ?, PM_USER_ID = ?,
         ROOT_PATH = ?, STORAGE_PATH = ?, WEB_URL = ?, API_URL = ?,
         VERSION_NO = VERSION_NO + 1, MOD_USER_ID = ?, MOD_DT = CURRENT_TIMESTAMP
   WHERE PRJ_ID = ?`;
