// RestApi_A_Dawon_MBR_FRD_REG_030100 — 친구 찾기·요청 (안드로이드, 2027-01-01 D-72)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_MBR_FRD_REG_030100 (친구 찾기·요청).md §3
// 접근: requireAuth + requirePgmAuth + 회원별 요청 한도. 번호·이메일은 요청 본문으로만 받고 로그에 남기지 않습니다.
import { badInput, normalizeEmail, normalizeMobile, ok } from '../../backend/kit.js';
import * as service from '../../service/mbr/Service_A_Dawon_MBR_FRD_REG_030100.js';

/** 3.1 POST /search — 번호·이메일·친구 코드로 찾기 (회원별 분당 20회·하루 200회) */
export const search = async (req, res) => {
  const { searchTypeCd } = req.body ?? {};
  const raw = typeof req.body?.searchValue === 'string' ? req.body.searchValue.trim() : '';
  let searchValue;
  if (searchTypeCd === 'PHONE') {
    searchValue = normalizeMobile(raw);
    if (!/^01\d{8,9}$/.test(searchValue)) throw await badInput('COM_E_0003', '휴대전화 번호');
  } else if (searchTypeCd === 'EMAIL') {
    searchValue = normalizeEmail(raw);
    if (raw.length > 200 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(searchValue)) throw await badInput('COM_E_0003', '이메일');
  } else if (searchTypeCd === 'CODE') {
    searchValue = raw.toUpperCase();
    if (!/^[A-Z0-9]{8}$/.test(searchValue)) throw await badInput('COM_E_0003', '친구 코드');
  } else throw await badInput('COM_E_0003', '찾는 방법');
  return ok(res, await service.search({ auth: req.auth, searchTypeCd, searchValue }));
};

/** 3.3 POST / — 친구 요청: { findToken } 또는 { roomId | grpId, targetUserId } */
export const request = async (req, res) => {
  const b = req.body ?? {};
  const reqMsg = typeof b.reqMsg === 'string' ? b.reqMsg.trim() || null : null;
  if (reqMsg && [...reqMsg].length > 50) throw await badInput('COM_E_0002', '인사말', 50);
  if (reqMsg && /\p{Cc}/u.test(reqMsg)) throw await badInput('COM_E_0003', '인사말');
  const who = {};
  if (typeof b.findToken === 'string' && b.findToken.length <= 1000) who.findToken = b.findToken;
  else {
    if (typeof b.targetUserId !== 'string' || !/^\d{15}$/.test(b.targetUserId)) throw await badInput('COM_E_0003', '회원');
    who.targetUserId = b.targetUserId;
    if (/^R\d{9}$/.test(b.roomId ?? '')) who.roomId = b.roomId;
    else if (/^G\d{9}$/.test(b.grpId ?? '')) who.grpId = b.grpId;
    else throw await badInput('COM_E_0003', '대화방 또는 그룹');
  }
  return ok(res, await service.request({ auth: req.auth, reqMsg, ...who }));
};

/** 3.4 GET /me — 내 친구 코드와 찾기 설정 */
export const getMe = async (req, res) => ok(res, await service.getMe({ auth: req.auth }));

/** 3.5 PUT /me — 번호로 나를 찾기 허용 */
export const saveMe = async (req, res) => {
  const { phoneSearchYn } = req.body ?? {};
  if (!['Y', 'N'].includes(phoneSearchYn)) throw await badInput('COM_E_0003', '찾기 설정');
  return ok(res, await service.saveMe({ auth: req.auth, phoneSearchYn }));
};
