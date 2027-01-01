// Service_A_Dawon_HOM_PLT_LST_010000 — 공간다원 홈 (안드로이드, 공개, 2027-01-02 D-72)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_HOM_PLT_LST_010000 (공간다원 홈).md §3
import { query, withImageYn } from '../../backend/kit.js';
import * as Q from '../../Query/hom/Query_A_Dawon_HOM_PLT_LST_010000.js';

/** 3.1 홈 초기 정보 — 저장 파일의 위치는 내려 주지 않음 */
export async function getHome({ platformId }) {
  const [platforms, videos, notices] = await Promise.all([
    query(Q.Query_A_Dawon_HOM_PLT_LST_010000_000001),
    query(Q.Query_A_Dawon_HOM_PLT_LST_010000_000002, [platformId, platformId]),
    query(Q.Query_A_Dawon_HOM_PLT_LST_010000_000003),
  ]);
  return {
    platforms: await Promise.all(platforms.map(async (p) => ({ ...(await withImageYn(p)), videoCnt: Number(p.videoCnt), imgVer: Number(p.imgVer) }))),
    videos,
    notices,
  };
}
