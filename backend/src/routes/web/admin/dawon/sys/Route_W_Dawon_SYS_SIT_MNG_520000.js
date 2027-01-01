// Route_W_Dawon_SYS_SIT_MNG_520000 — 사이트·키 관리 (WEB 관리자 전용, SYS)
// 거래별 MD: docs/Web/Dawon/W_Dawon_SYS_SIT_MNG_520000 (사이트·키 관리).md §3 · 2027-01-01 작성 (D-66)
// 비밀값과 비밀번호는 요청 본문으로만 받고, 오류 문구에 되돌려 주지 않습니다.
import { Router } from 'express';
import { ok } from '../../../../../common/response.js';
import { badInput, msg } from '../../../../../common/message.js';
import { requireAdmin, requireAuth, requirePgmAuth } from '../../../../../common/auth.js';
import { rateLimit } from '../../../../../common/rateLimit.js';
import { readDay, readPaging, readPeriod, readPick, readReason, readText, readUserId } from '../../../../../common/adminInput.js';
import { findSecrets } from '../../../../../common/prj/secretGuard.js';
import * as service from '../../../../../services/web/admin/dawon/sys/Service_W_Dawon_SYS_SIT_MNG_520000.js';

export const basePath = '/api/web/admin/dawon/sys/sit/mng/520000';
export const router = Router();
router.use(requireAuth, requireAdmin, requirePgmAuth('W_Dawon_SYS_SIT_MNG_520000'));
router.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });

const CODE_RE = /^[A-Z][A-Z0-9_]{1,29}$/;
const KEY_TYPES = ['LOGIN_ACCOUNT', 'API_KEY', 'API_SECRET', 'ACCESS_TOKEN', 'CERT', 'SSH_KEY', 'ETC'];
const siteIdOf = (v, required = true) => readPick(v, /^ST\d{8}$/, '사이트', required);
const keyIdOf = (v, required = true) => readPick(v, /^SK\d{10}$/, '키', required);

/** 비밀값이 아닌 칸에 비밀값을 적지 않았는지 */
async function plain(v, name, max, opt) {
  const s = await readText(v, name, max, opt);
  const kinds = findSecrets(s);
  if (kinds.length) throw await badInput('SYS_E_0011', name, kinds.join(', '));
  return s;
}
async function readSite(b) {
  const siteOwnerCd = await readPick(b.siteOwnerCd, ['GONGGAN', 'PLATFORM'], '소유', true);
  const url = await readText(b.siteUrl, '주소', 300, { required: false });
  let siteUrl = null;
  if (url) {
    try { siteUrl = new URL(url); } catch { throw await badInput('HOM_E_0005', '주소'); }
    if (siteUrl.protocol !== 'https:' || siteUrl.username || siteUrl.password) throw await badInput('HOM_E_0005', '주소');
    siteUrl = await plain(siteUrl.href, '주소', 300);
  }
  return {
    siteOwnerCd,
    platformNm: siteOwnerCd === 'PLATFORM' ? await readText(b.platformNm, '플랫폼', 50) : null,
    siteTypeCd: await readPick(b.siteTypeCd, CODE_RE, '유형', true),
    siteNm: await plain(b.siteNm, '사이트 이름', 100),
    siteUrl,
    mgrUserId: await readUserId(b.mgrUserId, false),
    memoCn: await plain(b.memoCn, '메모', 1000, { required: false, multiline: true }),
    useYn: (await readPick(b.useYn, ['Y', 'N'], '사용 여부')) ?? 'Y',
  };
}
async function readKey(b, keyTypeCd) {
  const secret = typeof b.secret === 'string' && b.secret.trim() ? b.secret.replace(/\r\n/g, '\n').replace(/^\s+|\s+$/g, '') : null;
  if (secret && Buffer.byteLength(secret, 'utf8') > 8192) throw await badInput('COM_E_0002', '비밀값', 8192);
  const loginId = await readText(b.loginId, '로그인 ID', 100, { required: keyTypeCd === 'LOGIN_ACCOUNT' });
  if (loginId && Buffer.byteLength(loginId, 'utf8') > 250) throw await badInput('COM_E_0002', '로그인 ID', 80);
  const alertDays = Number(b.alertDays ?? 30);
  if (!Number.isInteger(alertDays) || alertDays < 1 || alertDays > 90) throw await badInput('COM_E_0003', '만료 알림 시작 일수(1~90)');
  const issueDt = await readDay(b.issueDt, '발급일');
  const expireDt = await readDay(b.expireDt, '만료일');
  if (issueDt && expireDt && expireDt < issueDt) throw await badInput('COM_E_0003', '만료일(발급일보다 앞)');
  return {
    keyNm: await plain(b.keyNm, '키 이름', 100), loginId, secret,
    envVarNm: await readPick(b.envVarNm, /^[A-Z][A-Z0-9_]{1,99}$/, '환경 변수 이름'),
    usePlaceCn: await plain(b.usePlaceCn, '사용처', 300, { required: false }), issueDt, expireDt, alertDays,
  };
}

