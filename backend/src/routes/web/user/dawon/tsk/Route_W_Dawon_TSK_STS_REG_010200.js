// Route_W_Dawon_TSK_STS_REG_010200 — 완료·지연·미완료 사유 및 증빙 등록 (WEB 일반 사용자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_TSK_STS_REG_010200 (완료·지연·미완료 사유 및 증빙 등록).md §3 · 2027-01-01 작성 (D-63)
// 접근: requireAuth + requirePgmAuth. 상태 등록은 업무ID 를 주소(taskId=)로 받아 권한을 먼저 확인한 뒤에만 파일을 받습니다.
import { Router } from 'express';
import multer from 'multer';
import { ok } from '../../../../../common/response.js';
import { badInput } from '../../../../../common/message.js';
import { requireAuth, requirePgmAuth } from '../../../../../common/auth.js';
import { UPLOAD_MAX_BYTES, UPLOAD_MAX_CNT } from '../../../../../common/storage.js';
import { codesOf } from '../../../../../common/code.js';
import { toDt } from '../../../../../common/tsk/taskRule.js';
import * as service from '../../../../../services/web/user/dawon/tsk/Service_W_Dawon_TSK_STS_REG_010200.js';

export const basePath = '/api/web/dawon/tsk/sts/reg/010200';
export const router = Router();
router.use(requireAuth, requirePgmAuth('W_Dawon_TSK_STS_REG_010200'));

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: UPLOAD_MAX_BYTES, files: UPLOAD_MAX_CNT, fields: 10, fieldSize: 8 * 1024 } }).array('files', UPLOAD_MAX_CNT);

async function taskIdOf(v) {
  if (typeof v !== 'string' || !/^T\d{9}$/.test(v)) throw await badInput('COM_E_0003', '일정');
  return v;
}

/** 3.1 GET /?taskId= — 업무 정보·참석자·이력 */
router.get('/', async (req, res) => {
  res.set('Cache-Control', 'no-store');
  return ok(res, await service.getTask({ auth: req.auth, taskId: await taskIdOf(req.query.taskId) }));
});

/** 3.2 POST /?taskId= — 상태·사유·증빙 등록 (multipart) */
router.post(
  '/',
  async (req, res, next) => {
    await service.assertMember({ auth: req.auth, taskId: await taskIdOf(req.query.taskId) });
    next();
  },
  (req, res, next) => upload(req, res, (err) => {
    if (!err) return next();
    return err instanceof multer.MulterError ? badInput('COM_E_0009').then(next) : next(err);
  }),
  async (req, res) => {
    const b = req.body ?? {};
    const afterStsCd = b.afterStsCd;
    if (!['DONE', 'DELAYED', 'INCOMPLETE', 'PENDING'].includes(afterStsCd)) throw await badInput('COM_E_0003', '상태');
    const needReason = afterStsCd === 'DELAYED' || afterStsCd === 'INCOMPLETE';
    const reasonCd = needReason ? b.reasonCd : null;
    if (needReason && !(await codesOf('STS_REASON')).some((c) => c.dtlCd === reasonCd)) throw await badInput('TSK_E_0011');
    const reasonCn = typeof b.reasonCn === 'string' ? b.reasonCn.replace(/\r\n/g, '\n').trim() || null : null;
    if (afterStsCd === 'INCOMPLETE' && !reasonCn) throw await badInput('TSK_E_0012');
    if (reasonCn && [...reasonCn].length > 1000) throw await badInput('COM_E_0002', '상세 사유', 1000);
    let changedDueDt = null;
    if (afterStsCd === 'DELAYED') {
      if (!b.changedDueDt) throw await badInput('COM_E_0001', '변경 예정일');
      changedDueDt = toDt(b.changedDueDt);
      if (!changedDueDt) throw await badInput('COM_E_0003', '변경 예정일');
    }
    return ok(res, await service.saveStatus({ auth: req.auth, taskId: req.query.taskId, afterStsCd, reasonCd, reasonCn, changedDueDt, files: req.files ?? [] }));
  },
);

/** 3.3 PUT /confirm — 내 참석 확인 */
router.put('/confirm', async (req, res) => {
  const { taskId, confirmStsCd } = req.body ?? {};
  if (!['ACCEPT', 'DECLINE'].includes(confirmStsCd)) throw await badInput('COM_E_0003', '참석 여부');
  return ok(res, await service.confirm({ auth: req.auth, taskId: await taskIdOf(taskId), confirmStsCd }));
});

/** 3.4 GET /file?fileId=&thumbYn= — 증빙 파일 (사진은 미리보기 가능) */
router.get('/file', async (req, res) => {
  if (!/^C\d{11}$/.test(req.query.fileId ?? '')) throw await badInput('COM_E_0003', '파일');
  const f = await service.getFile({ auth: req.auth, fileId: req.query.fileId, thumb: req.query.thumbYn === 'Y' });
  res.set({
    'Cache-Control': 'private, no-store',
    'Content-Type': f.mimeType,
    'X-Content-Type-Options': 'nosniff',
    'Content-Disposition': `attachment; filename*=UTF-8''${encodeURIComponent(f.fileNm).replace(/['()*]/g, (c) => `%${c.charCodeAt(0).toString(16)}`)}`,
  });
  if (f.buffer) return res.send(f.buffer);
  return res.sendFile(f.absPath, { cacheControl: false });
});
