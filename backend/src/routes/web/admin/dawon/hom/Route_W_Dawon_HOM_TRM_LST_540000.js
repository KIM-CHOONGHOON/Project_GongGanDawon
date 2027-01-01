// Route_W_Dawon_HOM_TRM_LST_540000 — 약관 등록·게시 관리 (WEB 관리자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_HOM_TRM_LST_540000 (약관 등록·게시 관리).md §3 · 2027-01-01 작성 (D-66)
import { Router } from 'express';
import multer from 'multer';
import { ok } from '../../../../../common/response.js';
import { badInput, msg } from '../../../../../common/message.js';
import { requireAdmin, requireAuth, requirePgmAuth } from '../../../../../common/auth.js';
import { readDay, readPick, readReason } from '../../../../../common/adminInput.js';
import { UPLOAD_MAX_BYTES } from '../../../../../common/storage.js';
import * as service from '../../../../../services/web/admin/dawon/hom/Service_W_Dawon_HOM_TRM_LST_540000.js';

export const basePath = '/api/web/admin/dawon/hom/trm/lst/540000';
export const router = Router();
router.use(requireAuth, requireAdmin, requirePgmAuth('W_Dawon_HOM_TRM_LST_540000'));
router.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });

const readId = (v) => readPick(v, /^TR\d{8}$/, '약관', true);
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: UPLOAD_MAX_BYTES, files: 1, fields: 5, fieldSize: 4000 } });
function uploadFile(req, res, next) {
  upload.single('file')(req, res, async (err) => {
    if (!err) return next();
    return next(err instanceof multer.MulterError ? await badInput('HOM_E_0016') : err);
  });
}

/** 3.1 GET / — 종류별 버전 */
router.get('/', async (req, res) => ok(res, await service.getList({ auth: req.auth })));

/** 3.2 GET /view — 본문과 게시 조건 */
router.get('/view', async (req, res) => ok(res, await service.getView({ auth: req.auth, termsId: await readId(req.query.termsId) })));

/** 3.3 GET /file — 워드 원본 */
router.get('/file', async (req, res) => {
  const file = await service.getFile({ auth: req.auth, termsId: await readId(req.query.termsId) });
  res.set({ 'Content-Type': file.contentType, 'X-Content-Type-Options': 'nosniff', 'Content-Disposition': `attachment; filename*=UTF-8''${encodeURIComponent(file.fileNm)}` });
  return res.send(file.buffer);
});

/** 3.4 POST / — 새 버전 올리기 (multipart: termsTypeCd, termsVer, reasonCn, file) */
router.post('/', uploadFile, async (req, res) => {
  const b = req.body || {};
  return ok(res, await service.create({
    auth: req.auth,
    termsTypeCd: await readPick(b.termsTypeCd, ['TERMS', 'PRIVACY_POLICY', 'PRIVACY', 'MARKETING'], '약관 종류', true),
    termsVer: await readPick(b.termsVer, /^(0|[1-9]\d?)\.(0|[1-9]\d?)$/, '버전(예: 1.1)', true),
    reasonCn: await readReason(b.reasonCn),
    file: req.file,
  }), await msg('HOM_I_0004'));
});

/** 3.5 PUT /file — 초안 파일 바꾸기 (multipart: termsId, modDt, reasonCn, file) */
router.put('/file', uploadFile, async (req, res) => {
  const b = req.body || {};
  return ok(res, await service.replaceFile({ auth: req.auth, termsId: await readId(b.termsId), modDt: String(b.modDt ?? ''), reasonCn: await readReason(b.reasonCn), file: req.file }), await msg('HOM_I_0004'));
});

/** 3.6 PUT /publish — 게시 */
router.put('/publish', async (req, res) => {
  const b = req.body || {};
  const effectDt = await readDay(b.effectDt, '시행일');
  if (!effectDt) throw await badInput('COM_E_0001', '시행일');
  return ok(res, await service.publish({
    auth: req.auth, termsId: await readId(b.termsId), modDt: String(b.modDt ?? ''), effectDt,
    majorYn: (await readPick(b.majorYn, ['Y', 'N'], '중요한 변경')) ?? 'N', reasonCn: await readReason(b.reasonCn),
  }), await msg('HOM_I_0005'));
});