/** 3.1 GET / — 사이트 목록 */
router.get('/', async (req, res) => {
  const q = req.query;
  return ok(res, await service.getList({
    auth: req.auth, siteOwnerCd: await readPick(q.siteOwnerCd, ['GONGGAN', 'PLATFORM'], '소유'), siteTypeCd: await readPick(q.siteTypeCd, CODE_RE, '유형'),
    platformNm: await readText(q.platformNm, '플랫폼', 50, { required: false }), keyword: await readText(q.keyword, '검색어', 50, { required: false }), ...(await readPaging(q)),
  }));
});

/** 3.2 GET /detail — 사이트 상세·키 목록 */
router.get('/detail', async (req, res) => ok(res, await service.getDetail({ auth: req.auth, siteId: await siteIdOf(req.query.siteId) })));

/** 3.10 GET /logs — 이력 */
router.get('/logs', async (req, res) => {
  const q = req.query;
  return ok(res, await service.getLogs({
    auth: req.auth, siteId: await siteIdOf(q.siteId, false), siteKeyId: await keyIdOf(q.siteKeyId, false),
    logTypeCd: await readPick(q.logTypeCd, ['CREATE', 'UPDATE', 'VIEW', 'COPY', 'ROTATE', 'DELETE'], '이력 유형'), ...(await readPeriod(q, 30, 366)), ...(await readPaging(q)),
  }));
});

/** 3.3 POST / · 3.4 PUT / — 사이트 등록·수정 */
router.post('/', async (req, res) => ok(res, await service.createSite({ auth: req.auth, ip: req.ip, v: await readSite(req.body || {}) }), await msg('SYS_I_0004')));
router.put('/', async (req, res) => {
  const b = req.body || {};
  return ok(res, await service.updateSite({ auth: req.auth, ip: req.ip, siteId: await siteIdOf(b.siteId), modDt: String(b.modDt ?? ''), v: await readSite(b) }), await msg('SYS_I_0004'));
});

/** 3.5 PUT /delete — 사이트 삭제 */
router.put('/delete', async (req, res) => {
  const b = req.body || {};
  return ok(res, await service.removeSite({ auth: req.auth, ip: req.ip, siteId: await siteIdOf(b.siteId), modDt: String(b.modDt ?? ''), reasonCn: await readReason(b.reasonCn) }), await msg('SYS_I_0005'));
});

/** 3.6 POST /keys — 키 등록 */
router.post('/keys', async (req, res) => {
  const b = req.body || {};
  const keyTypeCd = await readPick(b.keyTypeCd, KEY_TYPES, '키 유형', true);
  const v = await readKey(b, keyTypeCd);
  if (!v.secret && !v.envVarNm) throw await badInput('COM_E_0001', '비밀값 또는 환경 변수 이름');
  return ok(res, await service.createKey({ auth: req.auth, ip: req.ip, siteId: await siteIdOf(b.siteId), keyTypeCd, v }), await msg('SYS_I_0006'));
});

/** 3.7 PUT /keys — 키 수정·교체 (새 비밀값이 있으면 사유 필수) */
router.put('/keys', async (req, res) => {
  const b = req.body || {};
  const v = await readKey(b, null);
  return ok(res, await service.updateKey({ auth: req.auth, ip: req.ip, siteKeyId: await keyIdOf(b.siteKeyId), modDt: String(b.modDt ?? ''), v, reasonCn: v.secret ? await readReason(b.reasonCn) : null }), await msg('SYS_I_0006'));
});

/** 3.8 PUT /keys/delete — 키 폐기 */
router.put('/keys/delete', async (req, res) => {
  const b = req.body || {};
  return ok(res, await service.removeKey({ auth: req.auth, ip: req.ip, siteKeyId: await keyIdOf(b.siteKeyId), modDt: String(b.modDt ?? ''), reasonCn: await readReason(b.reasonCn) }), await msg('SYS_I_0007'));
});

/** 3.9 POST /keys/reveal — 비밀값 원문 보기·복사 (관리자 1명당 한 시간 10번) */
router.post('/keys/reveal', rateLimit({ name: 'siteKeyReveal', limit: 10, windowMs: 3600 * 1000, by: 'user', message: '한 시간에 10번까지만 볼 수 있습니다. 잠시 뒤 다시 시도해 주세요.' }), async (req, res) => {
  const b = req.body || {};
  if (typeof b.pwd !== 'string' || !b.pwd || b.pwd.length > 64) throw await badInput('COM_E_0001', '비밀번호');
  return ok(res, await service.reveal({ auth: req.auth, ip: req.ip, siteKeyId: await keyIdOf(b.siteKeyId), pwd: b.pwd, logTypeCd: await readPick(b.logTypeCd, ['VIEW', 'COPY'], '보기 방법', true), reasonCn: await readReason(b.reasonCn) }));
});
