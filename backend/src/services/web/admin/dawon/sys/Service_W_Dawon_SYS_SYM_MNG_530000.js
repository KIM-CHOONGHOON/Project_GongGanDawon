// Service_W_Dawon_SYS_SYM_MNG_530000 — 공간톡 심볼 관리 (WEB 관리자 전용, SYS)
// 거래별 MD: docs/Web/Dawon/W_Dawon_SYS_SYM_MNG_530000 (공간톡 심볼 관리).md §3
// 자기 Query 파일만 호출합니다. 이미지 형식 확인·가공·저장은 공통 인프라 common/symbol.js 로만 합니다.
// 변경(등록·수정·이미지 교체·삭제)은 사유 필수, 다른 직원 관리자에게 알림으로 기록합니다.
import { query, withTransaction } from '../../../../../common/db.js';
import { nextId } from '../../../../../common/idGenerator.js';
import { AppError, CODE } from '../../../../../common/response.js';
import { resolveStoredImage } from '../../../../../common/storage.js';
import { detectSymbolFormat, writeSymbolFiles } from '../../../../../common/symbol.js';
import * as Q from '../../../../../queries/web/admin/dawon/sys/Query_W_Dawon_SYS_SYM_MNG_530000.js';
import { emitNotices } from '../../../../../socket/socketServer.js';

const PROTECTED_CD = 'DEFAULT'; // 대표 심볼 — 삭제·사용 중지 불가 (공개 경로의 대체 이미지)

function assertStaff(auth) {
  if (auth?.userTypeCd !== 'STAFF') {
    throw new AppError(CODE.FORBIDDEN, '공간다원 직원만 사용할 수 있습니다.', { detailCd: 'STAFF_ONLY' });
  }
}

