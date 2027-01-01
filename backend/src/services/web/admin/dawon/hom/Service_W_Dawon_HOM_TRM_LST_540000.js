// Service_W_Dawon_HOM_TRM_LST_540000 — 약관 등록·게시 관리 (WEB 관리자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_HOM_TRM_LST_540000 (약관 등록·게시 관리).md §3 · 2027-01-01 작성 (D-66)
// 초안은 파일을 바꿀 수 있고(이전 파일은 Old 폴더에 남김), 게시한 버전은 파일도 행도 바꾸지 않습니다.
import path from 'node:path';
import { query, withTransactionRetry } from '../../../../../common/db.js';
import { nextId } from '../../../../../common/idGenerator.js';
import { CODE } from '../../../../../common/response.js';
import { badInput, msg, msgError } from '../../../../../common/message.js';
import { codeNamer, codesOf } from '../../../../../common/code.js';
import { assertStaff } from '../../../../../common/adminInput.js';
import { prepareUpload, storageDir, writeStoredFile } from '../../../../../common/storage.js';
import { compareVer, docxHtml, minEffectDt, readTermsFile, readTermsHtml, termsFileOf, todoWordsOf, withStatus } from '../../../../../common/terms.js';
import { emitNotices } from '../../../../../socket/socketServer.js';
import * as Q from '../../../../../queries/web/admin/dawon/hom/Query_W_Dawon_HOM_TRM_LST_540000.js';

const dirOf = (savePath, ...sub) => storageDir('gonggandawon', ...savePath.split('/'), ...sub);
const published = (rows) => rows.filter((r) => r.termsStsCd === 'PUBLISHED').sort((a, b) => compareVer(a.termsVer, b.termsVer));
const lastEffect = (rows) => published(rows).map((r) => r.effectDt).sort().at(-1) ?? null;

/** 3.1 종류별 버전 목록 */
export async function getList({ auth }) {
  await assertStaff(auth);
  const [rows, types] = await Promise.all([query(Q.Query_W_Dawon_HOM_TRM_LST_540000_000001), codesOf('TERMS_TYPE')]);
  return {
    types: types.map((t) => {
      const mine = rows.filter((r) => r.termsTypeCd === t.dtlCd);
      return {
        termsTypeCd: t.dtlCd,
        termsTypeNm: t.dtlNm,
        versions: withStatus(mine, true).map((r) => ({
          termsId: r.termsId, termsVer: r.termsVer, statusCd: r.statusCd, effectDt: r.effectDt,
          agreeCnt: t.dtlCd === 'PRIVACY_POLICY' ? null : Number(r.agreeCnt), modDt: r.modDt, modUserNm: r.modUserNm,
        })),
      };
    }),
  };
}

async function find(termsId) {
  const [row] = await query(Q.Query_W_Dawon_HOM_TRM_LST_540000_000007, [termsId]);
  if (!row) throw await msgError(CODE.NOT_FOUND, 'HOM_E_0001');
  return row;
}

/** 3.2 본문과 게시 조건 */
export async function getView({ auth, termsId }) {
  await assertStaff(auth);
  const row = await find(termsId);
  const html = await readTermsHtml(row);
  if (html === null) throw await msgError(CODE.NOT_FOUND, 'HOM_E_0022');
  if (row.termsStsCd === 'PUBLISHED') return { termsId, html, todoWords: [] };
  const lastEffectDt = lastEffect((await query(Q.Query_W_Dawon_HOM_TRM_LST_540000_000001)).filter((r) => r.termsTypeCd === row.termsTypeCd));
  return {
    termsId, html, todoWords: todoWordsOf(html), firstYn: lastEffectDt ? 'N' : 'Y',
    minEffectDt: minEffectDt({ todayDt: row.todayDt, lastEffectDt }),
    minMajorEffectDt: minEffectDt({ todayDt: row.todayDt, lastEffectDt, majorYn: 'Y' }),
  };
}

/** 3.3 워드 원본 */
export async function getFile({ auth, termsId }) {
  await assertStaff(auth);
  const file = await readTermsFile(await find(termsId));
  if (!file) throw await msgError(CODE.NOT_FOUND, 'HOM_E_0022');
  return file;
}

async function readDocx(file) {
  const up = file && await prepareUpload(file);
  if (!up?.ok || up.ext !== 'docx' || !(await docxHtml(up.buffer))) throw await badInput('HOM_E_0016');
  return up.buffer;
}

/** 다른 직원 관리자에게 알림 (커밋 뒤 emitNotices) */
async function notify(tx, auth, title, cn) {
  const sent = [];
  for (const a of await tx.query(Q.Query_W_Dawon_HOM_TRM_LST_540000_000005, [auth.userId])) {
    const noticeId = await nextId(tx, 'TB_NOTICE_MSG');
    await tx.query(Q.Query_W_Dawon_HOM_TRM_LST_540000_000006, [noticeId, a.userId, title, cn, auth.userId, auth.userId]);
    sent.push({ userId: a.userId, noticeId, noticeTitle: title });
  }
  return sent;
}

