// Service_W_Dawon_MBR_PRF_UPD_040000 — 회원 정보·사업자 정보 (WEB 일반 사용자, D-34)
// 거래별 MD: docs/Web/Dawon/W_Dawon_MBR_PRF_UPD_040000 (회원 정보·사업자 정보).md §3
// 회원상세구분(없음/판매점/구매점/배송사)과 사업자 정보를 본인이 저장합니다. "없음"이 아니면 사업자등록번호·업장 주소·대표자·업태·업종 필수.
// 사업자 정보가 바뀌면 확인 대기(WAIT)가 되고, 공간다원 직원이 W_Dawon_MBR_PRF_UPD_540000 에서 확인합니다.
// 사업자등록증 파일은 저장소 밖(STORAGE_ROOT\gonggandawon\Member\Biz\{USER_ID})에 두고, AI 자동 추출은 회원이 동의했을 때만 합니다.
import { query, withTransaction } from '../../../../../common/db.js';
import { nextId } from '../../../../../common/idGenerator.js';
import { AppError, CODE } from '../../../../../common/response.js';
import { maskEncrypted } from '../../../../../common/crypto.js';
import { removeStoredFile, resolveStoredFile, sniffDocExt, storageDir, writeStoredFile } from '../../../../../common/storage.js';
import { extractBizDoc, isConfigured as aiConfigured } from '../../../../../common/ai/bizDocParser.js';
import * as Q from '../../../../../queries/web/user/dawon/mbr/Query_W_Dawon_MBR_PRF_UPD_040000.js';
import { emitNotices } from '../../../../../socket/socketServer.js';

export const BIZ_TYPES = ['NONE', 'SELLER', 'BUYER', 'CARRIER'];
const BIZ_TYPE_NM = { NONE: '없음', SELLER: '판매점', BUYER: '구매점', CARRIER: '배송사' };
const DOC_EXTS = ['png', 'jpg', 'jpeg', 'webp', 'pdf'];
const fileNmOf = (userId, ext) => `${userId}_BIZ.${ext}`;
const bizDir = (userId) => storageDir('gonggandawon', 'Member', 'Biz', userId);

/** 사업자등록번호 검증 (국세청 체크 숫자) */
export function validBizRegNo(no) {
  if (!/^\d{10}$/.test(no)) return false;
  const d = [...no].map(Number);
  const w = [1, 3, 7, 1, 3, 7, 1, 3, 5];
  let sum = w.reduce((s, x, i) => s + d[i] * x, 0);
  sum += Math.floor((d[8] * 5) / 10);
  return (10 - (sum % 10)) % 10 === d[9];
}

function toView(r) {
  return {
    userNm: r.userNm,
    nickNm: r.nickNm || null,
    emailMasked: maskEncrypted(r.emailEnc, 'EMAIL'),
    mobileMasked: maskEncrypted(r.mobileEnc, 'MOBILE'),
    userTypeCd: r.userTypeCd,
    userBizTypeCd: r.userBizTypeCd,
    bizRegNo: r.bizRegNo,
    ceoNm: r.ceoNm,
    bizAddr: r.bizAddr,
    bizAddrDtl: r.bizAddrDtl,
    bizCondNm: r.bizCondNm,
    bizItemNm: r.bizItemNm,
    bizVerifyStsCd: r.bizVerifyStsCd,
    bizVerifyDt: r.bizVerifyDt,
    bizFile: r.bizFileExt ? { orgNm: r.bizFileOrgNm, ext: r.bizFileExt } : null,
    aiExtractYn: aiConfigured() ? 'Y' : 'N',
  };
}

/** 3.1 GET / — 내 정보 */
export async function getMyInfo({ auth }) {
  const [r] = await query(Q.Query_W_Dawon_MBR_PRF_UPD_040000_000001, [auth.userId]);
  if (!r) throw new AppError(CODE.NOT_FOUND, '회원 정보를 찾을 수 없습니다.');
  return toView(r);
}

