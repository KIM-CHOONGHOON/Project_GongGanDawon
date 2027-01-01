// Route_W_Dawon_HOM_TRM_LST_040000 — 약관 조회 (WEB 일반 사용자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_HOM_TRM_LST_040000 (약관 조회).md §3
// 공개 API: 로그인하지 않아도 볼 수 있어 requireAuth·requirePgmAuth 를 적용하지 않습니다.
import { Router } from 'express';
import { ok } from '../../../../../common/response.js';
import { badInput } from '../../../../../common/message.js';
import { rateLimit } from '../../../../../common/rateLimit.js';
import * as service from '../../../../../services/web/user/dawon/hom/Service_W_Dawon_HOM_TRM_LST_040000.js';

export const basePath = '/api/web/dawon/hom/trm/lst/040000';
export const router = Router();
router.use(rateLimit({ name: 'HOM_TERMS', limit: 120, windowMs: 60 * 1000 }));
router.use((req, res, next) => { res.set('Cache-Control', 'no-cache'); next(); });

async function pick(q) {
  if (!['TERMS', 'PRIVACY_POLICY', 'PRIVACY', 'MARKETING'].includes(q.termsTypeCd)) throw await badInput('COM_E_0003', '약관 종류');
  if (typeof q.termsVer !== 'string' || !/^[0-9A-Za-z.-]{1,20}$/.test(q.termsVer)) throw await badInput('COM_E_0003', '버전');
  return { termsTypeCd: q.termsTypeCd, termsVer: q.termsVer };
}

/** 3.1 GET / — 약관 종류와 버전 */
router.get('/', async (req, res) => ok(res, await service.getList()));

/** 3.2 GET /view — 본문 */
router.get('/view', async (req, res) => ok(res, await service.getView(await pick(req.query))));

/** 3.3 GET /file — 워드 원본 내려받기 */
router.get('/file', async (req, res) => {
  const file = await service.getFile(await pick(req.query));
  res.attachment(file.fileNm);
  res.type(file.contentType);
  return res.send(file.buffer);
});
