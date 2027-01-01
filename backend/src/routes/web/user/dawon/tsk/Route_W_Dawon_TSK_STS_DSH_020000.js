// Route_W_Dawon_TSK_STS_DSH_020000 — 대화방 실시간 현황 대시보드 (WEB 일반 사용자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_TSK_STS_DSH_020000 (대화방 실시간 현황 대시보드).md §3 · 2027-01-01 작성 (D-63)
import { Router } from 'express';
import { ok } from '../../../../../common/response.js';
import { badInput } from '../../../../../common/message.js';
import { requireAuth, requirePgmAuth } from '../../../../../common/auth.js';
import * as service from '../../../../../services/web/user/dawon/tsk/Service_W_Dawon_TSK_STS_DSH_020000.js';

export const basePath = '/api/web/dawon/tsk/sts/dsh/020000';
export const router = Router();
router.use(requireAuth, requirePgmAuth('W_Dawon_TSK_STS_DSH_020000'));

/** 3.1 GET /?roomId=&taskTypeCd=&teamId= — 현황 집계 */
router.get('/', async (req, res) => {
  const { roomId, taskTypeCd, teamId } = req.query;
  if (!/^R\d{9}$/.test(roomId ?? '')) throw await badInput('COM_E_0003', '대화방');
  if (taskTypeCd && !['SCHEDULE', 'APPOINTMENT', 'WORK'].includes(taskTypeCd)) throw await badInput('COM_E_0003', '유형');
  if (teamId && !/^TM\d{8}$/.test(teamId)) throw await badInput('COM_E_0003', '팀');
  res.set('Cache-Control', 'no-store');
  return ok(res, await service.getDashboard({ auth: req.auth, roomId, taskTypeCd: taskTypeCd || null, teamId: teamId || null }));
});
