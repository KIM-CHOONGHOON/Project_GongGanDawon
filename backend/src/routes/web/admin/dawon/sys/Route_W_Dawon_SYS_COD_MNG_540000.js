// Route_W_Dawon_SYS_COD_MNG_540000 — 공통 코드 관리 (WEB 관리자 전용, SYS)
// 거래별 MD: docs/Web/Dawon/W_Dawon_SYS_COD_MNG_540000 (공통 코드 관리).md §3
import { Router } from 'express';
import { ok } from '../../../../../common/response.js';
import { badInput, msg } from '../../../../../common/message.js';
import { requireAdmin, requireAuth, requirePgmAuth } from '../../../../../common/auth.js';
import * as service from '../../../../../services/web/admin/dawon/sys/Service_W_Dawon_SYS_COD_MNG_540000.js';

const PGM_ID = 'W_Dawon_SYS_COD_MNG_540000';
export const basePath = '/api/web/admin/dawon/sys/cod/mng/540000';
export const router = Router();
router.use(requireAuth, requireAdmin, requirePgmAuth(PGM_ID));
router.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });

const CODE_RE = /^[A-Z][A-Z0-9_]{1,29}$/;

async function text(value, name, max) {
  const s = typeof value === 'string' ? value.replace(/\p{Cc}/gu, ' ').trim() : '';
  if (!s) throw await badInput('COM_E_0001', name);
  if (s.length > max) throw await badInput('COM_E_0002', name, max);
  return s;
}
async function reason(value) {
  const s = typeof value === 'string' ? value.trim() : '';
  if (s.length < 10 || s.length > 500) throw await badInput('COM_E_0004');
  return s;
}
async function group(value) {
  if (typeof value !== 'string' || !CODE_RE.test(value)) throw await badInput('COM_E_0003', '코드 그룹');
  return value;
}
async function order(value) {
  if (!Number.isInteger(value) || value < 0 || value > 9999) throw await badInput('COM_E_0003', '순서');
  return value;
}

/** 3.1 GET / — 코드 그룹 목록 */
router.get('/', async (req, res) => {
  const keyword = typeof req.query.keyword === 'string' ? req.query.keyword.trim().slice(0, 50) : '';
  return ok(res, await service.getGroups({ auth: req.auth, keyword }));
});

/** 3.2 GET /detail — 그룹의 항목 */
router.get('/detail', async (req, res) => ok(res, await service.getDetail({ auth: req.auth, grpCd: await group(req.query.grpCd) })));

/** 3.3 PUT / — 항목 수정 */
router.put('/', async (req, res) => {
  const b = req.body || {};
  if (typeof b.codeDtlId !== 'string' || !/^CD\d{8}$/.test(b.codeDtlId)) throw await badInput('COM_E_0003', '코드 항목');
  if (!['Y', 'N'].includes(b.useYn)) throw await badInput('COM_E_0003', '사용 여부');
  const data = await service.updateItem({
    auth: req.auth,
    grpCd: await group(b.grpCd),
    codeDtlId: b.codeDtlId,
    dtlNm: await text(b.dtlNm, '이름', 100),
    sortOrd: await order(b.sortOrd),
    useYn: b.useYn,
    modDt: String(b.modDt ?? ''),
    reasonCn: await reason(b.reasonCn),
  });
  return ok(res, data, await msg('SYS_I_0001'));
});

/** 3.4 POST / — 항목 추가 */
router.post('/', async (req, res) => {
  const b = req.body || {};
  const grpCd = await group(b.grpCd);
  if (typeof b.dtlCd !== 'string' || !CODE_RE.test(b.dtlCd)) throw await badInput('SYS_E_0004');
  const data = await service.addItem({
    auth: req.auth, grpCd, dtlCd: b.dtlCd,
    dtlNm: await text(b.dtlNm, '이름', 100),
    sortOrd: await order(b.sortOrd),
    reasonCn: await reason(b.reasonCn),
  });
  return ok(res, data, await msg('SYS_I_0002'));
});
