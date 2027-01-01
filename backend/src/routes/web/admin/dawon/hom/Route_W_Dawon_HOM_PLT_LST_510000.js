// Route_W_Dawon_HOM_PLT_LST_510000 — 홈페이지 플랫폼 노출 관리 (WEB 관리자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_HOM_PLT_LST_510000 (홈페이지 플랫폼 노출 관리).md §3 · 2027-01-01 작성 (D-65)
import { Router } from 'express';
import multer from 'multer';
import { ok } from '../../../../../common/response.js';
import { badInput, msg } from '../../../../../common/message.js';
import { requireAdmin, requireAuth, requirePgmAuth } from '../../../../../common/auth.js';
import { IMAGE_KINDS, PLATFORM_ID_RE, PLATFORM_IMAGE_MAX_BYTES, setImageHeaders } from '../../../../../common/hom/platformImage.js';
import * as service from '../../../../../services/web/admin/dawon/hom/Service_W_Dawon_HOM_PLT_LST_510000.js';

export const basePath = '/api/web/admin/dawon/hom/plt/lst/510000';
export const router = Router();
router.use(requireAuth, requireAdmin, requirePgmAuth('W_Dawon_HOM_PLT_LST_510000'));
router.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });

async function text(v, name, max, required = true) {
  const s = typeof v === 'string' ? v.replace(/\r\n?/g, '\n').replace(/[^\P{Cc}\n]/gu, '').trim() : '';
  if (required && !s) throw await badInput('COM_E_0001', name);
  if ([...s].length > max) throw await badInput('COM_E_0002', name, max);
  return s || null;
}
async function yn(v, name) {
  if (v !== 'Y' && v !== 'N') throw await badInput('COM_E_0003', name);
  return v;
}
async function paging(q) {
  const page = Number(q.page ?? 1);
  const size = Number(q.size ?? 20);
  if (!Number.isInteger(page) || page < 1 || page > 10000) throw await badInput('COM_E_0003', 'page');
  if (![20, 50, 100].includes(size)) throw await badInput('COM_E_0003', 'size');
  return { page, size };
}
async function readId(v) {
  if (typeof v !== 'string' || !PLATFORM_ID_RE.test(v)) throw await badInput('COM_E_0003', '플랫폼');
  return v;
}
async function readKind(v) {
  if (!IMAGE_KINDS.includes(v)) throw await badInput('COM_E_0003', '이미지 종류');
  return v;
}
/** https 주소만 (아이디·비밀번호가 든 주소 거부) → 정리된 주소 | null */
async function readUrl(v, name) {
  const s = await text(v, name, 300, false);
  if (!s) return null;
  let u;
  try { u = new URL(s); } catch { throw await badInput('HOM_E_0005', name); }
  if (u.protocol !== 'https:' || u.username || u.password) throw await badInput('HOM_E_0005', name);
  if (u.href.length > 300) throw await badInput('COM_E_0002', name, 300);
  return u;
}
async function readFields(b) {
  const iconNm = typeof b.iconNm === 'string' ? b.iconNm : '';
  if (!/^ti-[a-z0-9-]{1,40}$/.test(iconNm)) throw await badInput('COM_E_0003', '아이콘');
  const play = await readUrl(b.playStoreUrl, 'Google Play 주소');
  if (play && (play.hostname !== 'play.google.com' || !play.pathname.startsWith('/store/apps/'))) throw await badInput('HOM_E_0006');
  return {
    platformNm: (await text(b.platformNm, '플랫폼 이름', 50)).replace(/\n/g, ' '),
    iconNm,
    summaryCn: (await text(b.summaryCn, '한 줄 소개', 50)).replace(/\n/g, ' '),
    descCn: await text(b.descCn, '설명', 1000),
    playStoreUrl: play?.href ?? null,
    webUrl: (await readUrl(b.webUrl, '웹 주소'))?.href ?? null,
    dispYn: await yn(b.dispYn ?? 'Y', '노출 여부'),
  };
}
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: PLATFORM_IMAGE_MAX_BYTES, files: 1, fields: 5, fieldSize: 200 } });
function uploadImage(req, res, next) {
  upload.single('image')(req, res, async (err) => {
    if (!err) return next();
    return next(err instanceof multer.MulterError ? await badInput('HOM_E_0008') : err);
  });
}

/** 3.1 GET / — 플랫폼 목록 */
router.get('/', async (req, res) => {
  const q = req.query;
  const dispYn = q.dispYn ? await yn(q.dispYn, '노출 여부') : null;
  const keyword = typeof q.keyword === 'string' ? q.keyword.trim().slice(0, 50) : '';
  return ok(res, await service.getList({ auth: req.auth, dispYn, keyword, ...(await paging(q)) }));
});

/** 3.8 GET /image — 로고·QR 미리보기 */
router.get('/image', async (req, res) => {
  const file = await service.getImageFile({ auth: req.auth, platformId: await readId(req.query.platformId), kind: await readKind(req.query.kind) });
  setImageHeaders(res, file.contentType, 'private, no-store');
  return res.sendFile(file.absPath);
});

/** 3.2 POST / — 등록 */
router.post('/', async (req, res) => ok(res, await service.create({ auth: req.auth, v: await readFields(req.body || {}) }), await msg('HOM_I_0001')));

/** 3.3 PUT / — 수정 */
router.put('/', async (req, res) => {
  const b = req.body || {};
  return ok(res, await service.update({ auth: req.auth, platformId: await readId(b.platformId), modDt: String(b.modDt ?? ''), v: await readFields(b) }), await msg('HOM_I_0001'));
});

/** 3.4 PUT /sort — 순서 */
router.put('/sort', async (req, res) => {
  const ids = req.body?.platformIds;
  if (!Array.isArray(ids) || !ids.length || ids.length > 500 || new Set(ids).size !== ids.length) throw await badInput('COM_E_0003', '순서');
  for (const id of ids) await readId(id);
  return ok(res, await service.sort({ auth: req.auth, platformIds: ids }), await msg('HOM_I_0003'));
});

/** 3.5 PUT /delete — 삭제 */
router.put('/delete', async (req, res) => {
  const b = req.body || {};
  return ok(res, await service.remove({ auth: req.auth, platformId: await readId(b.platformId), modDt: String(b.modDt ?? '') }), await msg('HOM_I_0002'));
});

/** 3.6 PUT /image — 로고·QR 올리기 (multipart: platformId, modDt, kind, image) */
router.put('/image', uploadImage, async (req, res) => {
  const b = req.body || {};
  return ok(res, await service.saveImage({ auth: req.auth, platformId: await readId(b.platformId), modDt: String(b.modDt ?? ''), kind: await readKind(b.kind), file: req.file }), await msg('HOM_I_0001'));
});

/** 3.7 PUT /image/delete — 로고·QR 지우기 */
router.put('/image/delete', async (req, res) => {
  const b = req.body || {};
  return ok(res, await service.removeImage({ auth: req.auth, platformId: await readId(b.platformId), modDt: String(b.modDt ?? ''), kind: await readKind(b.kind) }), await msg('HOM_I_0002'));
});
