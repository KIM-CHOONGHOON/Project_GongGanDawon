// RestApi_A_Dawon_HOM_MYP_DSH_020000 — 회원 홈 (안드로이드, 2027-01-01 D-72)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_HOM_MYP_DSH_020000 (회원 홈).md §3
// 입력 확인과 응답 형식
import { ok } from '../../backend/kit.js';
import * as service from '../../service/hom/Service_A_Dawon_HOM_MYP_DSH_020000.js';

/** 3.1 GET / — 회원 홈 */
export const getMemberHome = async (req, res) => {
  return ok(res, await service.getMemberHome({ auth: req.auth }));
};
