// Route_W_Dawon_MBR_FRD_REG_530100 — 친구 요청 제한 관리 (WEB 관리자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_MBR_FRD_REG_530100 (친구 요청 제한 관리).md §3 · 2027-01-01 작성 (D-68)
import { Router } from 'express';
import { ok } from '../../../../../common/response.js';
import { msg } from '../../../../../common/message.js';
import { requireAdmin, requireAuth, requirePgmAuth } from '../../../../../common/auth.js';
import { readPick, readReason, readUserId, readUserSearch } from '../../../../../common/adminInput.js';
import * as service from '../../../../../services/web/admin/dawon/mbr/Service_W_Dawon_MBR_FRD_REG_530100.js';

export const basePath = '/api/web/admin/dawon/mbr/frd/reg/530100';
export const router = Router();
router.use(requireAuth, requireAdmin, requirePgmAuth('W_Dawon_MBR_FRD_REG_530100'));
router.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });

/** 3.1 POST /users/search — 회원 검색 (이메일·휴대전화는 본문으로만) */
router.post('/users/search', async (req, res) => {
  const b = req.body || {};
  return ok(res, await service.searchUsers({ auth: req.auth, ...(await readUserSearch(b)), limitYn: (await readPick(b.limitYn, ['Y', 'N'], '제한 여부')) ?? 'N' }));
});

/** 3.2 PUT /limit — 제한 설정·해제 */
router.put('/limit', async (req, res) => {
  const b = req.body || {};
  const days = b.limitDays === undefined || b.limitDays === null || b.limitDays === '' ? null : Number(await readPick(String(b.limitDays), ['1', '7', '30', '90'], '제한 기간', true));
  const data = await service.setLimit({ auth: req.auth, userId: await readUserId(b.userId), limitDays: days, reasonCn: await readReason(b.reasonCn) });
  return ok(res, data, await msg(days ? 'MBR_I_0028' : 'MBR_I_0029'));
});
