// RestApi_A_Dawon_MBR_GRP_LST_010000 — 회원 그룹 목록 (안드로이드, 2027-01-01 D-72)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_MBR_GRP_LST_010000 (회원 그룹 목록).md §3
// 접근: requireAuth + requirePgmAuth. 그룹 소속과 역할은 Service 가 확인합니다.
import { badInput, ok } from '../../backend/kit.js';
import * as service from '../../service/mbr/Service_A_Dawon_MBR_GRP_LST_010000.js';

async function idOf(v, re, label) {
  if (typeof v !== 'string' || !re.test(v)) throw await badInput('COM_E_0003', label);
  return v;
}
const grpIdOf = (v) => idOf(v, /^G\d{9}$/, '그룹');
const userIdOf = (v) => idOf(v, /^\d{15}$/, '회원');

/** 3.1 GET / — 내 그룹 */
export const getGroups = async (req, res) => ok(res, await service.getGroups({ auth: req.auth }));

/** 3.2 GET /members?grpId= — 그룹 회원 */
export const getMembers = async (req, res) => ok(res, await service.getMembers({ auth: req.auth, grpId: await grpIdOf(req.query.grpId) }));

/** 3.3 PUT /leave — 그룹 나가기 */
export const leave = async (req, res) => ok(res, await service.leave({ auth: req.auth, grpId: await grpIdOf(req.body?.grpId) }));

/** 3.4 PUT /member/remove — 회원 제외·가입 요청 취소 */
export const removeMember = async (req, res) => ok(res, await service.removeMember({
  auth: req.auth, grpId: await grpIdOf(req.body?.grpId), userId: await userIdOf(req.body?.userId),
}));

/** 3.5 PUT /role — 역할 변경 (그룹장 넘기기 포함) */
export const changeRole = async (req, res) => {
  const { grpRoleCd } = req.body ?? {};
  if (!['OWNER', 'ADMIN', 'MEMBER'].includes(grpRoleCd)) throw await badInput('COM_E_0003', '역할');
  return ok(res, await service.changeRole({ auth: req.auth, grpId: await grpIdOf(req.body.grpId), userId: await userIdOf(req.body.userId), grpRoleCd }));
};

/** 3.6 PUT /delete — 그룹 삭제 */
export const removeGroup = async (req, res) => ok(res, await service.removeGroup({ auth: req.auth, grpId: await grpIdOf(req.body?.grpId) }));
