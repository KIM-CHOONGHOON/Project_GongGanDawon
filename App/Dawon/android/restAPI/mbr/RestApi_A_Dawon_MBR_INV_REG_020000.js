// RestApi_A_Dawon_MBR_INV_REG_020000 — 회원 초대 (안드로이드, 2027-01-01 D-72)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_MBR_INV_REG_020000 (회원 초대).md §3
// 접근: requireAuth + requirePgmAuth. 그룹 초대는 그 그룹의 그룹장·관리자만(Service 확인).
import { badInput, ok } from '../../backend/kit.js';
import * as service from '../../service/mbr/Service_A_Dawon_MBR_INV_REG_020000.js';

/** 3.1 POST / — 초대 코드 만들기 */
export const create = async (req, res) => {
  const { inviteTypeCd, refId } = req.body ?? {};
  if (!['FRIEND', 'GROUP'].includes(inviteTypeCd)) throw await badInput('COM_E_0003', '초대 유형');
  if (inviteTypeCd === 'GROUP' && !/^G\d{9}$/.test(refId ?? '')) throw await badInput('COM_E_0001', '그룹');
  return ok(res, await service.create({ auth: req.auth, inviteTypeCd, refId }));
};

/** 3.2 GET / — 내 초대 목록 */
export const getList = async (req, res) => ok(res, await service.getList({ auth: req.auth }));

/** 3.3 PUT /cancel — 초대 취소 */
export const cancel = async (req, res) => {
  const { inviteId } = req.body ?? {};
  if (!/^IV\d{10}$/.test(inviteId ?? '')) throw await badInput('COM_E_0003', '초대');
  return ok(res, await service.cancel({ auth: req.auth, inviteId }));
};
