// Route_W_Dawon_MBR_GRP_LST_010000 — 회원 그룹 목록 (WEB 일반 사용자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_MBR_GRP_LST_010000 (회원 그룹 목록).md §3 · 2027-01-01 작성 (D-64)
// 접근: requireAuth + requirePgmAuth. 그룹 소속과 역할은 Service 가 확인합니다.
import { Router } from 'express';
import { ok } from '../../../../../common/response.js';
import { badInput } from '../../../../../common/message.js';
import { requireAuth, requirePgmAuth } from '../../../../../common/auth.js';
import * as service from '../../../../../services/web/user/dawon/mbr/Service_W_Dawon_MBR_GRP_LST_010000.js';

export const basePath = '/api/web/dawon/mbr/grp/lst/010000';
export const router = Router();
router.use(requireAuth, requirePgmAuth('W_Dawon_MBR_GRP_LST_010000'));
router.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });

async function idOf(v, re, label) {
  if (typeof v !== 'string' || !re.test(v)) throw await badInput('COM_E_0003', label);
  return v;
}
const grpIdOf = (v) => idOf(v, /^G\d{9}$/, '그룹');
const userIdOf = (v) => idOf(v, /^\d{15}$/, '회원');

/** 3.1 GET / — 내 그룹 */
router.get('/', async (req, res) => ok(res, await service.getGroups({ auth: req.auth })));

/** 3.2 GET /members?grpId= — 그룹 회원 */
router.get('/members', async (req, res) => ok(res, await service.getMembers({ auth: req.auth, grpId: await grpIdOf(req.query.grpId) })));

/** 3.3 PUT /leave — 그룹 나가기 */
router.put('/leave', async (req, res) => ok(res, await service.leave({ auth: req.auth, grpId: await grpIdOf(req.body?.grpId) })));

/** 3.4 PUT /member/remove — 회원 제외·가입 요청 취소 */
router.put('/member/remove', async (req, res) => ok(res, await service.removeMember({
  auth: req.auth, grpId: await grpIdOf(req.body?.grpId), userId: await userIdOf(req.body?.userId),
})));

/** 3.5 PUT /role — 역할 변경 (그룹장 넘기기 포함) */
router.put('/role', async (req, res) => {
  const { grpRoleCd } = req.body ?? {};
  if (!['OWNER', 'ADMIN', 'MEMBER'].includes(grpRoleCd)) throw await badInput('COM_E_0003', '역할');
  return ok(res, await service.changeRole({ auth: req.auth, grpId: await grpIdOf(req.body.grpId), userId: await userIdOf(req.body.userId), grpRoleCd }));
});

/** 3.6 PUT /delete — 그룹 삭제 */
router.put('/delete', async (req, res) => ok(res, await service.removeGroup({ auth: req.auth, grpId: await grpIdOf(req.body?.grpId) })));
