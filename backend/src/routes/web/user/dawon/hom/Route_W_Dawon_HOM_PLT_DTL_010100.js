// Route_W_Dawon_HOM_PLT_DTL_010100 — 플랫폼 상세 (WEB 일반 사용자, 공개)
// 거래별 MD: docs/Web/Dawon/W_Dawon_HOM_PLT_DTL_010100 (플랫폼 상세).md §3 · 2027-01-01 작성 (D-65)
// 공개 화면: requireAuth·requirePgmAuth 를 적용하지 않습니다.
import { Router } from 'express';
import { ok } from '../../../../../common/response.js';
import { badInput } from '../../../../../common/message.js';
import { PLATFORM_ID_RE } from '../../../../../common/hom/platformImage.js';
import * as service from '../../../../../services/web/user/dawon/hom/Service_W_Dawon_HOM_PLT_DTL_010100.js';

export const basePath = '/api/web/dawon/hom/plt/dtl/010100';
export const router = Router();

/** 3.1 GET / — 플랫폼 상세 (5분 캐시) */
router.get('/', async (req, res) => {
  const { platformId } = req.query;
  if (typeof platformId !== 'string' || !PLATFORM_ID_RE.test(platformId)) throw await badInput('COM_E_0003', '플랫폼');
  const data = await service.getPlatform({ platformId });
  res.set('Cache-Control', 'public, max-age=300');
  return ok(res, data);
});
