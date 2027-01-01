// Route_W_Dawon_MBR_FRD_LST_030000 — 친구 목록 (WEB 일반 사용자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_MBR_FRD_LST_030000 (친구 목록).md §3 · 2027-01-01 작성 (D-64)
// 접근: requireAuth + requirePgmAuth. 본인이 낀 관계만 다룹니다.
import { Router } from 'express';
import { ok } from '../../../../../common/response.js';
import { badInput } from '../../../../../common/message.js';
import { requireAuth, requirePgmAuth } from '../../../../../common/auth.js';
import * as service from '../../../../../services/web/user/dawon/mbr/Service_W_Dawon_MBR_FRD_LST_030000.js';

export const basePath = '/api/web/dawon/mbr/frd/lst/030000';
export const router = Router();
router.use(requireAuth, requirePgmAuth('W_Dawon_MBR_FRD_LST_030000'));

const yn = (v) => (v === 'Y' ? 'Y' : 'N');
async function friendIdOf(req) {
  const v = req.body?.friendUserId;
  if (typeof v !== 'string' || !/^\d{15}$/.test(v) || v === req.auth.userId) throw await badInput('COM_E_0003', '회원');
  return v;
}
/** 글자 입력 — 앞뒤 공백을 빼고 비면 null */
async function textOf(v, label, max) {
  const s = typeof v === 'string' ? v.trim() : '';
  if ([...s].length > max) throw await badInput('COM_E_0002', label, max);
  if (/[^\P{Cc}\n]/u.test(s)) throw await badInput('COM_E_0003', label);
  return s || null;
}

/** 3.1 GET /?tabCd= — 친구·받은 요청·보낸 요청·차단 */
router.get('/', async (req, res) => {
  const tabCd = req.query.tabCd ?? 'FRIEND';
  if (!['FRIEND', 'RECEIVED', 'SENT', 'BLOCKED'].includes(tabCd)) throw await badInput('COM_E_0003', '탭');
  res.set('Cache-Control', 'no-store');
  return ok(res, await service.getList({ auth: req.auth, tabCd }));
});

/** 3.2 GET /count — 받은 요청 건수 (메뉴 배지) */
router.get('/count', async (req, res) => {
  res.set('Cache-Control', 'no-store');
  return ok(res, await service.getCount({ auth: req.auth }));
});

/** 3.3 PUT / — 관계 변경 */
router.put('/', async (req, res) => {
  const { actionCd } = req.body ?? {};
  if (!['ACCEPT', 'REJECT', 'CANCEL', 'DELETE', 'BLOCK', 'UNBLOCK'].includes(actionCd)) throw await badInput('COM_E_0003', '동작');
  return ok(res, await service.change({ auth: req.auth, friendUserId: await friendIdOf(req), actionCd }));
});

/** 3.4 PUT /setting — 별명·즐겨찾기·숨김 */
router.put('/setting', async (req, res) => {
  const b = req.body ?? {};
  return ok(res, await service.saveSetting({
    auth: req.auth, friendUserId: await friendIdOf(req), friendNickNm: await textOf(b.friendNickNm, '별명', 20), favoriteYn: yn(b.favoriteYn), hideYn: yn(b.hideYn),
  }));
});

/** 3.5 POST /report — 신고 */
router.post('/report', async (req, res) => {
  const b = req.body ?? {};
  if (typeof b.reportReasonCd !== 'string' || !b.reportReasonCd) throw await badInput('COM_E_0001', '신고 사유');
  return ok(res, await service.report({ auth: req.auth, friendUserId: await friendIdOf(req), reportReasonCd: b.reportReasonCd, reportCn: await textOf(b.reportCn, '신고 내용', 200) }));
});
