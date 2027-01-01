// Route_W_Dawon_SYS_MSG_MNG_550000 — 공통 메시지 관리 (WEB 관리자 전용, SYS)
// 거래별 MD: docs/Web/Dawon/W_Dawon_SYS_MSG_MNG_550000 (공통 메시지 관리).md §3
import { Router } from 'express';
import { ok } from '../../../../../common/response.js';
import { badInput, msg } from '../../../../../common/message.js';
import { requireAdmin, requireAuth, requirePgmAuth } from '../../../../../common/auth.js';
import * as service from '../../../../../services/web/admin/dawon/sys/Service_W_Dawon_SYS_MSG_MNG_550000.js';

const PGM_ID = 'W_Dawon_SYS_MSG_MNG_550000';
export const basePath = '/api/web/admin/dawon/sys/msg/mng/550000';
export const router = Router();
router.use(requireAuth, requireAdmin, requirePgmAuth(PGM_ID));
router.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });

/** 3.1 GET / — 메시지 목록 */
router.get('/', async (req, res) => {
  const q = req.query;
  const page = Number(q.page ?? 1);
  const size = Number(q.size ?? 20);
  if (!Number.isInteger(page) || page < 1 || page > 10000) throw await badInput('COM_E_0003', 'page');
  if (![20, 50, 100].includes(size)) throw await badInput('COM_E_0003', 'size');
  if (q.lrgCd && !/^[A-Z]{3}$/.test(q.lrgCd)) throw await badInput('COM_E_0003', '업무 대분류');
  if (q.msgLvlCd && !['ERROR', 'WARN', 'INFO'].includes(q.msgLvlCd)) throw await badInput('COM_E_0003', '구분');
  const keyword = typeof q.keyword === 'string' ? q.keyword.trim().slice(0, 50) : '';
  return ok(res, await service.getList({ auth: req.auth, lrgCd: q.lrgCd || null, msgLvlCd: q.msgLvlCd || null, keyword, page, size }));
});

/** 3.2 PUT / — 문구 수정 */
router.put('/', async (req, res) => {
  const b = req.body || {};
  if (typeof b.msgCd !== 'string' || !/^[A-Z]{3}_[EWI]_\d{4}$/.test(b.msgCd)) throw await badInput('COM_E_0003', '메시지 코드');
  const msgCn = typeof b.msgCn === 'string' ? b.msgCn.replace(/\p{Cc}/gu, ' ').trim() : '';
  if (!msgCn) throw await badInput('COM_E_0001', '문구');
  if (msgCn.length > 500) throw await badInput('COM_E_0002', '문구', 500);
  const reasonCn = typeof b.reasonCn === 'string' ? b.reasonCn.trim() : '';
  if (reasonCn.length < 10 || reasonCn.length > 500) throw await badInput('COM_E_0004');
  const data = await service.update({ auth: req.auth, msgCd: b.msgCd, msgCn, modDt: String(b.modDt ?? ''), reasonCn });
  return ok(res, data, await msg('SYS_I_0003'));
});
