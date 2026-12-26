// Route_W_Dawon_DLV_WRK_REG_060100 — 수거·배송 확인 등록 (WEB 일반 사용자, 2026-12-26, D-42)
// 거래별 MD: docs/Web/Dawon/W_Dawon_DLV_WRK_REG_060100 (수거·배송 확인 등록).md §3
// 접근: requireAuth + requirePgmAuth + requireCompanyRole(기사, 운영 중인 업체만). 본인 배정 여부는 Service 가 확인합니다.
import { Router } from 'express';
import { AppError, CODE, ok } from '../../../../../common/response.js';
import { requireAuth, requireCompanyRole, requirePgmAuth } from '../../../../../common/auth.js';
import * as service from '../../../../../services/web/user/dawon/dlv/Service_W_Dawon_DLV_WRK_REG_060100.js';

const PGM_ID = 'W_Dawon_DLV_WRK_REG_060100';
export const basePath = '/api/web/dawon/dlv/wrk/reg/060100';
export const router = Router();
router.use(requireAuth, requirePgmAuth(PGM_ID), requireCompanyRole(['DRIVER']));
const bad = (msg) => new AppError(CODE.BAD_REQUEST, msg);

/** 3.2 POST /confirm — 수거·배송 확인 */
router.post('/confirm', async (req, res) => {
  const { actionCd, items, memo } = req.body ?? {};
  if (!['PICKUP', 'DELIVER'].includes(actionCd)) throw bad('수거와 배송 완료 가운데 골라 주세요.');
  if (!Array.isArray(items) || !items.length) throw bad('확인할 요청을 골라 주세요.');
  if (items.length > 100) throw bad('한 번에 100건까지 확인할 수 있습니다.');
  if (items.some((i) => typeof i?.dlvReqId !== 'string' || !/^D\d{11}$/.test(i.dlvReqId) || !Number.isInteger(i.versionNo))) throw bad('확인할 요청 값이 올바르지 않습니다.');
  if (new Set(items.map((i) => i.dlvReqId)).size !== items.length) throw bad('같은 요청이 두 번 들어 있습니다.');
  const text = typeof memo === 'string' ? memo.trim() : '';
  if ([...text].length > 200) throw bad('메모는 200자까지 입력할 수 있습니다.');
  return ok(res, await service.confirm({ auth: req.auth, company: req.company, actionCd, items: items.map((i) => ({ dlvReqId: i.dlvReqId, versionNo: i.versionNo })), memo: text || null }));
});

/** 3.3 PUT /undo — 확인 되돌리기 */
router.put('/undo', async (req, res) => {
  const { dlvStsLogId } = req.body ?? {};
  if (typeof dlvStsLogId !== 'string' || !/^L\d{11}$/.test(dlvStsLogId)) throw bad('되돌릴 처리를 골라 주세요.');
  return ok(res, await service.undo({ auth: req.auth, company: req.company, dlvStsLogId }));
});
