// Service_W_Dawon_HOM_PLT_DTL_510100 — 플랫폼 영상 관리 (WEB 관리자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_HOM_PLT_DTL_510100 (플랫폼 영상 관리).md §3 · 2027-01-01 작성 (D-65)
// 유튜브 API 는 부르지 않습니다. 제목과 길이는 직원이 입력합니다.
import { query, withTransactionRetry } from '../../../../../common/db.js';
import { nextId } from '../../../../../common/idGenerator.js';
import { CODE } from '../../../../../common/response.js';
import { msgError } from '../../../../../common/message.js';
import * as Q from '../../../../../queries/web/admin/dawon/hom/Query_W_Dawon_HOM_PLT_DTL_510100.js';

async function assertStaff(auth) {
  if (auth?.userTypeCd !== 'STAFF') throw await msgError(CODE.FORBIDDEN, 'COM_E_0006');
}

/** 3.1 영상 목록 — platformId 가 없으면 첫 플랫폼 */
export async function getVideos({ auth, platformId }) {
  await assertStaff(auth);
  const platforms = (await query(Q.Query_W_Dawon_HOM_PLT_DTL_510100_000001)).map((p) => ({ ...p, videoCnt: Number(p.videoCnt) }));
  const cur = platformId ? platforms.find((p) => p.platformId === platformId) : platforms[0];
  if (platformId && !cur) throw await msgError(CODE.NOT_FOUND, 'HOM_E_0002');
  return { platforms, platformId: cur?.platformId ?? null, videos: cur ? await query(Q.Query_W_Dawon_HOM_PLT_DTL_510100_000002, [cur.platformId]) : [] };
}

async function lockPlatform(tx, platformId) {
  const [p] = await tx.query(Q.Query_W_Dawon_HOM_PLT_DTL_510100_000010, [platformId]);
  if (!p) throw await msgError(CODE.NOT_FOUND, 'HOM_E_0002');
}
async function lockVideo(tx, videoId, modDt) {
  const [v] = await tx.query(Q.Query_W_Dawon_HOM_PLT_DTL_510100_000005, [videoId]);
  if (!v) throw await msgError(CODE.NOT_FOUND, 'HOM_E_0012');
  if (v.modDt !== modDt) throw await msgError(CODE.CONFLICT, 'COM_E_0005');
}

/** 3.2 영상 등록 — 삭제했던 영상이면 되살림 */
export async function create({ auth, platformId, youtubeVideoId, v }) {
  await assertStaff(auth);
  return withTransactionRetry(async (tx) => {
    await lockPlatform(tx, platformId);
    const [same] = await tx.query(Q.Query_W_Dawon_HOM_PLT_DTL_510100_000003, [platformId, youtubeVideoId]);
    if (same?.delYn === 'N') throw await msgError(CODE.CONFLICT, 'HOM_E_0011');
    const sortOrd = Math.max(0, ...(await tx.query(Q.Query_W_Dawon_HOM_PLT_DTL_510100_000002, [platformId])).map((r) => r.sortOrd)) + 1;
    const videoId = same?.videoId ?? await nextId(tx, 'TB_HOM_VIDEO');
    const body = [youtubeVideoId, v.videoTitle, v.durationSec, v.dispYn, sortOrd];
    if (same) await tx.query(Q.Query_W_Dawon_HOM_PLT_DTL_510100_000009, [...body, auth.userId, videoId]);
    else await tx.query(Q.Query_W_Dawon_HOM_PLT_DTL_510100_000004, [videoId, platformId, ...body, auth.userId, auth.userId]);
    return { videoId };
  });
}

/** 3.3 영상 수정 (영상 ID 는 바꿀 수 없음 — 지우고 새로 등록) */
export async function update({ auth, videoId, modDt, v }) {
  await assertStaff(auth);
  await withTransactionRetry(async (tx) => {
    await lockVideo(tx, videoId, modDt);
    await tx.query(Q.Query_W_Dawon_HOM_PLT_DTL_510100_000006, [v.videoTitle, v.durationSec, v.dispYn, auth.userId, videoId]);
  });
  return { videoId };
}

/** 3.4 순서 변경 — 그 플랫폼의 영상 전체를 보내야 합니다 */
export async function sort({ auth, platformId, videoIds }) {
  await assertStaff(auth);
  await withTransactionRetry(async (tx) => {
    await lockPlatform(tx, platformId);
    const all = (await tx.query(Q.Query_W_Dawon_HOM_PLT_DTL_510100_000002, [platformId])).map((r) => r.videoId);
    if (all.length !== videoIds.length || all.some((id) => !videoIds.includes(id))) throw await msgError(CODE.CONFLICT, 'HOM_E_0007');
    for (const [i, id] of videoIds.entries()) await tx.query(Q.Query_W_Dawon_HOM_PLT_DTL_510100_000007, [i + 1, id]);
  });
  return { cnt: videoIds.length };
}

/** 3.5 영상 삭제 */
export async function remove({ auth, videoId, modDt }) {
  await assertStaff(auth);
  await withTransactionRetry(async (tx) => {
    await lockVideo(tx, videoId, modDt);
    await tx.query(Q.Query_W_Dawon_HOM_PLT_DTL_510100_000008, [auth.userId, videoId]);
  });
  return { videoId };
}
