// Route_W_Dawon_HOM_STF_DSH_030000 — 직원 전용 홈 (WEB 직원 전용 영역, PGM_AREA_CD = STAFF)
// 거래별 MD: docs/Web/Dawon/W_Dawon_HOM_STF_DSH_030000 (직원 전용 홈).md §3
// 접근: requireAuth + requirePgmAuth(초기 권한 STAFF 만) + Service 에서 USER_TYPE_CD='STAFF' 재확인
import { Router } from 'express';
import { AppError, CODE, ok } from '../../../../../common/response.js';
import { requireAuth, requirePgmAuth } from '../../../../../common/auth.js';
import * as service from '../../../../../services/web/user/dawon/hom/Service_W_Dawon_HOM_STF_DSH_030000.js';

const PGM_ID = 'W_Dawon_HOM_STF_DSH_030000';
export const basePath = '/api/web/dawon/hom/stf/dsh/030000';
export const router = Router();

const YMD_RE = /^\d{4}-\d{2}-\d{2}$/;

/** baseDt 확인 — 없으면 오늘(KST), 형식 오류·없는 날짜·미래면 4000 */
function readBaseDt(value) {
  const today = service.nowKst().slice(0, 10);
  if (value === undefined || value === null || value === '') return today;
  if (typeof value !== 'string' || !YMD_RE.test(value)) {
    throw new AppError(CODE.BAD_REQUEST, '기준일은 YYYY-MM-DD 형식으로 입력해 주세요.');
  }
  const d = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== value) {
    throw new AppError(CODE.BAD_REQUEST, '기준일이 올바르지 않습니다.');
  }
  if (value > today) throw new AppError(CODE.BAD_REQUEST, '기준일은 오늘 이후일 수 없습니다.');
  return value;
}

/** 3.1 GET / — 직원 전용 홈 (60초 폴링 대상, 캐시 금지) */
router.get('/', requireAuth, requirePgmAuth(PGM_ID), async (req, res) => {
  const baseDt = readBaseDt(req.query.baseDt);
  const data = await service.getStaffHome({ auth: req.auth, baseDt });
  res.set('Cache-Control', 'no-store');
  return ok(res, data);
});
