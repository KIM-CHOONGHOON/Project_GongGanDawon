// Route_W_Dawon_PRJ_AIP_WIZ_010100 — AI 프롬프트 생성 마법사 (WEB 직원 전용, PRJ, 2027-01-01)
// 거래별 MD: docs/Web/Dawon/W_Dawon_PRJ_AIP_WIZ_010100 (AI 프롬프트 생성 마법사).md §3
// 접근: requireAuth + requirePgmAuth(STAFF) + Service 직원 재확인
import { Router } from 'express';
import { ok } from '../../../../../common/response.js';
import { requireAuth, requirePgmAuth } from '../../../../../common/auth.js';
import { badInput, msg } from '../../../../../common/message.js';
import * as service from '../../../../../services/web/user/dawon/prj/Service_W_Dawon_PRJ_AIP_WIZ_010100.js';

export const basePath = '/api/web/dawon/prj/aip/wiz/010100';
export const router = Router();
router.use(requireAuth, requirePgmAuth('W_Dawon_PRJ_AIP_WIZ_010100'));

const PRJ_ID_RE = /^PJ\d{8}$/;
const MAX_DOMAINS = 30;
const yn = (v) => (v === 'Y' ? 'Y' : 'N');
const list = (v) => (Array.isArray(v) ? [...new Set(v.filter((x) => typeof x === 'string' && x.length <= 30))].slice(0, 10) : []);

async function text(v, label, max, required = false) {
  const s = typeof v === 'string' ? v.trim() : '';
  if (required && !s) throw await badInput('COM_E_0001', label);
  if (s.length > max) throw await badInput('COM_E_0002', label, max);
  return s || null;
}
async function url(v, label) {
  const s = await text(v, label, 300);
  if (s && !/^https?:\/\/[^\s]+$/.test(s)) throw await badInput('COM_E_0003', label);
  return s;
}
async function readPrjId(v) {
  if (typeof v !== 'string' || !PRJ_ID_RE.test(v)) throw await badInput('COM_E_0003', '프로젝트');
  return v;
}
async function readVersion(v) {
  if (!Number.isInteger(v) || v < 1) throw await badInput('COM_E_0003', '버전');
  return v;
}
/** 마법사 입력 전체 — strict=false(미리보기)면 비어 있는 이름·중분류를 허용 */
async function readDraft(b, strict) {
  const p = b.prj && typeof b.prj === 'object' ? b.prj : {};
  const domains = Array.isArray(b.domains) ? b.domains : [];
  const gates = Array.isArray(b.gates) ? b.gates : [];
  if (domains.length > MAX_DOMAINS) throw await badInput('COM_E_0003', `업무 분류(최대 ${MAX_DOMAINS}행)`);
  if (gates.length !== 5 || gates.some((g, i) => g?.gateSeq !== i + 1)) throw await badInput('COM_E_0003', '우선순위');
  const prj = {
    prjCd: await text(p.prjCd, 'Git 스코프', 30),
    prjNm: await text(p.prjNm, '플랫폼명', 100, strict),
    prjTypeCd: await text(p.prjTypeCd, '유형', 30, strict),
    rootPath: await text(p.rootPath, '루트 경로', 300),
    storagePath: await text(p.storagePath, '저장소 경로', 300),
    webUrl: strict ? await url(p.webUrl, '화면 주소') : await text(p.webUrl, '화면 주소', 300),
    apiUrl: strict ? await url(p.apiUrl, 'API 주소') : await text(p.apiUrl, 'API 주소', 300),
    conceptCn: await text(p.conceptCn, '핵심 개념·방향', 3000),
    webYn: yn(p.webYn), appYn: yn(p.appYn), iosYn: yn(p.iosYn),
    webStackCd: await text(p.webStackCd, '웹 기술', 30),
    appStackCd: await text(p.appStackCd, '앱 기술', 30),
    backStackCd: await text(p.backStackCd, '서버 기술', 30),
    dbCd: await text(p.dbCd, '데이터베이스', 30),
    envKeyCn: await text(p.envKeyCn, '환경 변수 이름', 1200),
    authWebCds: list(p.authWebCds), authAppCds: list(p.authAppCds),
  };
  const ds = [];
  for (const [i, d] of domains.entries()) {
    ds.push({
      lrgCd: await text(d?.lrgCd, `${i + 1}행 대분류`, 30, true),
      midNm: (await text(d?.midNm, `${i + 1}행 중분류`, 100, strict)) ?? '(중분류)',
      directionCn: await text(d?.directionCn, `${i + 1}행 개발 방향`, 500),
      focusCn: await text(d?.focusCn, `${i + 1}행 중점 관리`, 500),
      promptYn: yn(d?.promptYn),
    });
  }
  const gs = [];
  for (const g of gates) {
    gs.push({
      gateSeq: g.gateSeq,
      gateNm: (await text(g.gateNm, `${g.gateSeq}순위 이름`, 100, strict)) ?? '(이름)',
      targetCn: await text(g.targetCn, `${g.gateSeq}순위 통과 기준`, 200),
    });
  }
  return { prj, domains: ds, gates: gs };
}

