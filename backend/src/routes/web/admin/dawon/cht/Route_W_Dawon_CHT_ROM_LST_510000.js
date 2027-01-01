// Route_W_Dawon_CHT_ROM_LST_510000 — 전체 대화방 목록 (WEB 관리자, 조회만)
// 거래별 MD: docs/Web/Dawon/W_Dawon_CHT_ROM_LST_510000 (전체 대화방 목록).md §3 · 2027-01-01 작성 (D-67)
import { Router } from 'express';
import { ok } from '../../../../../common/response.js';
import { badInput } from '../../../../../common/message.js';
import { requireAdmin, requireAuth, requirePgmAuth } from '../../../../../common/auth.js';
import { readDay, readPaging, readPick, readText } from '../../../../../common/adminInput.js';
import * as service from '../../../../../services/web/admin/dawon/cht/Service_W_Dawon_CHT_ROM_LST_510000.js';

export const basePath = '/api/web/admin/dawon/cht/rom/lst/510000';
export const router = Router();
router.use(requireAuth, requireAdmin, requirePgmAuth('W_Dawon_CHT_ROM_LST_510000'));
router.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });

/** 3.1 GET / — 목록 */
router.get('/', async (req, res) => {
  const q = req.query;
  const fromDt = await readDay(q.fromDt, '개설 시작일');
  const toDt = await readDay(q.toDt, '개설 종료일');
  if (fromDt && toDt && fromDt > toDt) throw await badInput('COM_E_0003', '기간');
  return ok(res, await service.getList({
    auth: req.auth, roomTypeCd: await readPick(q.roomTypeCd, ['DIRECT', 'GROUP', 'STAFF'], '유형'), closedYn: (await readPick(q.roomSts, ['OPEN', 'CLOSED'], '상태')) === 'CLOSED' ? 'Y' : 'N',
    fromDt, toDt, keyword: await readText(q.keyword, '검색어', 50, { required: false }), sort: (await readPick(q.sort, ['LAST_MSG_DT', 'REG_DT', 'MSG_CNT'], '정렬')) ?? 'LAST_MSG_DT', ...(await readPaging(q)),
  }));
});

/** 3.2 GET /members — 참여자 */
router.get('/members', async (req, res) => ok(res, await service.getMembers({ auth: req.auth, roomId: await readPick(req.query.roomId, /^R\d{9}$/, '대화방', true) })));