/** 업로드 파일 확인 → { buffer, ext, orgFileNm } (확장자가 아닌 실제 내용으로 형식 판정) */
async function readImage(file) {
  if (!file || !file.buffer?.length) throw new AppError(CODE.BAD_REQUEST, '심볼 이미지를 선택해 주세요.');
  const ext = await detectSymbolFormat(file.buffer);
  if (!ext) throw new AppError(CODE.BAD_REQUEST, 'PNG·WEBP 이미지(가로·세로 64~8000px)만 올릴 수 있습니다.', { detailCd: 'BAD_IMAGE' });
  // multer 는 파일 이름을 latin1 로 읽으므로 한글이 깨지지 않게 되돌림
  const base = Buffer.from(String(file.originalname ?? ''), 'latin1').toString('utf8').replace(/\.[^.]*$/, '').replace(/[\\/:*?"<>|\u0000-\u001f]/g, '').slice(0, 200) || 'symbol';
  return { buffer: file.buffer, ext, orgFileNm: base };
}

/** 다른 직원 관리자 알림 — 커밋 뒤 보낼 목록을 tx.notices 에 담음 */
async function notifyAdmins(tx, auth, title, cn) {
  const admins = await tx.query(Q.Query_W_Dawon_SYS_SYM_MNG_530000_000008, [auth.userId]);
  for (const a of admins) {
    const noticeId = await nextId(tx, 'TB_NOTICE_MSG');
    await tx.query(Q.Query_W_Dawon_SYS_SYM_MNG_530000_000009, [noticeId, a.userId, title, cn, auth.userId, auth.userId]);
    tx.notices.push({ userId: a.userId, noticeId, noticeTitle: title });
  }
}

/** 변경 트랜잭션 — 커밋된 뒤에만 notice:new 를 보냅니다 (2027-01-01, D-60) */
async function change(fn) {
  const notices = [];
  const result = await withTransaction((tx) => fn({ query: tx.query, notices }));
  emitNotices(notices);
  return result;
}

async function lockSymbol(tx, symbolId) {
  const [row] = await tx.query(Q.Query_W_Dawon_SYS_SYM_MNG_530000_000004, [symbolId]);
  if (!row) throw new AppError(CODE.NOT_FOUND, '심볼을 찾을 수 없습니다.');
  return row;
}

/** 3.1 심볼 목록 */
export async function getList({ auth }) {
  assertStaff(auth);
  const rows = await query(Q.Query_W_Dawon_SYS_SYM_MNG_530000_000001);
  return {
    list: rows.map((r) => ({
      symbolId: r.symbolId,
      symbolCd: r.symbolCd,
      symbolNm: r.symbolNm,
      symbolTxt: r.symbolTxt,
      meaningCn: r.meaningCn,
      useSituCn: r.useSituCn,
      altTxt: r.altTxt,
      toneCd: r.toneCd,
      orgFileNm: r.orgFileNm ? `${r.orgFileNm}.${r.fileExt}` : null,
      hasImage: !!r.webFileNm,
      imgVer: r.imgVer,
      sortOrd: r.sortOrd,
      useYn: r.useYn,
      protectedYn: r.symbolCd === PROTECTED_CD ? 'Y' : 'N',
      modUserNm: r.modUserNm,
      modDt: r.modDt,
    })),
  };
}

/** 3.2 미리보기 이미지 파일 — { absPath, contentType } | null */
export async function getImageFile({ auth, symbolId }) {
  assertStaff(auth);
  const [row] = await query(Q.Query_W_Dawon_SYS_SYM_MNG_530000_000010, [symbolId]);
  if (!row) return null;
  return resolveStoredImage(row.savePath, row.webFileNm);
}

/** 3.3 심볼 등록 (이미지 필수) */
export async function create({ auth, fields, file, reasonCn }) {
  assertStaff(auth);
  const img = await readImage(file);
  return change(async (tx) => {
    const dup = await tx.query(Q.Query_W_Dawon_SYS_SYM_MNG_530000_000002, [fields.symbolCd]);
    if (dup.length) {
      throw new AppError(CODE.CONFLICT, dup[0].delYn === 'Y' ? '삭제된 심볼이 쓰던 코드는 다시 쓸 수 없습니다.' : '이미 있는 심볼 코드입니다.', { detailCd: 'DUP_CODE' });
    }
    const symbolId = await nextId(tx, 'TB_SYMBOL');
    await tx.query(Q.Query_W_Dawon_SYS_SYM_MNG_530000_000003, [
      symbolId, fields.symbolCd, fields.symbolNm, fields.symbolTxt, fields.meaningCn, fields.useSituCn,
      fields.altTxt, fields.toneCd, fields.sortOrd, fields.useYn, auth.userId, auth.userId,
    ]);
    const saved = await writeSymbolFiles(symbolId, img.buffer, img.ext);
    await tx.query(Q.Query_W_Dawon_SYS_SYM_MNG_530000_000006,
      [saved.savePath, img.orgFileNm, img.ext, saved.saveFileNm, saved.webFileNm, auth.userId, symbolId]);
    await notifyAdmins(tx, auth, `공간톡 심볼 "${fields.symbolNm}"(${fields.symbolCd})이 등록되었습니다`, `사유: ${reasonCn}`);
    return { symbolId, symbolCd: fields.symbolCd };
  });
}

/** 3.4 심볼 정보 수정 (코드는 바꿀 수 없음) */
export async function update({ auth, symbolId, fields, reasonCn }) {
  assertStaff(auth);
  return change(async (tx) => {
    const row = await lockSymbol(tx, symbolId);
    if (row.symbolCd === PROTECTED_CD && fields.useYn === 'N') {
      throw new AppError(CODE.CONFLICT, '대표 심볼은 사용 중지할 수 없습니다.', { detailCd: 'PROTECTED' });
    }
    await tx.query(Q.Query_W_Dawon_SYS_SYM_MNG_530000_000005, [
      fields.symbolNm, fields.symbolTxt, fields.meaningCn, fields.useSituCn, fields.altTxt, fields.toneCd,
      fields.sortOrd, fields.useYn, auth.userId, symbolId,
    ]);
    await notifyAdmins(tx, auth, `공간톡 심볼 "${fields.symbolNm}"(${row.symbolCd}) 정보가 수정되었습니다`, `사유: ${reasonCn}`);
    return { symbolId, symbolCd: row.symbolCd };
  });
}

/** 3.5 이미지 교체 */
export async function replaceImage({ auth, symbolId, file, reasonCn }) {
  assertStaff(auth);
  const img = await readImage(file);
  return change(async (tx) => {
    const row = await lockSymbol(tx, symbolId);
    const saved = await writeSymbolFiles(symbolId, img.buffer, img.ext);
    await tx.query(Q.Query_W_Dawon_SYS_SYM_MNG_530000_000006,
      [saved.savePath, img.orgFileNm, img.ext, saved.saveFileNm, saved.webFileNm, auth.userId, symbolId]);
    await notifyAdmins(tx, auth, `공간톡 심볼 "${row.symbolNm}"(${row.symbolCd}) 이미지가 교체되었습니다`, `사유: ${reasonCn}`);
    return { symbolId, symbolCd: row.symbolCd, imgVer: row.imgVer + 1 };
  });
}

/** 3.6 심볼 삭제 (논리 삭제, 대표 심볼 불가 — 화면은 대표 심볼로 대신 보임) */
export async function remove({ auth, symbolId, reasonCn }) {
  assertStaff(auth);
  return change(async (tx) => {
    const row = await lockSymbol(tx, symbolId);
    if (row.symbolCd === PROTECTED_CD) {
      throw new AppError(CODE.CONFLICT, '대표 심볼은 삭제할 수 없습니다.', { detailCd: 'PROTECTED' });
    }
    await tx.query(Q.Query_W_Dawon_SYS_SYM_MNG_530000_000007, [auth.userId, symbolId]);
    await notifyAdmins(tx, auth, `공간톡 심볼 "${row.symbolNm}"(${row.symbolCd})이 삭제되었습니다`, `사유: ${reasonCn}`);
    return { symbolId, symbolCd: row.symbolCd };
  });
}
