// RestApi_A_Dawon_HOM_STF_DSH_030000 — 직원 전용 홈 (안드로이드, 2027-01-01 D-72)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_HOM_STF_DSH_030000 (직원 전용 홈).md §3
// 접근: requireAuth + requirePgmAuth(초기 권한 STAFF 만) + Service 에서 USER_TYPE_CD='STAFF' 재확인
import { badInput, isDate, ok } from '../../backend/kit.js';
import * as service from '../../service/hom/Service_A_Dawon_HOM_STF_DSH_030000.js';

/** 기준일 — 없으면 오늘(KST). 없는 날짜나 앞날이면 4000 */
async function readBaseDt(value) {
  const today = service.nowKst().slice(0, 10);
  if (value === undefined || value === '') return today;
  if (!isDate(value) || value > today) throw await badInput('COM_E_0003', '기준일');
  return value;
}

/** 3.1 GET / — 직원 전용 홈 (60초 폴링 대상, 캐시 금지) */
export const getStaffHome = async (req, res) => {
  const baseDt = await readBaseDt(req.query.baseDt);
  const data = await service.getStaffHome({ auth: req.auth, baseDt });
  return ok(res, data);
};
