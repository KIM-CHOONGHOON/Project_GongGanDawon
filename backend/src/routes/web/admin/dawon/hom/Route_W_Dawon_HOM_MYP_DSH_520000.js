// Route_W_Dawon_HOM_MYP_DSH_520000 — 홈페이지 공지 관리 (WEB 관리자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_HOM_MYP_DSH_520000 (홈페이지 공지 관리).md §3 · 2027-01-01 작성 (D-65)
import { Router } from 'express';
import { ok } from '../../../../../common/response.js';
import { badInput, msg } from '../../../../../common/message.js';
import { requireAdmin, requireAuth, requirePgmAuth } from '../../../../../common/auth.js';
import * as service from '../../../../../services/web/admin/dawon/hom/Service_W_Dawon_HOM_MYP_DSH_520000.js';

export const basePath = '/api/web/admin/dawon/hom/myp/dsh/520000';
export const router = Router();
router.use(requireAuth, requireAdmin, requirePgmAuth('W_Dawon_HOM_MYP_DSH_520000'));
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
const TARGETS = ['ALL', 'MEMBER', 'STAFF'];
async function oneOf(v, list, name) {
  if (!list.includes(v)) throw await badInput('COM_E_0003', name);
  return v;
}
async function readId(v) {
  if (typeof v !== 'string' || !/^HN\d{10}$/.test(v)) throw await badInput('COM_E_0003', '공지');
  return v;
}
/** 'YYYY-MM-DD HH:mm' (있는 날짜만) */
async function readDt(v, name) {
  const s = typeof v === 'string' ? v.replace('T', ' ').slice(0, 16) : '';
  const d = /^20\d{2}-\d{2}-\d{2} \d{2}:\d{2}$/.test(s) ? new Date(`${s.replace(' ', 'T')}:00Z`) : null;
  if (!d || Number.isNaN(d.getTime()) || d.toISOString().slice(0, 16).replace('T', ' ') !== s) throw await badInput('COM_E_0003', name);
  return `${s}:00`;
}
async function readFields(b) {
  const postStartDt = await readDt(b.postStartDt, '게시 시작');
  const postEndDt = b.postEndDt ? await readDt(b.postEndDt, '게시 종료') : null;
  if (postEndDt && postEndDt <= postStartDt) throw await badInput('HOM_E_0014');
  return {
    noticeTargetCd: await oneOf(b.noticeTargetCd, TARGETS, '대상'),
    noticeTitle: (await text(b.noticeTitle, '제목', 100)).replace(/\n/g, ' '),
    noticeCn: await text(b.noticeCn, '내용', 5000),
    postStartDt, postEndDt, pinYn: await yn(b.pinYn ?? 'N', '상단 고정'),
  };
}

/** 3.1 GET / — 공지 목록 */
router.get('/', async (req, res) => {
  const q = req.query;
  return ok(res, await service.getList({
    auth: req.auth,
    noticeTargetCd: q.noticeTargetCd ? await oneOf(q.noticeTargetCd, TARGETS, '대상') : null,
    postStsCd: q.postStsCd ? await oneOf(q.postStsCd, Object.keys(service.POST_STS), '게시 상태') : null,
    keyword: typeof q.keyword === 'string' ? q.keyword.trim().slice(0, 50) : '',
    ...(await paging(q)),
  }));
});

/** 3.2 POST / — 등록 */
router.post('/', async (req, res) => ok(res, await service.create({ auth: req.auth, v: await readFields(req.body || {}) }), await msg('HOM_I_0001')));

/** 3.3 PUT / — 수정 */
router.put('/', async (req, res) => {
  const b = req.body || {};
  return ok(res, await service.update({ auth: req.auth, homNoticeId: await readId(b.homNoticeId), modDt: String(b.modDt ?? ''), v: await readFields(b) }), await msg('HOM_I_0001'));
});

/** 3.4 PUT /delete — 삭제 */
router.put('/delete', async (req, res) => {
  const b = req.body || {};
  return ok(res, await service.remove({ auth: req.auth, homNoticeId: await readId(b.homNoticeId), modDt: String(b.modDt ?? '') }), await msg('HOM_I_0002'));
});
