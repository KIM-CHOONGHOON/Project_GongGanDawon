// 배송 증빙 사진 만료·정리 배치 — 공통 인프라 (2026-12-27, D-47). 서버 시작 1분 뒤와 매시 실행
// 보관 기간(업체 설정)이 지난 사진은 EXPIRED 로 바꾸고, 쓰는 행이 하나도 없는 저장 파일을 디스크에서 지웁니다.
import { query } from '../common/db.js';
import { removeStoredFile } from '../common/storage.js';

const SQL_EXPIRE = `
  UPDATE TB_DLV_FILE
     SET FILE_STS_CD = 'EXPIRED',
         MOD_USER_ID = 'SYSTEM'
   WHERE FILE_STS_CD = 'ACTIVE'
     AND EXPIRE_DT <= NOW()`;
const SQL_TARGETS = `
  SELECT F.SAVE_PATH AS savePath, F.SAVE_FILE_NM AS saveFileNm
    FROM TB_DLV_FILE F
   WHERE F.FILE_STS_CD <> 'ACTIVE'
     AND F.PURGE_DT IS NULL
     AND NOT EXISTS (SELECT 1 FROM TB_DLV_FILE A WHERE A.SAVE_FILE_NM = F.SAVE_FILE_NM AND A.FILE_STS_CD = 'ACTIVE')
   GROUP BY F.SAVE_PATH, F.SAVE_FILE_NM
   LIMIT 1000`;
const SQL_PURGED = `
  UPDATE TB_DLV_FILE
     SET PURGE_DT = NOW(),
         MOD_USER_ID = 'SYSTEM'
   WHERE SAVE_FILE_NM = ?
     AND PURGE_DT IS NULL`;

export async function runFileExpire() {
  await query(SQL_EXPIRE);
  let purgedCnt = 0;
  for (const t of await query(SQL_TARGETS)) {
    try {
      await removeStoredFile(t.savePath, t.saveFileNm);
      await query(SQL_PURGED, [t.saveFileNm]);
      purgedCnt += 1;
    } catch (err) {
      console.error('[BATCH] 배송 사진 정리 실패', err?.code ?? err?.message); // 다음 시간에 다시 시도
    }
  }
  return { purgedCnt };
}
