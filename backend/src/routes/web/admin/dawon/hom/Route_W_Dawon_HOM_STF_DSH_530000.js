// Route_W_Dawon_HOM_STF_DSH_530000 — 앱 링크 문자 발송 현황 (WEB 관리자, 조회만)
// 거래별 MD: docs/Web/Dawon/W_Dawon_HOM_STF_DSH_530000 (앱 링크 문자 발송 현황).md §3 · 2027-01-01 작성 (D-65)
import { Router } from 'express';
import { ok } from '../../../../../common/response.js';
import { badInput } from '../../../../../common/message.js';
import { requireAdmin, requireAuth, requirePgmAuth } from '../../../../../common/auth.js';
import { PLATFORM_ID_RE } from '../../../../../common/hom/platformImage.js';
import * as service from '../../../../../services/web/admin/dawon/hom/Service_W_Dawon_HOM_STF_DSH_530000.js';

export const basePath = '/api/web/admin/dawon/hom/stf/dsh/530000';
export const router = Router();
router.use(requireAuth, requireAdmin, requirePgmAuth('W_Dawon_HOM_STF_DSH_530000'));
router.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });

async function paging(q) {
  const page = Number(q.page ?? 1);
  const size = Number(q.size ?? 20);
  if (!Number.isInteger(page) || page < 1 || page > 10000) throw await badInput('COM_E_0003', 'page');
  if (![20, 50, 100].includes(size)) throw await badInput('COM_E_0003', 'size');
  return { page, size };
}
const MAX_DAYS = 90;
const kst = (ms) => new Date(ms + 9 * 3600 * 1000).toISOString().slice(0, 10);

async function readDay(v, name, fallback) {
  if (v === undefined || v === '') return fallback;
  const d = typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) ? new Date(`${v}T00:00:00Z`) : null;
  if (!d || Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== v) throw await badInput('COM_E_0003', name);
  return v;
}
/** 검색 조건 — 기간을 주지 않으면 최근 30일 */
async function readCond(q) {
  const toDt = await readDay(q.toDt, '종료일', kst(Date.now()));
  const fromDt = await readDay(q.fromDt, '시작일', kst(Date.now() - 29 * 86400 * 1000));
  const days = (Date.parse(toDt) - Date.parse(fromDt)) / 86400000 + 1;
  if (days < 1) throw await badInput('COM_E_0003', '기간');
  if (days > MAX_DAYS) throw await badInput('HOM_E_0015', MAX_DAYS);
  if (q.platformId && !PLATFORM_ID_RE.test(q.platformId)) throw await badInput('COM_E_0003', '플랫폼');
  if (q.channelCd && !['WEB', 'ANDROID', 'IOS'].includes(q.channelCd)) throw await badInput('COM_E_0003', '채널');
  return { fromDt, toDt, platformId: q.platformId || null, channelCd: q.channelCd || null };
}

/** 3.1 GET / — 집계 */
router.get('/', async (req, res) => ok(res, await service.getStats({ auth: req.auth, ...(await readCond(req.query)) })));

/** 3.2 GET /logs — 발송 목록 */
router.get('/logs', async (req, res) => {
  const q = req.query;
  if (q.sendStsCd && !['SENT', 'FAILED', 'BLOCKED'].includes(q.sendStsCd)) throw await badInput('COM_E_0003', '결과');
  return ok(res, await service.getLogs({ auth: req.auth, ...(await readCond(q)), sendStsCd: q.sendStsCd || null, ...(await paging(q)) }));
});
