// RestApi_A_Dawon_HOM_PLT_LST_010000 — 공간다원 홈 (안드로이드, 공개, 2027-01-02 D-72)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_HOM_PLT_LST_010000 (공간다원 홈).md §3
import { badInput, ok, PLATFORM_ID_RE } from '../../backend/kit.js';
import * as service from '../../service/hom/Service_A_Dawon_HOM_PLT_LST_010000.js';

/** 3.1 GET / — 공간다원 홈 (5분 캐시) */
export const getHome = async (req, res) => {
  const { platformId } = req.query;
  if (platformId !== undefined && platformId !== '' && (typeof platformId !== 'string' || !PLATFORM_ID_RE.test(platformId))) throw await badInput('COM_E_0003', '플랫폼');
  const data = await service.getHome({ platformId: platformId || null });
  res.set('Cache-Control', 'public, max-age=300');
  return ok(res, data);
};
