// Route_W_Dawon_MBR_PRF_DEL_040100 — 회원 탈퇴 (WEB 일반 사용자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_MBR_PRF_DEL_040100 (회원 탈퇴).md §3 · 2027-01-01 작성 (D-70)
// 본인만 탈퇴합니다(회원번호는 토큰에서). 비밀번호는 본문으로만 받습니다.
import { Router } from 'express';
import { ok } from '../../../../../common/response.js';
import { badInput, msg } from '../../../../../common/message.js';
import { clearRefreshCookie, requireAuth, requirePgmAuth } from '../../../../../common/auth.js';
import * as service from '../../../../../services/web/user/dawon/mbr/Service_W_Dawon_MBR_PRF_DEL_040100.js';

export const basePath = '/api/web/dawon/mbr/prf/del/040100';
export const router = Router();
router.use(requireAuth, requirePgmAuth('W_Dawon_MBR_PRF_DEL_040100'));
router.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });

/** 3.1 GET / — 탈퇴 전 확인 (막히는 조건, 정리될 대화방·친구 수, 탈퇴 이유 목록) */
router.get('/', async (req, res) => ok(res, await service.getInfo({ auth: req.auth })));

/** 3.2 POST / — 탈퇴 (되돌릴 수 없음) */
router.post('/', async (req, res) => {
  const { password, confirmYn, reasonCd } = req.body || {};
  if (confirmYn !== 'Y') throw await badInput('MBR_E_0033');
  if (typeof password !== 'string' || !password || password.length > 64) throw await badInput('COM_E_0001', '현재 비밀번호');
  if (reasonCd !== undefined && reasonCd !== null && reasonCd !== '' && typeof reasonCd !== 'string') throw await badInput('COM_E_0003', '탈퇴 이유');
  const data = await service.withdraw({ auth: req.auth, password, reasonCd: reasonCd || null });
  clearRefreshCookie(res);
  return ok(res, data, await msg('MBR_I_0031'));
});
