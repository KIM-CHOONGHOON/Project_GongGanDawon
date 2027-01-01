// Route_W_Dawon_CHT_ROM_REG_510100 — 그룹 공지 대화방 일괄 개설 (WEB 관리자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_CHT_ROM_REG_510100 (그룹 공지 대화방 일괄 개설).md §3 · 2027-01-01 작성 (D-67)
import { Router } from 'express';
import { ok } from '../../../../../common/response.js';
import { badInput } from '../../../../../common/message.js';
import { requireAdmin, requireAuth, requirePgmAuth } from '../../../../../common/auth.js';
import { readPaging, readPick, readText } from '../../../../../common/adminInput.js';
import * as service from '../../../../../services/web/admin/dawon/cht/Service_W_Dawon_CHT_ROM_REG_510100.js';

export const basePath = '/api/web/admin/dawon/cht/rom/reg/510100';
export const router = Router();
router.use(requireAuth, requireAdmin, requirePgmAuth('W_Dawon_CHT_ROM_REG_510100'));
router.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });

/** 3.1 GET /groups — 그룹 목록 */
router.get('/groups', async (req, res) => {
  const q = req.query;
  return ok(res, await service.getGroups({ auth: req.auth, grpTypeCd: await readPick(q.grpTypeCd, ['COMPANY', 'FRIEND', 'CLUB'], '그룹 유형'), keyword: await readText(q.keyword, '그룹 이름', 50, { required: false }), ...(await readPaging(q)) }));
});

/** 3.2 POST / — 일괄 개설 */
router.post('/', async (req, res) => {
  const b = req.body || {};
  const ids = b.grpIds;
  if (!Array.isArray(ids) || !ids.length || ids.length > 50 || new Set(ids).size !== ids.length || ids.some((v) => !/^G\d{9}$/.test(String(v)))) throw await badInput('CHT_E_0005');
  return ok(res, await service.open({
    auth: req.auth, grpIds: ids, roomNmPrefix: await readText(b.roomNmPrefix, '방 이름 앞 글자', 50, { required: false }),
    firstMsgCn: await readText(b.firstMsgCn, '첫 안내 글', 500, { required: false, multiline: true }), includeAdminYn: (await readPick(b.includeAdminYn, ['Y', 'N'], '관리자 참여')) ?? 'N',
  }));
});
