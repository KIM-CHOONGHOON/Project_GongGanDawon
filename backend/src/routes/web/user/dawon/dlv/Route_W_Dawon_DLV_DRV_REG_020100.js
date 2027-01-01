// Route_W_Dawon_DLV_DRV_REG_020100 — 기사 등록 (WEB 일반 사용자, 2026-12-26, D-37)
// 거래별 MD: docs/Web/Dawon/W_Dawon_DLV_DRV_REG_020100 (기사 등록).md §3
// 접근: requireAuth + requirePgmAuth + requireCompanyRole(사장·관리자, 운영 중인 업체만). 휴대전화는 본문으로만 받습니다.
import { Router } from 'express';
import { AppError, CODE, ok } from '../../../../../common/response.js';
import { requireAuth, requireCompanyRole, requirePgmAuth } from '../../../../../common/auth.js';
import { rateLimit } from '../../../../../common/rateLimit.js';
import * as service from '../../../../../services/web/user/dawon/dlv/Service_W_Dawon_DLV_DRV_REG_020100.js';

const PGM_ID = 'W_Dawon_DLV_DRV_REG_020100';
export const basePath = '/api/web/dawon/dlv/drv/reg/020100';
export const router = Router();
router.use(requireAuth, requirePgmAuth(PGM_ID), requireCompanyRole(['OWNER', 'MANAGER']));

const lookupLimit = rateLimit({ name: 'dlv-drv-lookup', limit: 30, windowMs: 10 * 60 * 1000, message: '회원 찾기 요청이 많습니다. 10분 뒤 다시 시도해 주세요.' });
const inviteLimit = rateLimit({ name: 'dlv-drv-invite', limit: 20, windowMs: 10 * 60 * 1000, message: '초대 요청이 많습니다. 10분 뒤 다시 시도해 주세요.' });
const bad = (msg) => new AppError(CODE.BAD_REQUEST, msg);

function mobileOf(v) {
  const s = typeof v === 'string' ? v.trim() : '';
  if (!/^01\d-?\d{3,4}-?\d{4}$/.test(s)) throw bad('휴대전화 번호를 정확히 입력해 주세요.');
  return s;
}
function userIdOf(v) {
  if (typeof v !== 'string' || !/^\d{15}$/.test(v)) throw bad('기사를 골라 주세요.');
  return v;
}
/** 차량번호 — 비우면 null, 20자 이하 */
function vehicleOf(v) {
  if (v !== null && typeof v !== 'string') throw bad('차량번호가 올바르지 않습니다.');
  const s = (v ?? '').trim();
  if ([...s].length > 20) throw bad('차량번호는 20자 이하로 입력해 주세요.');
  if (/[\p{Cc}\p{Cf}]/u.test(s)) throw bad('차량번호에 쓸 수 없는 글자가 있습니다.');
  return s || null;
}

/** 3.1 POST /lookup — 회원 찾기 */
router.post('/lookup', lookupLimit, async (req, res) => {
  res.set('Cache-Control', 'no-store');
  return ok(res, await service.lookup({ auth: req.auth, company: req.company, mobileNo: mobileOf(req.body?.mobileNo) }));
});

/** 3.2 GET / — 기사 상세 */
router.get('/', async (req, res) => {
  res.set('Cache-Control', 'no-store');
  return ok(res, await service.getDetail({ auth: req.auth, company: req.company, userId: userIdOf(req.query.userId) }));
});

/** 3.3 POST / — 기사 초대·다시 초대 */
router.post('/', inviteLimit, async (req, res) => {
  const b = req.body || {};
  if ((b.userId === undefined) === (b.mobileNo === undefined)) throw bad('휴대전화 번호 또는 기사 중 하나만 보내 주세요.');
  const data = await service.invite({
    auth: req.auth,
    company: req.company,
    mobileNo: b.mobileNo === undefined ? undefined : mobileOf(b.mobileNo),
    userId: b.userId === undefined ? undefined : userIdOf(b.userId),
    vehicleNo: b.vehicleNo === undefined ? undefined : vehicleOf(b.vehicleNo),
  });
  return ok(res, data, data.joinedYn === 'Y' ? '초대했습니다. 상대방이 받은 초대에서 수락하면 기사가 됩니다.' : '아직 가입하지 않은 번호입니다.');
});

/** 담당 권역 목록 — 50개까지, 중복 없음 */
function zoneIdsOf(v) {
  if (!Array.isArray(v) || v.length > 50 || v.some((z) => typeof z !== 'string' || !/^Z\d{9}$/.test(z)) || new Set(v).size !== v.length) throw bad('담당 권역 값이 올바르지 않습니다.');
  return v;
}

/** 3.6 PUT /promote — 기사를 관리자로 지정 (사장만, D-46) */
router.put('/promote', async (req, res) =>
  ok(res, await service.promote({ auth: req.auth, company: req.company, userId: userIdOf(req.body?.userId) }), '관리자로 지정했습니다.'));

/** 3.4·3.5 PUT / — 차량번호·배송 담당·담당 권역 저장, 또는 해제·초대 취소 */
router.put('/', async (req, res) => {
  const b = req.body || {};
  const off = b.activeYn !== undefined;
  if (off && b.activeYn !== 'N') throw bad('해제한 기사는 다시 초대해 주세요.');
  const edit = b.vehicleNo !== undefined || b.driveYn !== undefined || b.zoneIds !== undefined;
  if (off === edit) throw bad('정보 수정과 해제 중 하나만 할 수 있습니다.');
  if (b.driveYn !== undefined && !['Y', 'N'].includes(b.driveYn)) throw bad('배송 담당 값이 올바르지 않습니다.');
  const who = { auth: req.auth, company: req.company, userId: userIdOf(b.userId) };
  const data = off ? await service.deactivate(who) : await service.saveWork({
    ...who,
    vehicleNo: b.vehicleNo === undefined ? undefined : vehicleOf(b.vehicleNo),
    driveYn: b.driveYn,
    zoneIds: b.zoneIds === undefined ? undefined : zoneIdsOf(b.zoneIds),
  });
  return ok(res, data, '변경했습니다.');
});
