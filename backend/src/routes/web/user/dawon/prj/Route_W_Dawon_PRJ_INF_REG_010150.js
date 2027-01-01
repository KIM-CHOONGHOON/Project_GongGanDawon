// Route_W_Dawon_PRJ_INF_REG_010150 — 프로젝트 기본정보 등록 (WEB 직원 전용, PRJ, 2027-01-01)
// 거래별 MD: docs/Web/Dawon/W_Dawon_PRJ_INF_REG_010150 (프로젝트 기본정보 등록).md §3
// 접근: requireAuth + requirePgmAuth(STAFF) + Service 직원 재확인
import { Router } from 'express';
import { ok } from '../../../../../common/response.js';
import { requireAuth, requirePgmAuth } from '../../../../../common/auth.js';
import { badInput, msg } from '../../../../../common/message.js';
import * as service from '../../../../../services/web/user/dawon/prj/Service_W_Dawon_PRJ_INF_REG_010150.js';

export const basePath = '/api/web/dawon/prj/inf/reg/010150';
export const router = Router();
router.use(requireAuth, requirePgmAuth('W_Dawon_PRJ_INF_REG_010150'));

const PRJ_ID_RE = /^PJ\d{8}$/;
const PRJ_CD_RE = /^[a-z][a-z0-9-]{1,29}$/;
const URL_RE = /^https?:\/\/[^\s]+$/;

async function text(v, label, max, required = false) {
  const s = typeof v === 'string' ? v.trim() : '';
  if (required && !s) throw await badInput('COM_E_0001', label);
  if (s.length > max) throw await badInput('COM_E_0002', label, max);
  return s || null;
}
async function url(v, label) {
  const s = await text(v, label, 300);
  if (s && !URL_RE.test(s)) throw await badInput('COM_E_0003', label);
  return s;
}
async function readFields(b) {
  return {
    prjNm: await text(b.prjNm, '프로젝트 이름', 100, true),
    prjTypeCd: await text(b.prjTypeCd, '유형', 30, true),
    prjStsCd: (await text(b.prjStsCd, '진행 상태', 30)) ?? 'ACTIVE',
    platformId: await text(b.platformId, '홈페이지 플랫폼', 10),
    clientNm: b.prjTypeCd === 'ORDER' ? await text(b.clientNm, '발주처', 100) : null,
    pmUserId: await text(b.pmUserId, '담당자', 15),
    rootPath: await text(b.rootPath, '루트 경로', 300),
    storagePath: await text(b.storagePath, '저장소 경로', 300),
    webUrl: await url(b.webUrl, '화면 주소'),
    apiUrl: await url(b.apiUrl, 'API 주소'),
  };
}

/** 3.1 GET /init?prjId= — 코드·플랫폼·직원 목록과 수정 대상 */
router.get('/init', async (req, res) => {
  const prjId = req.query.prjId || null;
  if (prjId && !PRJ_ID_RE.test(prjId)) throw await badInput('COM_E_0003', '프로젝트');
  const data = await service.getInit({ auth: req.auth, prjId });
  res.set('Cache-Control', 'no-store');
  return ok(res, data);
});

/** 3.2 POST / — 프로젝트 등록 */
router.post('/', async (req, res) => {
  const b = req.body || {};
  const prjCd = typeof b.prjCd === 'string' ? b.prjCd.trim() : '';
  if (!PRJ_CD_RE.test(prjCd)) throw await badInput('PRJ_E_0003');
  const data = await service.create({ auth: req.auth, fields: { ...(await readFields(b)), prjCd } });
  return ok(res, data, await msg('PRJ_I_0001'));
});

/** 3.3 PUT / — 기본정보 수정 */
router.put('/', async (req, res) => {
  const b = req.body || {};
  if (!PRJ_ID_RE.test(b.prjId ?? '')) throw await badInput('COM_E_0003', '프로젝트');
  if (!Number.isInteger(b.versionNo)) throw await badInput('COM_E_0003', '버전');
  const data = await service.update({ auth: req.auth, prjId: b.prjId, versionNo: b.versionNo, fields: await readFields(b) });
  return ok(res, data, await msg('PRJ_I_0008'));
});
