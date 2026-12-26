// Route_W_Dawon_DLV_PRT_REG_010100 — 거래처 등록 (WEB 일반 사용자, 2026-12-26, D-38)
// 거래별 MD: docs/Web/Dawon/W_Dawon_DLV_PRT_REG_010100 (거래처 등록).md §3
// 접근: requireAuth + requirePgmAuth + requireCompanyRole(사장·관리자, 운영 중인 업체만). 휴대전화는 본문으로만 받습니다.
import { Router } from 'express';
import { AppError, CODE, ok } from '../../../../../common/response.js';
import { requireAuth, requireCompanyRole, requirePgmAuth } from '../../../../../common/auth.js';
import { rateLimit } from '../../../../../common/rateLimit.js';
import * as service from '../../../../../services/web/user/dawon/dlv/Service_W_Dawon_DLV_PRT_REG_010100.js';

const PGM_ID = 'W_Dawon_DLV_PRT_REG_010100';
export const basePath = '/api/web/dawon/dlv/prt/reg/010100';
export const router = Router();
router.use(requireAuth, requirePgmAuth(PGM_ID), requireCompanyRole(['OWNER', 'MANAGER']));

const inviteLimit = rateLimit({ name: 'dlv-prt-invite', limit: 30, windowMs: 10 * 60 * 1000, message: '초대 요청이 많습니다. 10분 뒤 다시 시도해 주세요.' });
const bad = (msg) => new AppError(CODE.BAD_REQUEST, msg);

/** 글자 항목 — 비우면 null. multi 는 줄바꿈 허용(메모) */
function textOf(v, name, max, { required = false, multi = false } = {}) {
  if (v !== undefined && v !== null && typeof v !== 'string') throw bad(`${name} 값이 올바르지 않습니다.`);
  const s = (v ?? '').replace(/\r\n?/g, '\n').trim();
  if (!s) {
    if (required) throw bad(`${name}을(를) 입력해 주세요.`);
    return null;
  }
  if ([...s].length > max) throw bad(`${name}은(는) ${max}자 이하로 입력해 주세요.`);
  if (/[\p{Cc}\p{Cf}]/u.test(multi ? s.replace(/\n/g, '') : s)) throw bad(`${name}에 쓸 수 없는 글자가 있습니다.`);
  return s;
}
function idOf(v, re, msg) {
  if (typeof v !== 'string' || !re.test(v)) throw bad(msg);
  return v;
}
const partnerIdOf = (v) => idOf(v, /^P\d{9}$/, '거래처를 골라 주세요.');
const userIdOf = (v) => idOf(v, /^\d{15}$/, '직원을 골라 주세요.');
function listOf(v, name, max) {
  if (v === undefined || v === null) return [];
  if (!Array.isArray(v) || v.length > max) throw bad(`${name}은(는) 한 번에 ${max}개까지 보낼 수 있습니다.`);
  return v;
}

/** 등록·수정이 함께 쓰는 거래처 항목 */
function partnerInput(b) {
  if (b.partnerTypeCd !== 'RETAIL' && b.partnerTypeCd !== 'WHOLESALE') throw bad('소매점·도매점 중에서 골라 주세요.');
  const biz = textOf(b.bizRegNo, '사업자등록번호', 12);
  if (biz && !/^\d{3}-?\d{2}-?\d{5}$/.test(biz)) throw bad('사업자등록번호는 숫자 10자리로 입력해 주세요.');
  const telNo = textOf(b.telNo, '전화번호', 20);
  if (telNo && !/^[0-9-]{8,20}$/.test(telNo)) throw bad('전화번호는 숫자와 -로 입력해 주세요.');
  return {
    partnerTypeCd: b.partnerTypeCd,
    partnerNm: textOf(b.partnerNm, '거래처명', 100, { required: true }),
    bizRegNo: biz ? biz.replace(/-/g, '') : null,
    telNo,
    addr: textOf(b.addr, '주소', 300, { required: true }),
    addrDtl: textOf(b.addrDtl, '상세 주소', 200),
    zoneId: b.zoneId ? idOf(b.zoneId, /^Z\d{9}$/, '권역 값이 올바르지 않습니다.') : null,
    partnerMemo: textOf(b.partnerMemo, '메모', 500, { multi: true }),
    addAliases: listOf(b.addAliases, '별칭', 20).map((a) => textOf(a, '별칭', 100, { required: true })),
    removeAliasIds: listOf(b.removeAliasIds, '지울 별칭', 100).map((a) => idOf(a, /^A\d{11}$/, '지울 별칭 값이 올바르지 않습니다.')),
  };
}

