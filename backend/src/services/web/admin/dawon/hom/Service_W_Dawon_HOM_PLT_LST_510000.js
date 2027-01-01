// Service_W_Dawon_HOM_PLT_LST_510000 — 홈페이지 플랫폼 노출 관리 (WEB 관리자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_HOM_PLT_LST_510000 (홈페이지 플랫폼 노출 관리).md §3 · 2027-01-01 작성 (D-65)
// 콘텐츠 편집이라 변경 사유를 받지 않습니다(D-25). 수정한 직원은 MOD_USER_ID 로 남습니다.
import { query, withTransactionRetry } from '../../../../../common/db.js';
import { nextId } from '../../../../../common/idGenerator.js';
import { CODE } from '../../../../../common/response.js';
import { badInput, msgError } from '../../../../../common/message.js';
import { removeStoredFile, resolveStoredImage, writeStoredFile } from '../../../../../common/storage.js';
import { makePlatformImage, platformImageDir, platformImageName, withImageYn } from '../../../../../common/hom/platformImage.js';
import * as Q from '../../../../../queries/web/admin/dawon/hom/Query_W_Dawon_HOM_PLT_LST_510000.js';

async function assertStaff(auth) {
  if (auth?.userTypeCd !== 'STAFF') throw await msgError(CODE.FORBIDDEN, 'COM_E_0006');
}

/** 3.1 플랫폼 목록 */
export async function getList({ auth, dispYn, keyword, page, size }) {
  await assertStaff(auth);
  const like = keyword ? `%${keyword}%` : null;
  const params = [dispYn, dispYn, like, like];
  const [rows, [cnt]] = await Promise.all([
    query(Q.Query_W_Dawon_HOM_PLT_LST_510000_000001, [...params, String(size), String((page - 1) * size)]),
    query(Q.Query_W_Dawon_HOM_PLT_LST_510000_000002, params),
  ]);
  return {
    page, size, totalCnt: Number(cnt.totalCnt),
    list: await Promise.all(rows.map(async (r) => ({ ...(await withImageYn(r)), videoCnt: Number(r.videoCnt), smsCnt30d: Number(r.smsCnt30d) }))),
  };
}

const modDtOf = async (tx, platformId) => (await tx.query(Q.Query_W_Dawon_HOM_PLT_LST_510000_000016, [platformId]))[0].modDt;

/** 잠금 + 그 사이 다른 직원이 고쳤는지 확인 */
async function lock(tx, platformId, modDt) {
  const [cur] = await tx.query(Q.Query_W_Dawon_HOM_PLT_LST_510000_000005, [platformId]);
  if (!cur) throw await msgError(CODE.NOT_FOUND, 'HOM_E_0002');
  if (cur.modDt !== modDt) throw await msgError(CODE.CONFLICT, 'COM_E_0005');
  return cur;
}

/** 3.2 플랫폼 등록 — 삭제한 플랫폼과 이름이 같으면 그 행을 되살림 */
export async function create({ auth, v }) {
  await assertStaff(auth);
  return withTransactionRetry(async (tx) => {
    const all = await tx.query(Q.Query_W_Dawon_HOM_PLT_LST_510000_000011);
    const sortOrd = Math.max(0, ...all.map((r) => r.sortOrd)) + 1;
    const [same] = await tx.query(Q.Query_W_Dawon_HOM_PLT_LST_510000_000003, [v.platformNm]);
    if (same && same.delYn === 'N') throw await msgError(CODE.CONFLICT, 'HOM_E_0003');
    const body = [v.iconNm, v.summaryCn, v.descCn, v.playStoreUrl, v.webUrl, v.dispYn, sortOrd];
    const platformId = same?.platformId ?? await nextId(tx, 'TB_HOM_PLATFORM');
    if (same) await tx.query(Q.Query_W_Dawon_HOM_PLT_LST_510000_000010, [...body, auth.userId, platformId]);
    else await tx.query(Q.Query_W_Dawon_HOM_PLT_LST_510000_000004, [platformId, v.platformNm, ...body, platformImageDir(platformId, 'LOGO'), auth.userId, auth.userId]);
    return { platformId, restoredYn: same ? 'Y' : 'N', modDt: await modDtOf(tx, platformId) };
  });
}

/** 3.3 플랫폼 수정 */
export async function update({ auth, platformId, modDt, v }) {
  await assertStaff(auth);
  return withTransactionRetry(async (tx) => {
    await lock(tx, platformId, modDt);
    const [same] = await tx.query(Q.Query_W_Dawon_HOM_PLT_LST_510000_000003, [v.platformNm]);
    if (same && same.platformId !== platformId) throw await msgError(CODE.CONFLICT, 'HOM_E_0003');
    await tx.query(Q.Query_W_Dawon_HOM_PLT_LST_510000_000006, [v.platformNm, v.iconNm, v.summaryCn, v.descCn, v.playStoreUrl, v.webUrl, v.dispYn, auth.userId, platformId]);
    return { platformId, modDt: await modDtOf(tx, platformId) };
  });
}

