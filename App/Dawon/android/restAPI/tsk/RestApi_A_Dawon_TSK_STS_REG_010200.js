// RestApi_A_Dawon_TSK_STS_REG_010200 — 완료·지연·미완료 사유 및 증빙 등록 (안드로이드, 2027-01-01 D-72)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_TSK_STS_REG_010200 (완료·지연·미완료 사유 및 증빙 등록).md §3
// 접근: requireAuth + requirePgmAuth. 상태 등록은 업무ID 를 주소(taskId=)로 받아 권한을 먼저 확인합니다.
import { badInput, codesOf, ok, toDt } from '../../backend/kit.js';
import * as service from '../../service/tsk/Service_A_Dawon_TSK_STS_REG_010200.js';

async function taskIdOf(v) {
  if (typeof v !== 'string' || !/^T\d{9}$/.test(v)) throw await badInput('COM_E_0003', '일정');
  return v;
}

/** 3.1 GET /?taskId= — 업무 정보·참석자·이력 */
export const getTask = async (req, res) => ok(res, await service.getTask({ auth: req.auth, taskId: await taskIdOf(req.query.taskId) }));

/** 파일을 받기 전 확인 — 이 일정의 상태를 바꿀 수 있는 사람인지 */
export const checkWriter = async (req, res, next) => {
  await service.assertMember({ auth: req.auth, taskId: await taskIdOf(req.query.taskId) });
  next();
};

/** 3.2 POST /?taskId= — 상태·사유·증빙 등록 (multipart) */
export const saveStatus = async (req, res) => {
  const b = req.body ?? {};
  const { afterStsCd } = b;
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
};

/** 3.3 PUT /confirm — 내 참석 확인 */
export const confirm = async (req, res) => {
  const { taskId, confirmStsCd } = req.body ?? {};
  if (!['ACCEPT', 'DECLINE'].includes(confirmStsCd)) throw await badInput('COM_E_0003', '참석 여부');
  return ok(res, await service.confirm({ auth: req.auth, taskId: await taskIdOf(taskId), confirmStsCd }));
};

/** 3.4 GET /file?fileId=&thumbYn= — 증빙 파일 */
export const getFile = async (req, res) => {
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
};
