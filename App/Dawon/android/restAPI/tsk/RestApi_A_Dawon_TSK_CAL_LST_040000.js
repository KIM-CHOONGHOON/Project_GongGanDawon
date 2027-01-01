// RestApi_A_Dawon_TSK_CAL_LST_040000 — 팀 일정 달력 (안드로이드, 2027-01-01 D-72)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_TSK_CAL_LST_040000 (팀 일정 달력).md §3
// 입력 확인과 응답 형식
import { badInput, isDate, ok } from '../../backend/kit.js';
import * as service from '../../service/tsk/Service_A_Dawon_TSK_CAL_LST_040000.js';

const STATUSES = ['PENDING', 'DONE', 'DELAYED', 'INCOMPLETE'];
const todayKst = () => new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10);

/** 3.1 GET /?roomId=&viewCd=&baseDt=&teamId=&myYn=&taskStsCd= — 달력 조회 (roomId 가 없으면 내 모든 일정) */
export const getCalendar = async (req, res) => {
  const q = req.query;
  const roomId = q.roomId || null;
  if (roomId && !/^R\d{9}$/.test(roomId)) throw await badInput('COM_E_0003', '대화방');
  const teamId = (roomId && q.teamId) || null;
  if (teamId && !/^TM\d{8}$/.test(teamId)) throw await badInput('COM_E_0003', '팀');
  const viewCd = q.viewCd || 'MONTH';
  if (!['MONTH', 'WEEK', 'DAY'].includes(viewCd)) throw await badInput('COM_E_0003', '보기');
  const baseDt = q.baseDt || todayKst();
  if (!isDate(baseDt)) throw await badInput('COM_E_0003', '날짜');
  const list = String(q.taskStsCd ?? '').split(',').filter(Boolean);
  if (list.some((s) => !STATUSES.includes(s))) throw await badInput('COM_E_0003', '상태');
  return ok(res, await service.getCalendar({ auth: req.auth, roomId, viewCd, baseDt, teamId, myYn: q.myYn === 'Y' ? 'Y' : 'N', taskStsCds: list.length ? list.join(',') : null }));
};
