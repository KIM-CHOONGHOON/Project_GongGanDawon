// 앱 서버 폴더용 통로 — 공통 인프라 (2027-01-01, D-72)
// App/Dawon/{android|ios} 의 router·restAPI·service 가 쓰는 공통 기능을 한곳에서 내보냅니다.
// (express 같은 꾸러미는 backend/node_modules 에만 있어 앱 폴더에서 바로 부를 수 없습니다)
// 앱 화면 파일은 이 파일을 직접 부르지 않고 자기 앱의 backend/kit.js 를 씁니다.
import multer from 'multer';
import { badInput as bad } from './message.js';
import { UPLOAD_MAX_BYTES, UPLOAD_MAX_CNT } from './storage.js';

export { Router } from 'express';
export { query, withTransaction, withTransactionRetry } from './db.js';
export { AppError, CODE, ok } from './response.js';
export { badInput, msg, msgError } from './message.js';
export { codeNamer, codesOf } from './code.js';
export { nextId } from './idGenerator.js';
export { rateLimit } from './rateLimit.js';
export { REFRESH_EXPIRE_DAYS, requireAuth, requirePgmAuth, signAccessToken } from './auth.js';
export * from './crypto.js';
export { compareVer, currentOf, readTermsFile, readTermsHtml, termsFileOf, withStatus } from './terms.js';
export { issueFindToken, readFindToken } from './mbr/findToken.js';
export { changePlan, isFriend, relationOf, requestPlan } from './mbr/friendRule.js';
export { calcTaskSts, calendarRange, isDate, toDt } from './tsk/taskRule.js';
export { makeThumb, prepareUpload, removeStoredFile, removeUpload, resolveStoredFile, resolveUpload, saveUpload, sniffDocExt, storageDir, writeStoredFile } from './storage.js';
export { extractBizDoc, isConfigured as aiConfigured } from './ai/bizDocParser.js';
export { PLATFORM_ID_RE, withImageYn } from './hom/platformImage.js';
export { checkWithdraw, emitWithdrawn, withdrawMember } from './mbr/withdraw.js';
export { sendSms } from './sms/smsSender.js';
export { emitNotices, emitSessionLogout, emitToRoom, emitToUser, registerSocketHandler, removeUserFromRoom } from '../socket/socketServer.js';

const DEVICE_UUID_RE = /^[A-Za-z0-9-]{8,64}$/;
const short = (v, max) => (typeof v === 'string' && v.trim() ? v.trim().slice(0, max) : null);

/** 앱이 보낸 기기 정보 — 유형은 휴대전화·태블릿만 (PC 는 WEB 전용). 형식이 틀리면 null */
export function readAppDevice(d) {
  if (!d || typeof d !== 'object' || !['PHONE', 'TABLET'].includes(d.deviceTypeCd)) return null;
  if (typeof d.deviceUuid !== 'string' || !DEVICE_UUID_RE.test(d.deviceUuid)) return null;
  return { deviceTypeCd: d.deviceTypeCd, deviceUuid: d.deviceUuid, deviceNm: short(d.deviceNm, 100), osNm: short(d.osNm, 50), appVer: short(d.appVer, 20), pushToken: short(d.pushToken, 512) };
}

const files = multer({ storage: multer.memoryStorage(), limits: { fileSize: UPLOAD_MAX_BYTES, files: UPLOAD_MAX_CNT, fields: 10, fieldSize: 8 * 1024 } }).array('files', UPLOAD_MAX_CNT);
/** 앱은 파일 이름을 퍼센트 글자(%EC…)로 바꿔 보냄 → 되돌리고, storage.js 가 읽는 latin1 모양으로 맞춤 */
function fixName(name) {
  if (!/^[\x20-\x7e]*$/.test(name) || !name.includes('%')) return name;
  try { return Buffer.from(decodeURIComponent(name), 'utf8').toString('latin1'); } catch { return name; }
}
/** 올린 파일 받기 (multipart 'files') — 권한을 확인한 뒤에만 부릅니다. 크기·개수를 넘으면 안내 */
export const readFiles = (req, res, next) => files(req, res, (err) => {
  if (!err) { (req.files ?? []).forEach((f) => { f.originalname = fixName(f.originalname); }); return next(); }
  return err instanceof multer.MulterError ? bad('COM_E_0009').then(next) : next(err);
});
/** 파일 하나 받기 (multipart 'file') — 크기를 넘거나 형식이 다르면 msgCd 로 안내 */
export function readFile(maxBytes, msgCd) {
  const one = multer({ storage: multer.memoryStorage(), limits: { fileSize: maxBytes, files: 1, fields: 5, fieldSize: 100 } }).single('file');
  return (req, res, next) => one(req, res, (err) => {
    if (!err) { if (req.file) req.file.originalname = fixName(req.file.originalname); return next(); }
    return err instanceof multer.MulterError ? bad(msgCd).then(next) : next(err);
  });
}
