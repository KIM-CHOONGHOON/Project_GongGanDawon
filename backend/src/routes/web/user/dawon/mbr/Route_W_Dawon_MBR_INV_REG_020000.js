// Route_W_Dawon_MBR_INV_REG_020000 — 회원 초대 (WEB 일반 사용자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_MBR_INV_REG_020000 (회원 초대).md §3 · 2027-01-01 작성 (D-64)
// 접근: requireAuth + requirePgmAuth. 그룹 초대는 그 그룹의 그룹장·관리자만(Service 확인).
import { Router } from 'express';
import { ok } from '../../../../../common/response.js';
import { badInput } from '../../../../../common/message.js';
import { requireAuth, requirePgmAuth } from '../../../../../common/auth.js';
import * as service from '../../../../../services/web/user/dawon/mbr/Service_W_Dawon_MBR_INV_REG_020000.js';

export const basePath = '/api/web/dawon/mbr/inv/reg/020000';
export const router = Router();
router.use(requireAuth, requirePgmAuth('W_Dawon_MBR_INV_REG_020000'));
router.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });

/** 3.1 POST / — 초대 코드 만들기 */
router.post('/', async (req, res) => {
  const { inviteTypeCd, refId } = req.body ?? {};
  if (!['FRIEND', 'GROUP'].includes(inviteTypeCd)) throw await badInput('COM_E_0003', '초대 유형');
  if (inviteTypeCd === 'GROUP' && !/^G\d{9}$/.test(refId ?? '')) throw await badInput('COM_E_0001', '그룹');
  return ok(res, await service.create({ auth: req.auth, inviteTypeCd, refId }));
});

/** 3.2 GET / — 내 초대 목록 */
router.get('/', async (req, res) => ok(res, await service.getList({ auth: req.auth })));

/** 3.3 PUT /cancel — 초대 취소 */
router.put('/cancel', async (req, res) => {
  const { inviteId } = req.body ?? {};
  if (!/^IV\d{10}$/.test(inviteId ?? '')) throw await badInput('COM_E_0003', '초대');
  return ok(res, await service.cancel({ auth: req.auth, inviteId }));
});
