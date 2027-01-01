// Route_W_Dawon_TSK_SHR_REG_010000 — 일정·약속·업무 공유 등록·수정·취소 (WEB 일반 사용자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_TSK_SHR_REG_010000 (일정·약속·업무 공유 등록).md §3 · 2027-01-01 작성 (D-63)
// 접근: requireAuth + requirePgmAuth. 대화방 참여 여부와 등록자 확인은 Service 가 합니다.
import { Router } from 'express';
import { ok } from '../../../../../common/response.js';
import { badInput } from '../../../../../common/message.js';
import { requireAuth, requirePgmAuth } from '../../../../../common/auth.js';
import { isDate, toDt } from '../../../../../common/tsk/taskRule.js';
import * as service from '../../../../../services/web/user/dawon/tsk/Service_W_Dawon_TSK_SHR_REG_010000.js';

export const basePath = '/api/web/dawon/tsk/shr/reg/010000';
export const router = Router();
router.use(requireAuth, requirePgmAuth('W_Dawon_TSK_SHR_REG_010000'));

const TYPES = ['SCHEDULE', 'APPOINTMENT', 'WORK'];
const ROLES = ['ATTENDEE', 'ASSIGNEE'];

async function idOf(v, re, label) {
  if (typeof v !== 'string' || !re.test(v)) throw await badInput('COM_E_0003', label);
  return v;
}
const roomIdOf = (v) => idOf(v, /^R\d{9}$/, '대화방');
const taskIdOf = (v) => idOf(v, /^T\d{9}$/, '일정');

async function textOf(v, label, max, { required = false, multiline = false } = {}) {
  const s = typeof v === 'string' ? v.replace(/\r\n/g, '\n').trim() : '';
  if (!s) {
    if (required) throw await badInput('COM_E_0001', label);
    return null;
  }
  if ([...s].length > max) throw await badInput('COM_E_0002', label, max);
  if ((multiline ? /[^\P{Cc}\n\t]/u : /\p{Cc}/u).test(s)) throw await badInput('COM_E_0003', label);
  return s;
}

/** 등록·수정 입력 — 종일이면 날짜만 받아 00:00:00 ~ 23:59:59 로 저장 */
async function inputOf(b) {
  if (!TYPES.includes(b.taskTypeCd)) throw await badInput('COM_E_0003', '유형');
  const allDayYn = b.allDayYn === 'Y' ? 'Y' : 'N';
  const read = async (v, label, required, time) => {
    if (!v && !required) return null;
    if (!v) throw await badInput('COM_E_0001', label);
    const dt = allDayYn === 'Y' ? (isDate(v) ? `${v} ${time}` : null) : toDt(v);
    if (!dt) throw await badInput('COM_E_0003', label);
    return dt;
  };
  const startDt = await read(b.startDt, '시작 일시', false, '00:00:00');
  const dueDt = await read(b.dueDt, '마감 일시', true, '23:59:59');
  if (startDt && startDt > dueDt) throw await badInput('TSK_E_0005');

  const members = [];
  for (const m of Array.isArray(b.members) ? b.members : []) {
    if (!/^\d{15}$/.test(m?.userId ?? '') || !ROLES.includes(m.taskMbrRoleCd)) throw await badInput('COM_E_0003', '참석자');
    if (!members.some((x) => x.userId === m.userId)) members.push({ userId: m.userId, taskMbrRoleCd: m.taskMbrRoleCd });
  }
  if (!members.length) throw await badInput('TSK_E_0006');
  if (members.length > 100) throw await badInput('COM_E_0003', '참석자');
  return {
    taskTypeCd: b.taskTypeCd,
    taskTitle: await textOf(b.taskTitle, '제목', 200, { required: true }),
    taskCn: await textOf(b.taskCn, '내용', 4000, { multiline: true }),
    placeNm: await textOf(b.placeNm, '장소', 200),
    startDt,
    dueDt,
    allDayYn,
    teamId: b.teamId ? await idOf(b.teamId, /^TM\d{8}$/, '팀') : null,
    members,
  };
}

/** 3.1 GET /?roomId= 또는 ?taskId= — 등록 화면 정보 */
router.get('/', async (req, res) => {
  res.set('Cache-Control', 'no-store');
  const taskId = req.query.taskId ? await taskIdOf(req.query.taskId) : null;
  const roomId = taskId ? null : await roomIdOf(req.query.roomId);
  return ok(res, await service.getForm({ auth: req.auth, roomId, taskId }));
});

/** 3.2 POST / — 등록 */
router.post('/', async (req, res) => {
  const b = req.body ?? {};
  return ok(res, await service.createTask({ auth: req.auth, roomId: await roomIdOf(b.roomId), input: await inputOf(b) }));
});

/** 3.3 PUT / — 수정 */
router.put('/', async (req, res) => {
  const b = req.body ?? {};
  return ok(res, await service.updateTask({ auth: req.auth, taskId: await taskIdOf(b.taskId), input: await inputOf(b) }));
});

/** 3.4 PUT /cancel — 취소 */
router.put('/cancel', async (req, res) => ok(res, await service.cancelTask({ auth: req.auth, taskId: await taskIdOf(req.body?.taskId) })));
