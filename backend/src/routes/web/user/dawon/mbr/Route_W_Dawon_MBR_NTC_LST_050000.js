// Route_W_Dawon_MBR_NTC_LST_050000 — 알림함 (WEB 일반 사용자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_MBR_NTC_LST_050000 (알림함).md §3
import { Router } from 'express';
import { ok } from '../../../../../common/response.js';
import { badInput, msg } from '../../../../../common/message.js';
import { requireAuth, requirePgmAuth } from '../../../../../common/auth.js';
import * as service from '../../../../../services/web/user/dawon/mbr/Service_W_Dawon_MBR_NTC_LST_050000.js';

const PGM_ID = 'W_Dawon_MBR_NTC_LST_050000';
export const basePath = '/api/web/dawon/mbr/ntc/lst/050000';
export const router = Router();
router.use(requireAuth, requirePgmAuth(PGM_ID));
router.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });

/** 3.1 GET / — 알림 목록 */
router.get('/', async (req, res) => {
  const q = req.query;
  const page = Number(q.page ?? 1);
  const size = Number(q.size ?? 20);
  if (!Number.isInteger(page) || page < 1 || page > 10000) throw await badInput('COM_E_0003', 'page');
  if (![20, 50, 100].includes(size)) throw await badInput('COM_E_0003', 'size');
  if (q.noticeTypeCd && !/^[A-Z_]{2,30}$/.test(q.noticeTypeCd)) throw await badInput('COM_E_0003', '알림 유형');
  return ok(res, await service.getList({
    auth: req.auth, unreadOnlyYn: q.unreadOnlyYn === 'Y' ? 'Y' : 'N', noticeTypeCd: q.noticeTypeCd || null, page, size,
  }));
});

/** 3.2 GET /count — 안 읽은 수 (종 모양 배지) */
router.get('/count', async (req, res) => ok(res, await service.getCount({ auth: req.auth })));

/** 3.3 PUT /read — 한 건 읽음 */
router.put('/read', async (req, res) => {
  const noticeId = req.body?.noticeId;
  if (typeof noticeId !== 'string' || !/^N\d{11}$/.test(noticeId)) throw await badInput('COM_E_0003', '알림');
  return ok(res, await service.read({ auth: req.auth, noticeId }));
});

/** 3.4 PUT /read-all — 모두 읽음 */
router.put('/read-all', async (req, res) => ok(res, await service.readAll({ auth: req.auth }), await msg('MBR_I_0001')));
