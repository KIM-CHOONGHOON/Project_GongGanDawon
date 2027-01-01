// Route_W_Dawon_TSK_STS_REG_510200 — 업무 상태 이력·증빙 관리 (WEB 관리자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_TSK_STS_REG_510200 (업무 상태 이력·증빙 관리).md §3 · 2027-01-01 작성 (D-67)
import { Router } from 'express';
import { ok } from '../../../../../common/response.js';
import { badInput, msg } from '../../../../../common/message.js';
import { requireAdmin, requireAuth, requirePgmAuth } from '../../../../../common/auth.js';
import { readDay, readPaging, readPick, readReason, readText } from '../../../../../common/adminInput.js';
import * as service from '../../../../../services/web/admin/dawon/tsk/Service_W_Dawon_TSK_STS_REG_510200.js';

export const basePath = '/api/web/admin/dawon/tsk/sts/reg/510200';
export const router = Router();
router.use(requireAuth, requireAdmin, requirePgmAuth('W_Dawon_TSK_STS_REG_510200'));
router.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });

const readTaskId = (v) => readPick(v, /^T\d{9}$/, '업무', true);

/** 3.1 GET / — 업무 목록 */
router.get('/', async (req, res) => {
  const q = req.query;
  const dueFromDt = await readDay(q.dueFromDt, '마감 시작일');
  const dueToDt = await readDay(q.dueToDt, '마감 종료일');
  if (dueFromDt && dueToDt && dueFromDt > dueToDt) throw await badInput('COM_E_0003', '기간');
  return ok(res, await service.getList({
    auth: req.auth, taskStsCd: await readPick(q.taskStsCd, ['PENDING', 'DONE', 'DELAYED', 'INCOMPLETE'], '상태'), taskTypeCd: await readPick(q.taskTypeCd, ['SCHEDULE', 'APPOINTMENT', 'WORK'], '유형'), dueFromDt, dueToDt,
    roomId: await readPick(q.roomId, /^R\d{9}$/, '대화방'), assigneeKeyword: await readText(q.assigneeKeyword, '담당자', 50, { required: false }), keyword: await readText(q.keyword, '제목', 50, { required: false }), ...(await readPaging(q)),
  }));
});

/** 3.2 GET /detail — 상세·이력·증빙 */
router.get('/detail', async (req, res) => ok(res, await service.getDetail({ auth: req.auth, taskId: await readTaskId(req.query.taskId) })));

/** 3.5 GET /file — 증빙 파일 열기 */
router.get('/file', async (req, res) => {
  const f = await service.getFile({ auth: req.auth, fileId: await readPick(req.query.fileId, /^C\d{11}$/, '파일', true) });
  res.set({
    'Cache-Control': 'private, no-store', 'Content-Type': f.mimeType, 'X-Content-Type-Options': 'nosniff',
    'Content-Disposition': `attachment; filename*=UTF-8''${encodeURIComponent(f.fileNm).replace(/['()*]/g, (c) => `%${c.charCodeAt(0).toString(16)}`)}`,
  });
  return res.sendFile(f.absPath, { cacheControl: false });
});

/** 3.3 PUT /file-delete — 증빙 파일 삭제 */
router.put('/file-delete', async (req, res) => {
  const b = req.body || {};
  const ids = b.fileIds;
  if (!Array.isArray(ids) || !ids.length || ids.length > 10 || ids.some((v) => !/^C\d{11}$/.test(String(v)))) throw await badInput('COM_E_0003', '파일');
  const data = await service.deleteFiles({ auth: req.auth, taskId: await readTaskId(b.taskId), fileIds: ids, reasonCn: await readReason(b.reasonCn), noticeInRoomYn: (await readPick(b.noticeInRoomYn, ['Y', 'N'], '대화방 안내')) ?? 'Y' });
  return ok(res, data, await msg('TSK_I_0020', data.deletedCnt));
});
