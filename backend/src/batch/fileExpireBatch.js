// 파일 만료 배치 — 공통 인프라 (2027-01-01, D-63, docs/Design/07_FILE_RETENTION.md §4)
// 보관 기간(15일)이 지난 대화·업무 파일을 EXPIRED 로 바꾸고 저장소에서 영구 삭제합니다. 파일 이름과 일정 기록은 남습니다.
// 서버를 켜고 1분 뒤와 매시간 실행합니다. 지우지 못한 파일은 다음 시간에 다시 시도합니다.
import { query } from '../common/db.js';
import { removeUpload } from '../common/storage.js';

const SQL_EXPIRE = `
  UPDATE TB_COMM_FILE
     SET FILE_STS_CD = 'EXPIRED', MOD_USER_ID = 'SYSTEM'
   WHERE FILE_STS_CD = 'ACTIVE' AND EXPIRE_DT <= NOW()`;
const SQL_TARGETS = `
  SELECT FILE_ID AS fileId, SAVE_KEY AS saveKey
    FROM TB_COMM_FILE
   WHERE FILE_STS_CD <> 'ACTIVE' AND PURGE_DT IS NULL AND FILE_STORE_CD = 'LOCAL'
   ORDER BY FILE_ID
   LIMIT 1000`;
const SQL_PURGED = "UPDATE TB_COMM_FILE SET PURGE_DT = NOW(), MOD_USER_ID = 'SYSTEM' WHERE FILE_ID = ?";

export async function runFileExpire() {
  const { affectedRows: expiredCnt } = await query(SQL_EXPIRE);
  let purgedCnt = 0;
  for (const f of await query(SQL_TARGETS)) {
    try {
      await removeUpload(f.saveKey);
      await query(SQL_PURGED, [f.fileId]);
      purgedCnt += 1;
    } catch (err) {
      console.error(`[FILE_EXPIRE] ${f.fileId} 삭제 실패:`, err.code || err.message);
    }
  }
  return { expiredCnt, purgedCnt };
}

async function runSafely() {
  try {
    const { purgedCnt } = await runFileExpire();
    if (purgedCnt) console.log(`[FILE_EXPIRE] 보관 기간이 지난 파일 ${purgedCnt}건 삭제`);
  } catch (err) {
    console.error('[FILE_EXPIRE] 실패:', err.code || err.message);
  }
}

/** 예약 시작 (server.js 에서 한 번) */
export function startFileExpire() {
  setTimeout(runSafely, 60 * 1000).unref();
  setInterval(runSafely, 60 * 60 * 1000).unref();
}
