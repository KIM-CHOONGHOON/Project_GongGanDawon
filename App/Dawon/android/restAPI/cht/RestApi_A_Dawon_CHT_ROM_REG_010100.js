// RestApi_A_Dawon_CHT_ROM_REG_010100 — 1대1 및 N대N 대화방 개설 (안드로이드, 2027-01-01 D-72)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_CHT_ROM_REG_010100 (1대1 및 N대N 대화방 개설).md §3
// 접근: requireAuth + requirePgmAuth. 회원 검색은 공간다원 직원만(Service 에서 확인, D-32).
import { AppError, CODE, ok } from '../../backend/kit.js';
import * as service from '../../service/cht/Service_A_Dawon_CHT_ROM_REG_010100.js';

const bad = (msg) => new AppError(CODE.BAD_REQUEST, msg);
const USER_ID_RE = /^\d{15}$/;
const GRP_ID_RE = /^G\d{9}$/;
// 대화명: 1~20자, 제어 문자 금지
const NICK_RE = /^[^\p{Cc}\p{Cf}]{1,20}$/u;

/** 대화명 입력 확인 — 빈 값이면 null */
function cleanNick(v) {
  if (v === undefined || v === null) return null;
  if (typeof v !== 'string') throw bad('대화명이 올바르지 않습니다.');
  const s = v.trim();
  if (!s) return null;
  if (!NICK_RE.test(s)) throw bad('대화명은 1~20자로 입력해 주세요.');
  return s;
}

/** GET /candidates — 대화 상대 후보 (내 친구) */
export const getCandidates = async (req, res) => {
  const data = await service.getCandidates({ auth: req.auth });
  return ok(res, data);
};

/** POST /users/search — 직원 회원 검색 (검색어는 요청 본문으로만, URL 금지) */
export const searchUsers = async (req, res) => {
  const { keyword } = req.body || {};
  if (typeof keyword !== 'string' || !keyword.trim() || keyword.length > 100) throw bad('검색어를 입력해 주세요.');
  const data = await service.searchUsers({ auth: req.auth, keyword });
  return ok(res, data);
};

/** POST / — 대화방 개설 */
export const create = async (req, res) => {
  const { userIds, grpId, roomNm, myRoomNickNm } = req.body || {};
  let ids = [];
  if (grpId !== undefined && grpId !== null && grpId !== '') {
    if (typeof grpId !== 'string' || !GRP_ID_RE.test(grpId)) throw bad('그룹이 올바르지 않습니다.');
  } else {
    if (!Array.isArray(userIds) || userIds.length < 1 || userIds.length > 50) throw bad('대화할 회원을 1~50명 골라 주세요.');
    if (!userIds.every((id) => typeof id === 'string' && USER_ID_RE.test(id))) throw bad('회원이 올바르지 않습니다.');
    ids = userIds;
  }
  let nm = null;
  if (roomNm !== undefined && roomNm !== null && roomNm !== '') {
    if (typeof roomNm !== 'string' || !roomNm.trim() || [...roomNm.trim()].length > 100) throw bad('방 이름은 100자 이하로 입력해 주세요.');
    nm = roomNm.trim();
  }
  const data = await service.create({
    auth: req.auth,
    userIds: ids,
    grpId: grpId || null,
    roomNm: nm,
    myRoomNickNm: cleanNick(myRoomNickNm),
  });
  return ok(res, data, data.isExisting ? '기존 대화방으로 이동합니다.' : '대화방을 열었습니다.');
};