/** 3.4 노출 순서 변경 — 지금 있는 플랫폼 전체를 보내야 합니다 */
export async function sort({ auth, platformIds }) {
  await assertStaff(auth);
  await withTransactionRetry(async (tx) => {
    const all = (await tx.query(Q.Query_W_Dawon_HOM_PLT_LST_510000_000011)).map((r) => r.platformId);
    if (all.length !== platformIds.length || all.some((id) => !platformIds.includes(id))) throw await msgError(CODE.CONFLICT, 'HOM_E_0007');
    for (const [i, id] of platformIds.entries()) await tx.query(Q.Query_W_Dawon_HOM_PLT_LST_510000_000007, [i + 1, id]);
  });
  return { cnt: platformIds.length };
}

/** 3.5 플랫폼 삭제 — 프로젝트가 쓰고 있으면 막음 */
export async function remove({ auth, platformId, modDt }) {
  await assertStaff(auth);
  await withTransactionRetry(async (tx) => {
    await lock(tx, platformId, modDt);
    const [{ prjCnt }] = await tx.query(Q.Query_W_Dawon_HOM_PLT_LST_510000_000012, [platformId]);
    if (Number(prjCnt) > 0) throw await msgError(CODE.CONFLICT, 'HOM_E_0004', [Number(prjCnt)]);
    await tx.query(Q.Query_W_Dawon_HOM_PLT_LST_510000_000008, [auth.userId, platformId]);
  });
  return { platformId };
}

const IMG_SQL = { LOGO: Q.Query_W_Dawon_HOM_PLT_LST_510000_000013, QR: Q.Query_W_Dawon_HOM_PLT_LST_510000_000014 };

/** 3.6 로고·QR 올리기 — 파일까지 저장돼야 커밋 */
export async function saveImage({ auth, platformId, modDt, kind, file }) {
  await assertStaff(auth);
  const img = file && await makePlatformImage(file.buffer, kind);
  if (!img) throw await badInput('HOM_E_0008');
  const dir = platformImageDir(platformId, kind);
  if (!dir) throw await msgError(CODE.SERVER_ERROR, 'COM_E_0012');
  // multer 는 파일명을 latin1 로 읽으므로 한글을 되돌림. 확장자는 따로 저장
  const orgNm = Buffer.from(String(file.originalname ?? ''), 'latin1').toString('utf8').replace(/[\p{Cc}\p{Cf}\\/:*?"<>|]/gu, '').replace(/\.[^.]*$/, '').trim();
  return withTransactionRetry(async (tx) => {
    await lock(tx, platformId, modDt);
    const fileNm = platformImageName(platformId, kind);
    await tx.query(IMG_SQL[kind], [dir, [...(orgNm || '이미지')].slice(0, 200).join(''), img.orgExt, fileNm, auth.userId, platformId]);
    const next = await modDtOf(tx, platformId);
    await writeStoredFile(dir, fileNm, img.buffer, ['jpg', 'jpeg', 'webp', 'svg'].map((e) => platformImageName(platformId, kind, e)));
    return { platformId, modDt: next };
  });
}

/** 3.7 로고·QR 지우기 — 로고는 아이콘, QR 은 주소로 만든 QR 로 대신 보임 */
export async function removeImage({ auth, platformId, modDt, kind }) {
  await assertStaff(auth);
  const r = await withTransactionRetry(async (tx) => {
    const cur = await lock(tx, platformId, modDt);
    await tx.query(IMG_SQL[kind], [kind === 'LOGO' ? platformImageDir(platformId, kind) : null, null, null, null, auth.userId, platformId]);
    const old = kind === 'LOGO' ? [cur.logoSavePath, cur.logoSaveFileNm] : [cur.qrSavePath, cur.qrSaveFileNm];
    return { old, modDt: await modDtOf(tx, platformId) };
  });
  await removeStoredFile(...r.old).catch((e) => console.error('[PLATFORM] 이미지 파일을 지우지 못했습니다:', e.code || e.message));
  return { platformId, modDt: r.modDt };
}

/** 3.8 미리보기 (숨긴 플랫폼 포함) */
export async function getImageFile({ auth, platformId, kind }) {
  await assertStaff(auth);
  const [r] = await query(Q.Query_W_Dawon_HOM_PLT_LST_510000_000015, [platformId]);
  const file = r && (kind === 'LOGO' ? await resolveStoredImage(r.logoSavePath, r.logoSaveFileNm) : await resolveStoredImage(r.qrSavePath, r.qrSaveFileNm));
  if (!file) throw await msgError(CODE.NOT_FOUND, 'HOM_E_0009');
  return file;
}
