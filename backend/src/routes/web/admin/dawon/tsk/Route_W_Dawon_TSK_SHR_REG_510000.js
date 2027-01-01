// Route_W_Dawon_TSK_SHR_REG_510000 — 관리자 업무 배정 등록 (WEB 관리자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_TSK_SHR_REG_510000 (관리자 업무 배정 등록).md §3 · 2027-01-01 작성 (D-67)
import { Router } from 'express';
import { ok } from '../../../../../common/response.js';
import { badInput, msg } from '../../../../../common/message.js';
import { requireAdmin, requireAuth, requirePgmAuth } from '../../../../../common/auth.js';
import { readPaging, readPick, readText } from '../../../../../common/adminInput.js';
import { isDate, toDt } from '../../../../../common/tsk/taskRule.js';
import * as service from '../../../../../services/web/admin/dawon/tsk/Service_W_Dawon_TSK_SHR_REG_510000.js';

export const basePath = '/api/web/admin/dawon/tsk/shr/reg/510000';
export const router = Router();
router.use(requireAuth, requireAdmin, requirePgmAuth('W_Dawon_TSK_SHR_REG_510000'));
router.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });

const readRoomId = (v) => readPick(v, /^R\d{9}$/, '대화방', true);

/** 3.1 GET /rooms — 대화방 검색 (2자 이상) */
router.get('/rooms', async (req, res) => {
  const keyword = await readText(req.query.keyword, '검색어', 50);
  if ([...keyword].length < 2) throw await badInput('COM_E_0003', '검색어(2자 이상)');
  return ok(res, await service.getRooms({ auth: req.auth, keyword, ...(await readPaging(req.query)) }));
});

/** 3.2 GET /members — 담당자 후보와 팀 */
router.get('/members', async (req, res) => ok(res, await service.getMembers({ auth: req.auth, roomId: await readRoomId(req.query.roomId) })));

/** 3.3 POST / — 배정. 종일이면 날짜만 받아 00:00:00 ~ 23:59:59 로 저장 */
router.post('/', async (req, res) => {
  const b = req.body || {};
  const allDayYn = b.allDayYn === 'Y' ? 'Y' : 'N';
  const read = async (v, name, time, required) => {
    if (!v && !required) return null;
    if (!v) throw await badInput('COM_E_0001', name);
    const dt = allDayYn === 'Y' ? (isDate(v) ? `${v} ${time}` : null) : toDt(v);
    if (!dt) throw await badInput('COM_E_0003', name);
    return dt;
  };
  const startDt = await read(b.startDt, '시작 일시', '00:00:00', false);
  const dueDt = await read(b.dueDt, '마감 일시', '23:59:59', true);
  if (startDt && startDt > dueDt) throw await badInput('TSK_E_0005');
  const ids = b.assigneeUserIds;
  if (!Array.isArray(ids) || !ids.length || ids.length > 50 || new Set(ids).size !== ids.length || ids.some((v) => !/^\d{15}$/.test(String(v)))) throw await badInput('TSK_E_0020');
  const input = {
    taskTypeCd: await readPick(b.taskTypeCd, ['SCHEDULE', 'APPOINTMENT', 'WORK'], '유형', true), taskTitle: await readText(b.taskTitle, '제목', 200),
    taskCn: await readText(b.taskCn, '내용', 4000, { required: false, multiline: true }), placeNm: await readText(b.placeNm, '장소', 200, { required: false }),
    startDt, dueDt, allDayYn, teamId: await readPick(b.teamId, /^TM\d{8}$/, '팀'),
  };
  const data = await service.assign({ auth: req.auth, roomId: await readRoomId(b.roomId), input, userIds: ids });
  return ok(res, data, await msg('TSK_I_0019', data.tasks.length));
});
