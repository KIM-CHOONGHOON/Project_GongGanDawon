// Route_W_Dawon_CHT_ROM_DTL_520000 — 대화방 운영 관리 (WEB 관리자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_CHT_ROM_DTL_520000 (대화방 운영 관리).md §3 · 2027-01-01 작성 (D-67)
import { Router } from 'express';
import { ok } from '../../../../../common/response.js';
import { badInput, msg } from '../../../../../common/message.js';
import { requireAdmin, requireAuth, requirePgmAuth } from '../../../../../common/auth.js';
import { readPick, readReason } from '../../../../../common/adminInput.js';
import * as service from '../../../../../services/web/admin/dawon/cht/Service_W_Dawon_CHT_ROM_DTL_520000.js';

export const basePath = '/api/web/admin/dawon/cht/rom/dtl/520000';
export const router = Router();
router.use(requireAuth, requireAdmin, requirePgmAuth('W_Dawon_CHT_ROM_DTL_520000'));
router.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });

const readRoomId = (v) => readPick(v, /^R\d{9}$/, '대화방', true);
const readJob = async (req) => {
  const b = req.body || {};
  return { auth: req.auth, roomId: await readRoomId(b.roomId), reasonCn: await readReason(b.reasonCn), noticeInRoomYn: (await readPick(b.noticeInRoomYn, ['Y', 'N'], '대화방 안내')) ?? 'Y' };
};

/** 3.1 GET / — 운영 정보 */
router.get('/', async (req, res) => ok(res, await service.getRoom({ auth: req.auth, roomId: await readRoomId(req.query.roomId) })));

/** 3.2 PUT /close — 대화방 종료 */
router.put('/close', async (req, res) => ok(res, await service.close(await readJob(req)), await msg('CHT_I_0009')));

/** 3.3 PUT /member-leave — 참여자 강제 퇴장 */
router.put('/member-leave', async (req, res) => {
  const ids = req.body?.userIds;
  if (!Array.isArray(ids) || !ids.length || ids.length > 50 || new Set(ids).size !== ids.length || ids.some((v) => !/^\d{15}$/.test(String(v)))) throw await badInput('CHT_E_0004');
  const data = await service.kick({ ...(await readJob(req)), userIds: ids });
  return ok(res, data, await msg('CHT_I_0010', data.leftCnt));
});
