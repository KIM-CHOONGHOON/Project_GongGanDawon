// Query_A_Dawon_HOM_TRM_LST_040000 — 약관 조회 (안드로이드, 공개, 2027-01-01 D-72)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_HOM_TRM_LST_040000 (약관 조회).md §2

/** 약관 버전 전체 (종류별 몇 건뿐이라 한 번에 읽음, 보이는 범위는 common/terms.js 가 정함) */
export const Query_A_Dawon_HOM_TRM_LST_040000_000001 = `
  SELECT TERMS_TYPE_CD AS termsTypeCd, TERMS_VER AS termsVer, TERMS_STS_CD AS termsStsCd,
         DATE_FORMAT(EFFECT_DT, '%Y-%m-%d') AS effectDt, DATE_FORMAT(CURRENT_DATE, '%Y-%m-%d') AS todayDt,
         SAVE_PATH AS savePath, SAVE_FILE_NM AS saveFileNm, FILE_HASH AS fileHash
    FROM TB_TERMS`;
