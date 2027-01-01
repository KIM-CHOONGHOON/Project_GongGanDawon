// RestApi_A_Dawon_TSK_STS_DSH_020000 — 대화방 실시간 현황 대시보드 (안드로이드, 2027-01-01 D-72)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_TSK_STS_DSH_020000 (대화방 실시간 현황 대시보드).md §3
// 입력 확인과 응답 형식
import { badInput, ok } from '../../backend/kit.js';
import * as service from '../../service/tsk/Service_A_Dawon_TSK_STS_DSH_020000.js';

/** 3.1 GET /?roomId=&taskTypeCd=&teamId= — 현황 집계 */
export const getDashboard = async (req, res) => {
  const { roomId, taskTypeCd, teamId } = req.query;
  if (!/^R\d{9}$/.test(roomId ?? '')) throw await badInput('COM_E_0003', '대화방');
  if (taskTypeCd && !['SCHEDULE', 'APPOINTMENT', 'WORK'].includes(taskTypeCd)) throw await badInput('COM_E_0003', '유형');
  if (teamId && !/^TM\d{8}$/.test(teamId)) throw await badInput('COM_E_0003', '팀');
  return ok(res, await service.getDashboard({ auth: req.auth, roomId, taskTypeCd: taskTypeCd || null, teamId: teamId || null }));
};
