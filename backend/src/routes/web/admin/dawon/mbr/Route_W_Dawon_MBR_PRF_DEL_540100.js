// Route_W_Dawon_MBR_PRF_DEL_540100 — 탈퇴 현황·대신 처리 (WEB 관리자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_MBR_PRF_DEL_540100 (탈퇴 현황·대신 처리).md §3 · 2027-01-01 작성 (D-70)
import { Router } from 'express';
import { ok } from '../../../../../common/response.js';
import { badInput, msg } from '../../../../../common/message.js';
import { requireAdmin, requireAuth, requirePgmAuth } from '../../../../../common/auth.js';
import { readPaging, readPeriod, readReason, readUserId, readUserSearch } from '../../../../../common/adminInput.js';
import * as service from '../../../../../services/web/admin/dawon/mbr/Service_W_Dawon_MBR_PRF_DEL_540100.js';

export const basePath = '/api/web/admin/dawon/mbr/prf/del/540100';
export const router = Router();
router.use(requireAuth, requireAdmin, requirePgmAuth('W_Dawon_MBR_PRF_DEL_540100'));
router.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });

/** 3.1 GET /stats — 일자별 가입·탈퇴, 탈퇴 이유 */
router.get('/stats', async (req, res) => ok(res, await service.getStats({ auth: req.auth, ...(await readPeriod(req.query)) })));

/** 3.2 GET / — 탈퇴 기록 */
router.get('/', async (req, res) => ok(res, await service.getList({ auth: req.auth, ...(await readPeriod(req.query)), ...(await readPaging(req.query)) })));

/** 3.3 POST /users/search — 회원 찾기 (이메일·휴대전화는 본문으로만) */
router.post('/users/search', async (req, res) => ok(res, await service.searchUsers({ auth: req.auth, ...(await readUserSearch(req.body || {})) })));

/** 3.4 GET /check?userId= — 탈퇴 전 확인 */
router.get('/check', async (req, res) => ok(res, await service.check({ auth: req.auth, userId: await readUserId(req.query.userId) })));

/** 3.5 PUT / — 대신 처리 (되돌릴 수 없음) */
router.put('/', async (req, res) => {
  const b = req.body || {};
  const userId = await readUserId(b.userId);
  const reasonCn = await readReason(b.reasonCn);
  if (b.confirmYn !== 'Y') throw await badInput('MBR_E_0033');
  if (typeof b.password !== 'string' || !b.password || b.password.length > 64) throw await badInput('COM_E_0001', '내 로그인 비밀번호');
  return ok(res, await service.withdraw({ auth: req.auth, userId, password: b.password, reasonCn }), await msg('MBR_I_0032'));
});