/** 3.1 GET /init — 프로젝트 선택 목록·코드 */
router.get('/init', async (req, res) => {
  res.set('Cache-Control', 'no-store');
  return ok(res, await service.getInit({ auth: req.auth }));
});

/** 3.2 GET /?prjId= — 프로젝트 한 건 */
router.get('/', async (req, res) => {
  const prjId = await readPrjId(req.query.prjId);
  res.set('Cache-Control', 'no-store');
  return ok(res, await service.getProject({ auth: req.auth, prjId }));
});

/** 3.3 POST /preview — 미리보기 (저장하지 않음) */
router.post('/preview', async (req, res) => ok(res, await service.preview({ auth: req.auth, draft: await readDraft(req.body || {}, false) })));

/** 3.4 PUT / — 초안 저장 */
router.put('/', async (req, res) => {
  const b = req.body || {};
  const data = await service.save({
    auth: req.auth, prjId: await readPrjId(b.prjId), versionNo: await readVersion(b.versionNo), draft: await readDraft(b, true),
  });
  return ok(res, data, await msg('PRJ_I_0002'));
});

/** 3.5 PUT /request — 승인 요청 */
router.put('/request', async (req, res) => {
  const b = req.body || {};
  const data = await service.requestApproval({ auth: req.auth, prjId: await readPrjId(b.prjId), versionNo: await readVersion(b.versionNo) });
  return ok(res, data, await msg('PRJ_I_0003'));
});

/** 3.6 PUT /request/cancel — 승인 요청 취소 */
router.put('/request/cancel', async (req, res) => {
  const b = req.body || {};
  const data = await service.cancelRequest({ auth: req.auth, prjId: await readPrjId(b.prjId), versionNo: await readVersion(b.versionNo) });
  return ok(res, data, await msg('PRJ_I_0004'));
});

/** 3.7 PUT /gate — 시험 결과 기록 */
router.put('/gate', async (req, res) => {
  const b = req.body || {};
  const prjId = await readPrjId(b.prjId);
  if (![1, 2, 3, 4, 5].includes(b.gateSeq)) throw await badInput('COM_E_0003', '우선순위');
  if (!['WAIT', 'PASSED', 'CRIT'].includes(b.utStsCd)) throw await badInput('COM_E_0003', '시험 상태');
  const data = await service.saveGate({
    auth: req.auth, prjId, gateSeq: b.gateSeq, utStsCd: b.utStsCd, evidenceCn: await text(b.evidenceCn, '증빙', 1000),
  });
  return ok(res, data, await msg('PRJ_I_0005'));
});

/** 3.8 GET /version?promptId= — 저장된 버전 본문 */
router.get('/version', async (req, res) => {
  const { promptId } = req.query;
  if (typeof promptId !== 'string' || !/^PP\d{10}$/.test(promptId)) throw await badInput('COM_E_0003', '프롬프트 버전');
  res.set('Cache-Control', 'no-store');
  return ok(res, await service.getVersion({ auth: req.auth, promptId }));
});
