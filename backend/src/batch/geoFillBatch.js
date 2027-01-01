// 거래처·권역 좌표 채우기 — 공통 인프라 (2026-12-27, D-48)
// 주소를 저장한 직후(kickGeoFill)와 매시 실행합니다. 못 찾은 주소는 하루 뒤 다시 시도하고, 화면에는 "위치 확인 필요"로 보입니다.
import { query } from '../common/db.js';
import { geocode, isGeoReady } from '../common/geo/geocoder.js';

const SQL_TARGETS = `
  SELECT 'PARTNER' AS kind, PARTNER_ID AS id, ADDR AS addr
    FROM TB_DLV_PARTNER
   WHERE LAT IS NULL AND NULLIF(TRIM(ADDR), '') IS NOT NULL AND USE_YN = 'Y' AND DEL_YN = 'N'
     AND (GEO_TRY_DT IS NULL OR GEO_TRY_DT < NOW() - INTERVAL 1 DAY)
   UNION ALL
  SELECT 'ZONE', ZONE_ID, CENTER_ADDR
    FROM TB_DLV_ZONE
   WHERE CENTER_LAT IS NULL AND NULLIF(TRIM(CENTER_ADDR), '') IS NOT NULL AND USE_YN = 'Y'
     AND (GEO_TRY_DT IS NULL OR GEO_TRY_DT < NOW() - INTERVAL 1 DAY)
   LIMIT 200`;
// 변환하는 사이 주소를 바꿨으면 저장하지 않습니다
const SQL_SAVE = {
  PARTNER: 'UPDATE TB_DLV_PARTNER SET LAT = ?, LNG = ?, GEO_TRY_DT = NOW() WHERE PARTNER_ID = ? AND ADDR = ?',
  ZONE: 'UPDATE TB_DLV_ZONE SET CENTER_LAT = ?, CENTER_LNG = ?, GEO_TRY_DT = NOW() WHERE ZONE_ID = ? AND CENTER_ADDR = ?',
};

let running = null;
let again = false;
export async function runGeoFill() {
  if (!isGeoReady()) return { doneCnt: 0 };
  let doneCnt = 0;
  for (const t of await query(SQL_TARGETS)) {
    const r = await geocode(t.addr);
    if (!r.ok && r.reason !== 'NOT_FOUND') break; // 공급자 장애·키 문제 — 다음 실행 때 다시
    await query(SQL_SAVE[t.kind], [r.lat ?? null, r.lng ?? null, t.id, t.addr]);
    if (r.ok) doneCnt += 1;
    await new Promise((resolve) => { setTimeout(resolve, 100); });
  }
  return { doneCnt };
}

/** 응답을 기다리게 하지 않고 뒤에서 채우기 (한 번에 하나만) */
export function kickGeoFill() {
  if (running) { again = true; return running; }
  running = runGeoFill()
    .catch((err) => console.error('[GEO] 좌표 채우기 실패', err?.code ?? err?.message))
    .finally(() => { running = null; if (again) { again = false; kickGeoFill(); } });
  return running;
}