/** 확인 요청 알림 — 직원 관리자에게 (트랜잭션 안). 커밋 뒤 보낼 알림을 notices 에 담습니다 */
async function notifyStaff(tx, auth, userBizTypeCd, notices) {
  const noticeTitle = '사업자 정보 확인 요청';
  const admins = await tx.query(Q.Query_W_Dawon_MBR_PRF_UPD_040000_000006, []);
  for (const a of admins) {
    if (a.userId === auth.userId) continue;
    const noticeId = await nextId(tx, 'TB_NOTICE_MSG');
    await tx.query(Q.Query_W_Dawon_MBR_PRF_UPD_040000_000007, [
      noticeId, a.userId, noticeTitle, `${BIZ_TYPE_NM[userBizTypeCd]} 회원이 사업자 정보를 저장했습니다. 확인해 주세요.`, auth.userId, auth.userId, auth.userId,
    ]);
    notices.push({ userId: a.userId, noticeId, noticeTitle });
  }
}

/**
 * 3.2 PUT / — 대화명·사업자 정보 저장
 * input: { nickNm, userBizTypeCd, bizRegNo, ceoNm, bizAddr, bizAddrDtl, bizCondNm, bizItemNm } (Route 가 형식 확인)
 */
export async function updateMyInfo({ auth, input }) {
  const v = { ...input };
  if (v.userBizTypeCd === 'NONE') {
    Object.assign(v, { bizRegNo: null, ceoNm: null, bizAddr: null, bizAddrDtl: null, bizCondNm: null, bizItemNm: null });
  } else {
    const missing = [['bizRegNo', '사업자등록번호'], ['bizAddr', '업장 주소'], ['ceoNm', '대표자'], ['bizCondNm', '업태'], ['bizItemNm', '업종']].filter(([k]) => !v[k]);
    if (missing.length) {
      throw new AppError(CODE.BAD_REQUEST, `${missing.map(([, nm]) => nm).join('·')}을(를) 입력해 주세요.`, { detailCd: 'BIZ_REQUIRED', data: { fields: missing.map(([k]) => k) } });
    }
    if (!validBizRegNo(v.bizRegNo)) throw new AppError(CODE.BAD_REQUEST, '사업자등록번호가 올바르지 않습니다. 숫자 10자리를 확인해 주세요.', { detailCd: 'BIZ_REG_NO' });
  }

  const notices = [];
  const saved = await withTransaction(async (tx) => {
    const [cur] = await tx.query(Q.Query_W_Dawon_MBR_PRF_UPD_040000_000002, [auth.userId]);
    if (!cur) throw new AppError(CODE.NOT_FOUND, '회원 정보를 찾을 수 없습니다.');
    // 확인 상태 — 없음이면 NULL, 확인에 쓰는 항목이 바뀌었으면 확인 대기(WAIT), 아니면 그대로
    const keys = ['userBizTypeCd', 'bizRegNo', 'ceoNm', 'bizAddr', 'bizCondNm', 'bizItemNm'];
    const changed = keys.some((k) => (cur[k] ?? null) !== (v[k] ?? null));
    let sts = cur.bizVerifyStsCd;
    if (v.userBizTypeCd === 'NONE') sts = null;
    else if (changed || !sts) sts = 'WAIT';
    const reset = v.userBizTypeCd === 'NONE' || changed ? 'Y' : 'N';
    await tx.query(Q.Query_W_Dawon_MBR_PRF_UPD_040000_000003, [
      v.nickNm, v.userBizTypeCd, v.bizRegNo, v.ceoNm, v.bizAddr, v.bizAddrDtl, v.bizCondNm, v.bizItemNm, sts, reset, auth.userId, auth.userId,
    ]);
    let removeFile = null;
    if (v.userBizTypeCd === 'NONE' && cur.bizFileExt) {
      await tx.query(Q.Query_W_Dawon_MBR_PRF_UPD_040000_000005, [auth.userId, auth.userId]);
      removeFile = { savePath: cur.bizFileSavePath, fileNm: fileNmOf(auth.userId, cur.bizFileExt) };
    }
    if (sts === 'WAIT' && (changed || cur.bizVerifyStsCd !== 'WAIT')) await notifyStaff(tx, auth, v.userBizTypeCd, notices);
    return { removeFile, waitYn: sts === 'WAIT' && changed ? 'Y' : 'N' };
  });
  emitNotices(notices);
  // 커밋 뒤 파일 정리 (실패해도 정보 저장은 유지)
  if (saved.removeFile) await removeStoredFile(saved.removeFile.savePath, saved.removeFile.fileNm).catch(() => {});
  return { ...(await getMyInfo({ auth })), waitYn: saved.waitYn };
}

