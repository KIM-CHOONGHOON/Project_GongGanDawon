// Route_W_Dawon_TSK_TEM_REG_030000 — 대화방 팀 등록 (WEB 일반 사용자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_TSK_TEM_REG_030000 (대화방 팀 등록).md §3 · 2027-01-01 작성 (D-63)
// 접근: requireAuth + requirePgmAuth. 참여자·방장 확인은 Service 가 합니다.
import { Router } from 'express';
import { ok } from '../../../../../common/response.js';
import { badInput } from '../../../../../common/message.js';
import { requireAuth, requirePgmAuth } from '../../../../../common/auth.js';
import * as service from '../../../../../services/web/user/dawon/tsk/Service_W_Dawon_TSK_TEM_REG_030000.js';

export const basePath = '/api/web/dawon/tsk/tem/reg/030000';
export const router = Router();
router.use(requireAuth, requirePgmAuth('W_Dawon_TSK_TEM_REG_030000'));

async function idOf(v, re, label) {
  if (typeof v !== 'string' || !re.test(v)) throw await badInput('COM_E_0003', label);
  return v;
}
const roomIdOf = (v) => idOf(v, /^R\d{9}$/, '대화방');
const teamIdOf = (v) => idOf(v, /^TM\d{8}$/, '팀');

async function inputOf(b) {
  const teamNm = typeof b.teamNm === 'string' ? b.teamNm.trim() : '';
  const teamDesc = typeof b.teamDesc === 'string' ? b.teamDesc.trim() || null : null;
  if (!teamNm) throw await badInput('COM_E_0001', '팀 이름');
  if ([...teamNm].length > 100) throw await badInput('COM_E_0002', '팀 이름', 100);
  if (teamDesc && [...teamDesc].length > 500) throw await badInput('COM_E_0002', '설명', 500);
  if (/\p{Cc}/u.test(teamNm)) throw await badInput('COM_E_0003', '팀 이름');
  const members = Array.isArray(b.members) ? b.members : [];
  if (!members.length || members.length > 100 || new Set(members.map((m) => m?.userId)).size !== members.length) throw await badInput('TSK_E_0017');
  if (members.some((m) => !/^\d{15}$/.test(m?.userId ?? '') || !['LEADER', 'MEMBER'].includes(m.teamRoleCd))) throw await badInput('COM_E_0003', '팀원');
  return { teamNm, teamDesc, members: members.map(({ userId, teamRoleCd }) => ({ userId, teamRoleCd })) };
}

/** 3.1 GET /?roomId= — 팀 목록 */
router.get('/', async (req, res) => {
  res.set('Cache-Control', 'no-store');
  return ok(res, await service.getTeams({ auth: req.auth, roomId: await roomIdOf(req.query.roomId) }));
});

/** 3.2 POST / — 팀 등록 */
router.post('/', async (req, res) => {
  const b = req.body ?? {};
  return ok(res, await service.createTeam({ auth: req.auth, roomId: await roomIdOf(b.roomId), ...(await inputOf(b)) }));
});

/** 3.3 PUT / — 팀 수정 */
router.put('/', async (req, res) => {
  const b = req.body ?? {};
  return ok(res, await service.updateTeam({ auth: req.auth, roomId: await roomIdOf(b.roomId), teamId: await teamIdOf(b.teamId), ...(await inputOf(b)) }));
});

/** 3.4 PUT /delete — 팀 삭제 */
router.put('/delete', async (req, res) => {
  const b = req.body ?? {};
  return ok(res, await service.deleteTeam({ auth: req.auth, roomId: await roomIdOf(b.roomId), teamId: await teamIdOf(b.teamId) }));
});