/** 3.3 GET /zones — 고를 수 있는 권역 */
router.get('/zones', async (req, res) => {
  res.set('Cache-Control', 'no-store');
  return ok(res, await service.getZones({ company: req.company }));
});

/** 3.2 GET / — 거래처 상세 */
router.get('/', async (req, res) => {
  res.set('Cache-Control', 'no-store');
  return ok(res, await service.getDetail({ auth: req.auth, company: req.company, partnerId: partnerIdOf(req.query.partnerId) }));
});

/** 3.4 POST / — 거래처 등록 */
router.post('/', async (req, res) =>
  ok(res, await service.create({ auth: req.auth, company: req.company, input: partnerInput(req.body || {}) }), '거래처를 등록했습니다.'));

/** 3.5 PUT / — 거래처 수정, 또는 useYn 만 보내 사용 중지·다시 사용 */
router.put('/', async (req, res) => {
  const b = req.body || {};
  const onlyUse = b.useYn !== undefined;
  if (onlyUse && b.useYn !== 'Y' && b.useYn !== 'N') throw bad('사용 여부 값이 올바르지 않습니다.');
  if (onlyUse && Object.keys(b).some((k) => k !== 'partnerId' && k !== 'useYn')) throw bad('사용 여부는 다른 항목과 따로 바꿔 주세요.');
  return ok(res, await service.update({
    auth: req.auth, company: req.company, partnerId: partnerIdOf(b.partnerId), input: onlyUse ? null : partnerInput(b), useYn: onlyUse ? b.useYn : null,
  }), '저장했습니다.');
});

/** 3.6 POST /members — 소속 사용자 초대·다시 초대 */
router.post('/members', inviteLimit, async (req, res) => {
  const b = req.body || {};
  if ((b.userId === undefined) === (b.mobileNo === undefined)) throw bad('휴대전화 번호 또는 직원 중 하나만 보내 주세요.');
  let mobileNo;
  let partnerRoleCd;
  if (b.mobileNo !== undefined) {
    mobileNo = typeof b.mobileNo === 'string' ? b.mobileNo.trim() : '';
    if (!/^01\d-?\d{3,4}-?\d{4}$/.test(mobileNo)) throw bad('휴대전화 번호를 정확히 입력해 주세요.');
    if (b.partnerRoleCd !== 'OWNER' && b.partnerRoleCd !== 'STAFF') throw bad('역할은 대표·직원 중에서 골라 주세요.');
    partnerRoleCd = b.partnerRoleCd;
  }
  const data = await service.inviteMember({
    auth: req.auth, company: req.company, partnerId: partnerIdOf(b.partnerId), mobileNo, partnerRoleCd, userId: b.userId === undefined ? undefined : userIdOf(b.userId),
  });
  return ok(res, data, data.joinedYn === 'Y' ? '초대했습니다. 상대방이 받은 초대에서 수락하면 소속됩니다.' : '아직 가입하지 않은 번호입니다.');
});

/** 3.7 PUT /members/remove — 소속 해제·초대 취소 */
router.put('/members/remove', async (req, res) =>
  ok(res, await service.removeMember({ auth: req.auth, company: req.company, partnerId: partnerIdOf(req.body?.partnerId), userId: userIdOf(req.body?.userId) }), '변경했습니다.'));

/** 3.8 POST /room — 거래처 방 만들기·참여하기 */
router.post('/room', async (req, res) =>
  ok(res, await service.openOrJoinRoom({ auth: req.auth, company: req.company, partnerId: partnerIdOf(req.body?.partnerId) }), '대화방에 참여했습니다.'));
