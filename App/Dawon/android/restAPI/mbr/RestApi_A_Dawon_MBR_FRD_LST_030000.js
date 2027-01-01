// RestApi_A_Dawon_MBR_FRD_LST_030000 — 친구 목록 (안드로이드, 2027-01-01 D-72)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_MBR_FRD_LST_030000 (친구 목록).md §3
// 접근: requireAuth + requirePgmAuth. 본인이 낀 관계만 다룹니다.
import { badInput, ok } from '../../backend/kit.js';
import * as service from '../../service/mbr/Service_A_Dawon_MBR_FRD_LST_030000.js';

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
export const getList = async (req, res) => {
  const tabCd = req.query.tabCd ?? 'FRIEND';
  if (!['FRIEND', 'RECEIVED', 'SENT', 'BLOCKED'].includes(tabCd)) throw await badInput('COM_E_0003', '탭');
  return ok(res, await service.getList({ auth: req.auth, tabCd }));
};

/** 3.2 GET /count — 받은 요청 건수 (메뉴 배지) */
export const getCount = async (req, res) => {
  return ok(res, await service.getCount({ auth: req.auth }));
};

/** 3.3 PUT / — 관계 변경 */
export const change = async (req, res) => {
  const { actionCd } = req.body ?? {};
  if (!['ACCEPT', 'REJECT', 'CANCEL', 'DELETE', 'BLOCK', 'UNBLOCK'].includes(actionCd)) throw await badInput('COM_E_0003', '동작');
  return ok(res, await service.change({ auth: req.auth, friendUserId: await friendIdOf(req), actionCd }));
};

/** 3.4 PUT /setting — 별명·즐겨찾기·숨김 */
export const saveSetting = async (req, res) => {
  const b = req.body ?? {};
  return ok(res, await service.saveSetting({
    auth: req.auth, friendUserId: await friendIdOf(req), friendNickNm: await textOf(b.friendNickNm, '별명', 20), favoriteYn: yn(b.favoriteYn), hideYn: yn(b.hideYn),
  }));
};

/** 3.5 POST /report — 신고 */
export const report = async (req, res) => {
  const b = req.body ?? {};
  if (typeof b.reportReasonCd !== 'string' || !b.reportReasonCd) throw await badInput('COM_E_0001', '신고 사유');
  return ok(res, await service.report({ auth: req.auth, friendUserId: await friendIdOf(req), reportReasonCd: b.reportReasonCd, reportCn: await textOf(b.reportCn, '신고 내용', 200) }));
};