/**
 * 3.3 POST /file — 사업자등록증 올리기 (+ 동의 시 AI 항목 추출). 추출 결과는 저장하지 않고 화면에 돌려줍니다.
 * file: multer 메모리 파일, aiAgreeYn: 'Y' 면 자동 추출
 */
export async function uploadBizFile({ auth, file, aiAgreeYn }) {
  if (!file?.buffer?.length) throw new AppError(CODE.BAD_REQUEST, '파일을 골라 주세요.', { detailCd: 'NO_FILE' });
  const ext = sniffDocExt(file.buffer);
  if (!ext || !DOC_EXTS.includes(ext)) throw new AppError(CODE.BAD_REQUEST, '이미지(png·jpg·webp)나 PDF 파일만 올릴 수 있습니다.', { detailCd: 'BAD_FILE_TYPE' });
  const dir = bizDir(auth.userId);
  if (!dir) throw new AppError(CODE.SERVER_ERROR, '파일 저장소가 준비되지 않았습니다.', { detailCd: 'NO_STORAGE' });
  // multer 는 파일 이름을 latin1 로 읽으므로 한글이 깨지지 않게 되돌림
  const orgNm = Buffer.from(String(file.originalname ?? ''), 'latin1').toString('utf8').replace(/\.[^.]*$/, '').replace(/[\\/\p{Cc}\p{Cf}]/gu, '').slice(0, 200) || 'biz';
  const fileNm = fileNmOf(auth.userId, ext);

  await writeStoredFile(dir, fileNm, file.buffer, DOC_EXTS.map((e) => fileNmOf(auth.userId, e)));
  const notices = [];
  const saved = await withTransaction(async (tx) => {
    const [cur] = await tx.query(Q.Query_W_Dawon_MBR_PRF_UPD_040000_000002, [auth.userId]);
    if (!cur) throw new AppError(CODE.NOT_FOUND, '회원 정보를 찾을 수 없습니다.');
    await tx.query(Q.Query_W_Dawon_MBR_PRF_UPD_040000_000004, [dir, orgNm, ext, auth.userId, auth.userId]);
    if (cur.userBizTypeCd !== 'NONE') await notifyStaff(tx, auth, cur.userBizTypeCd, notices);
    return { bizTypeCd: cur.userBizTypeCd };
  });
  emitNotices(notices);

  let extract = { status: 'SKIPPED' };
  if (aiAgreeYn === 'Y') extract = await extractBizDoc({ buffer: file.buffer, ext });
  return { bizFile: { orgNm, ext }, extract, bizVerifyStsCd: saved.bizTypeCd === 'NONE' ? null : 'WAIT' };
}

/** 3.4 GET /file — 내 사업자등록증 보기 */
export async function getBizFile({ auth }) {
  const [r] = await query(Q.Query_W_Dawon_MBR_PRF_UPD_040000_000001, [auth.userId]);
  if (!r?.bizFileExt) return null;
  return resolveStoredFile(r.bizFileSavePath, fileNmOf(auth.userId, r.bizFileExt));
}
