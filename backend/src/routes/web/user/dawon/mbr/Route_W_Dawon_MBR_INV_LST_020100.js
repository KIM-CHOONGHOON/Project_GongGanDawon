// Route_W_Dawon_MBR_INV_LST_020100 — 받은 초대·소속 수락 (WEB 일반 사용자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_MBR_INV_LST_020100 (받은 초대·소속 수락).md §3
// 접근: requireAuth(JWT + 세션·회원 ACTIVE) + requirePgmAuth. 본인에게 온 요청만 다룹니다.
import { Router } from 'express';
import { AppError, CODE, ok } from '../../../../../common/response.js';
import { requireAuth, requirePgmAuth } from '../../../../../common/auth.js';
import * as service from '../../../../../services/web/user/dawon/mbr/Service_W_Dawon_MBR_INV_LST_020100.js';

const PGM_ID = 'W_Dawon_MBR_INV_LST_020100';
export const basePath = '/api/web/dawon/mbr/inv/lst/020100';
export const router = Router();
router.use(requireAuth, requirePgmAuth(PGM_ID));

const bad = (msg) => new AppError(CODE.BAD_REQUEST, msg);
const REF_ID_RE = { GROUP: /^G\d{9}$/, COMPANY: /^B\d{9}$/, PARTNER: /^P\d{9}$/ };

/** 3.1 GET /?tabCd= — 받은 요청 목록 */
router.get('/', async (req, res) => {
  const tabCd = req.query.tabCd ?? 'PENDING';
  if (!['PENDING', 'DONE'].includes(tabCd)) throw bad('tabCd 는 PENDING·DONE 중 하나입니다.');
  const data = await service.getList({ auth: req.auth, tabCd });
  res.set('Cache-Control', 'no-store');
  return ok(res, data);
});

/** 3.2 GET /count — 수락 대기 건수 */
router.get('/count', async (req, res) => {
  const data = await service.getCount({ auth: req.auth });
  res.set('Cache-Control', 'no-store');
  return ok(res, data);
});

/** 3.3 PUT / — 수락·거절 */
router.put('/', async (req, res) => {
  const { refTypeCd, refId, actionCd } = req.body || {};
  if (!REF_ID_RE[refTypeCd]) throw bad('요청 유형이 올바르지 않습니다.');
  if (typeof refId !== 'string' || !REF_ID_RE[refTypeCd].test(refId)) throw bad('요청 대상이 올바르지 않습니다.');
  if (!['ACCEPT', 'REJECT'].includes(actionCd)) throw bad('수락 또는 거절을 선택해 주세요.');
  const data = await service.decide({ auth: req.auth, refTypeCd, refId, actionCd });
  return ok(res, data, actionCd === 'ACCEPT' ? '수락했습니다.' : '거절했습니다.');
});