/** 3.4 새 버전 올리기 — 초안으로 저장 */
export async function create({ auth, termsTypeCd, termsVer, file, reasonCn }) {
  await assertStaff(auth);
  const buffer = await readDocx(file);
  const typeNm = (await codeNamer('TERMS_TYPE'))(termsTypeCd);
  const { savePath, saveFileNm } = termsFileOf(termsTypeCd, termsVer);
  if (!dirOf(savePath)) throw await msgError(CODE.SERVER_ERROR, 'COM_E_0012');
  const r = await withTransactionRetry(async (tx) => {
    const rows = await tx.query(Q.Query_W_Dawon_HOM_TRM_LST_540000_000002, [termsTypeCd]);
    if (rows.some((x) => compareVer(x.termsVer, termsVer) === 0)) throw await msgError(CODE.CONFLICT, 'HOM_E_0017');
    const last = published(rows).at(-1);
    if (last && compareVer(termsVer, last.termsVer) <= 0) throw await msgError(CODE.CONFLICT, 'HOM_E_0021', [last.termsVer]);
    // 등록되지 않은 같은 이름의 파일을 말없이 덮어쓰지 않음
    if (await readTermsFile({ savePath, saveFileNm, termsTypeCd, termsVer, termsStsCd: 'DRAFT' })) throw await msgError(CODE.CONFLICT, 'HOM_E_0023');
    const termsId = await nextId(tx, 'TB_TERMS');
    await tx.query(Q.Query_W_Dawon_HOM_TRM_LST_540000_000003, [termsId, termsTypeCd, termsVer, savePath, saveFileNm, auth.userId, auth.userId]);
    const notices = await notify(tx, auth, await msg('HOM_I_0006', typeNm, termsVer), `사유: ${reasonCn}`);
    return { termsId, notices };
  });
  // 커밋이 끝난 뒤 파일 저장 — 실패하면 초안 행만 남고, 같은 화면에서 파일을 다시 올리면 됩니다
  try {
    await writeStoredFile(dirOf(savePath), saveFileNm, buffer);
  } catch (e) {
    console.error('[TERMS] 파일을 저장하지 못했습니다:', e.code || e.message);
    throw await msgError(CODE.SERVER_ERROR, 'COM_E_0012');
  }
  emitNotices(r.notices);
  return { termsId: r.termsId };
}

/** 잠금 + 초안인지 + 그 사이 바뀌지 않았는지 */
async function lockDraft(tx, termsId, modDt) {
  const [pre] = await tx.query(Q.Query_W_Dawon_HOM_TRM_LST_540000_000007, [termsId]);
  if (!pre) throw await msgError(CODE.NOT_FOUND, 'HOM_E_0001');
  const rows = await tx.query(Q.Query_W_Dawon_HOM_TRM_LST_540000_000002, [pre.termsTypeCd]);
  const row = rows.find((r) => r.termsId === termsId);
  if (row.termsStsCd !== 'DRAFT') throw await msgError(CODE.CONFLICT, 'HOM_E_0018');
  if (row.modDt !== modDt) throw await msgError(CODE.CONFLICT, 'COM_E_0005');
  return { row, rows };
}

/** 3.5 초안 파일 바꾸기 — 이전 파일은 같은 폴더의 Old 에 남김 */
export async function replaceFile({ auth, termsId, modDt, file, reasonCn }) {
  await assertStaff(auth);
  const buffer = await readDocx(file);
  const typeNm = await codeNamer('TERMS_TYPE');
  const notices = await withTransactionRetry(async (tx) => {
    const { row } = await lockDraft(tx, termsId, modDt);
    const sent = await notify(tx, auth, await msg('HOM_I_0006', typeNm(row.termsTypeCd), row.termsVer), `사유: ${reasonCn}`);
    await tx.query(Q.Query_W_Dawon_HOM_TRM_LST_540000_000008, [auth.userId, termsId]);
    const dir = dirOf(row.savePath);
    if (!dir) throw await msgError(CODE.SERVER_ERROR, 'COM_E_0012');
    const old = await readTermsFile(row);
    const stamp = new Date(Date.now() + 9 * 3600 * 1000).toISOString().replace(/\D/g, '').slice(0, 17);
    if (old) await writeStoredFile(dirOf(row.savePath, 'Old'), `${path.parse(row.saveFileNm).name}_${stamp}.docx`, old.buffer);
    await writeStoredFile(dir, row.saveFileNm, buffer);
    return sent;
  });
  emitNotices(notices);
  return { termsId };
}

/** 3.6 게시 — 시행일과 파일 해시를 확정. 되돌릴 수 없음 */
export async function publish({ auth, termsId, modDt, effectDt, majorYn, reasonCn }) {
  await assertStaff(auth);
  const typeNm = await codeNamer('TERMS_TYPE');
  const r = await withTransactionRetry(async (tx) => {
    const { row, rows } = await lockDraft(tx, termsId, modDt);
    const last = published(rows).at(-1);
    if (last && compareVer(row.termsVer, last.termsVer) <= 0) throw await msgError(CODE.CONFLICT, 'HOM_E_0021', [last.termsVer]);
    const min = minEffectDt({ todayDt: row.todayDt, lastEffectDt: lastEffect(rows), majorYn });
    if (effectDt < min) throw await badInput('HOM_E_0020', min);
    const file = await readTermsFile(row);
    const html = file && await docxHtml(file.buffer);
    if (!html) throw await msgError(CODE.NOT_FOUND, 'HOM_E_0022');
    const todo = todoWordsOf(html);
    if (todo.length) throw await msgError(CODE.CONFLICT, 'HOM_E_0019', [todo.map((w) => `'${w}'`).join(', ')]);
    await tx.query(Q.Query_W_Dawon_HOM_TRM_LST_540000_000004, [effectDt, file.hash, auth.userId, termsId]);
    return { notices: await notify(tx, auth, await msg('HOM_I_0007', typeNm(row.termsTypeCd), row.termsVer), `시행일: ${effectDt}\n사유: ${reasonCn}`) };
  });
  emitNotices(r.notices);
  return { termsId, effectDt };
}
