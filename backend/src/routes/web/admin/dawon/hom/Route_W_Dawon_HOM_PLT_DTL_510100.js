// Route_W_Dawon_HOM_PLT_DTL_510100 — 플랫폼 영상 관리 (WEB 관리자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_HOM_PLT_DTL_510100 (플랫폼 영상 관리).md §3 · 2027-01-01 작성 (D-65)
import { Router } from 'express';
import { ok } from '../../../../../common/response.js';
import { badInput, msg } from '../../../../../common/message.js';
import { requireAdmin, requireAuth, requirePgmAuth } from '../../../../../common/auth.js';
import { PLATFORM_ID_RE } from '../../../../../common/hom/platformImage.js';
import { youtubeIdOf } from '../../../../../common/hom/youtube.js';
import * as service from '../../../../../services/web/admin/dawon/hom/Service_W_Dawon_HOM_PLT_DTL_510100.js';

export const basePath = '/api/web/admin/dawon/hom/plt/dtl/510100';
export const router = Router();
router.use(requireAuth, requireAdmin, requirePgmAuth('W_Dawon_HOM_PLT_DTL_510100'));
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
const VIDEO_ID_RE = /^HV\d{10}$/;
async function readId(v, re, name) {
  if (typeof v !== 'string' || !re.test(v)) throw await badInput('COM_E_0003', name);
  return v;
}
async function readFields(b) {
  let durationSec = null;
  if (b.durationSec !== undefined && b.durationSec !== null && b.durationSec !== '') {
    durationSec = Number(b.durationSec);
    if (!Number.isInteger(durationSec) || durationSec < 1 || durationSec > 86400) throw await badInput('COM_E_0003', '길이');
  }
  return { videoTitle: (await text(b.videoTitle, '제목', 100)).replace(/\n/g, ' '), durationSec, dispYn: await yn(b.dispYn ?? 'Y', '노출 여부') };
}

/** 3.1 GET / — 플랫폼과 영상 목록 */
router.get('/', async (req, res) => {
  const platformId = req.query.platformId ? await readId(req.query.platformId, PLATFORM_ID_RE, '플랫폼') : null;
  return ok(res, await service.getVideos({ auth: req.auth, platformId }));
});

/** 3.2 POST / — 등록 (youtube: 주소 또는 영상 ID) */
router.post('/', async (req, res) => {
  const b = req.body || {};
  const platformId = await readId(b.platformId, PLATFORM_ID_RE, '플랫폼');
  const youtubeVideoId = youtubeIdOf(String(b.youtube ?? '').slice(0, 500));
  if (!youtubeVideoId) throw await badInput('HOM_E_0010');
  return ok(res, await service.create({ auth: req.auth, platformId, youtubeVideoId, v: await readFields(b) }), await msg('HOM_I_0001'));
});

/** 3.3 PUT / — 수정 */
router.put('/', async (req, res) => {
  const b = req.body || {};
  return ok(res, await service.update({ auth: req.auth, videoId: await readId(b.videoId, VIDEO_ID_RE, '영상'), modDt: String(b.modDt ?? ''), v: await readFields(b) }), await msg('HOM_I_0001'));
});

/** 3.4 PUT /sort — 순서 */
router.put('/sort', async (req, res) => {
  const { platformId, videoIds: ids } = req.body || {};
  if (!Array.isArray(ids) || !ids.length || ids.length > 500 || new Set(ids).size !== ids.length) throw await badInput('COM_E_0003', '순서');
  for (const id of ids) await readId(id, VIDEO_ID_RE, '영상');
  return ok(res, await service.sort({ auth: req.auth, platformId: await readId(platformId, PLATFORM_ID_RE, '플랫폼'), videoIds: ids }), await msg('HOM_I_0003'));
});

/** 3.5 PUT /delete — 삭제 */
router.put('/delete', async (req, res) => {
  const b = req.body || {};
  return ok(res, await service.remove({ auth: req.auth, videoId: await readId(b.videoId, VIDEO_ID_RE, '영상'), modDt: String(b.modDt ?? '') }), await msg('HOM_I_0002'));
});
