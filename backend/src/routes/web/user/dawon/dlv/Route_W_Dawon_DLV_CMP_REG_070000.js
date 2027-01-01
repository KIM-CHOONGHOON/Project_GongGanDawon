// Route_W_Dawon_DLV_CMP_REG_070000 — 배송업체 개설·설정 (WEB 일반 사용자, 2026-12-26, D-35)
// 거래별 MD: docs/Web/Dawon/W_Dawon_DLV_CMP_REG_070000 (배송업체 개설·설정).md §3
// 접근: requireAuth + requirePgmAuth. 조회는 사장·관리자(정지 업체 포함), 변경은 사장만(승인 대기·운영 업체).
// 업체ID 는 헤더 X-Company-Id 를 requireCompanyRole 이 확인한 값(req.company)만 씁니다. 휴대전화는 본문으로만 받습니다.
import { Router } from 'express';
import { AppError, CODE, ok } from '../../../../../common/response.js';
import { requireAuth, requireCompanyRole, requirePgmAuth } from '../../../../../common/auth.js';
import { rateLimit } from '../../../../../common/rateLimit.js';
import * as service from '../../../../../services/web/user/dawon/dlv/Service_W_Dawon_DLV_CMP_REG_070000.js';

const PGM_ID = 'W_Dawon_DLV_CMP_REG_070000';
export const basePath = '/api/web/dawon/dlv/cmp/reg/070000';
export const router = Router();
router.use(requireAuth, requirePgmAuth(PGM_ID));

const canRead = requireCompanyRole(['OWNER', 'MANAGER'], { allowSts: ['ACTIVE', 'PENDING', 'SUSPENDED'] });
const canWrite = requireCompanyRole(['OWNER'], { allowSts: ['ACTIVE', 'PENDING'] });
const inviteLimit = rateLimit({ name: 'dlv-cmp-invite', limit: 20, windowMs: 10 * 60 * 1000, message: '초대 요청이 많습니다. 10분 뒤 다시 시도해 주세요.' });

const bad = (msg, detailCd) => new AppError(CODE.BAD_REQUEST, msg, detailCd ? { detailCd } : undefined);

/** 글자 항목 — 비우면 null, 제어 문자 금지 */
function textOf(v, name, max, { required = false } = {}) {
  if (v !== undefined && v !== null && typeof v !== 'string') throw bad(`${name} 값이 올바르지 않습니다.`);
  const s = (v ?? '').trim();
  if (!s) {
    if (required) throw bad(`${name}을(를) 입력해 주세요.`);
    return null;
  }
  if ([...s].length > max) throw bad(`${name}은(는) ${max}자 이하로 입력해 주세요.`);
  if (/[\p{Cc}\p{Cf}]/u.test(s)) throw bad(`${name}에 쓸 수 없는 글자가 있습니다.`);
  return s;
}
function telOf(v) {
  const s = textOf(v, '대표 전화', 20);
  if (s && !/^[0-9-]{8,20}$/.test(s)) throw bad('대표 전화는 숫자와 -로 입력해 주세요.');
  return s;
}
function intOf(v, name, min, max) {
  if (!Number.isInteger(v) || v < min || v > max) throw bad(`${name}은(는) ${min}~${max} 사이로 입력해 주세요.`);
  return v;
}
function ynOf(v, name) {
  if (v !== 'Y' && v !== 'N') throw bad(`${name} 값이 올바르지 않습니다.`);
  return v;
}
function roleOf(v) {
  if (v !== 'OWNER' && v !== 'MANAGER') throw bad('역할은 사장·관리자 중에서 골라 주세요.');
  return v;
}
function zoneIdOf(v) {
  if (typeof v !== 'string' || !/^Z\d{9}$/.test(v)) throw bad('권역을 골라 주세요.');
  return v;
}

/** 3.1 GET / — 내 업체 목록·개설 자격·상세 */
router.get('/', async (req, res) => {
  const companyId = req.query.companyId || null;
  if (companyId && (typeof companyId !== 'string' || !/^B\d{9}$/.test(companyId))) throw bad('배송업체 값이 올바르지 않습니다.');
  res.set('Cache-Control', 'no-store');
  return ok(res, await service.getInfo({ auth: req.auth, companyId }));
});

/** 3.3 POST / — 업체 개설 (사업자등록번호는 회원 정보에서) */
router.post('/', async (req, res) => {
  const b = req.body || {};
  const data = await service.openCompany({
    auth: req.auth,
    companyNm: textOf(b.companyNm, '업체명', 100, { required: true }),
    telNo: telOf(b.telNo),
    addr: textOf(b.addr, '주소', 300),
  });
  return ok(res, data, '배송업체를 개설했습니다. 공간다원 확인을 기다려 주세요.');
});

/** 3.4 PUT /setting — 업체 정보·설정 수정 (보낸 항목만) */
router.put('/setting', canWrite, async (req, res) => {
  const b = req.body || {};
  const input = {};
  if (b.companyNm !== undefined) input.companyNm = textOf(b.companyNm, '업체명', 100, { required: true });
  if (b.telNo !== undefined) input.telNo = telOf(b.telNo);
  if (b.addr !== undefined) input.addr = textOf(b.addr, '주소', 300);
  if (b.cutoffTm !== undefined) {
    if (typeof b.cutoffTm !== 'string' || !/^([01]\d|2[0-3]):[0-5]\d$/.test(b.cutoffTm)) throw bad('마감 시각은 00:00~23:59로 입력해 주세요.');
    input.cutoffTm = b.cutoffTm;
  }
  if (b.autoAcceptYn !== undefined) input.autoAcceptYn = ynOf(b.autoAcceptYn, '자동 접수');
  if (b.parseLlmYn !== undefined) input.parseLlmYn = ynOf(b.parseLlmYn, 'AI 문구 분석');
  if (b.groupRadiusM !== undefined) input.groupRadiusM = intOf(b.groupRadiusM, '자동 묶음 반경', 100, 20000);
  if (b.groupMaxBag !== undefined) input.groupMaxBag = intOf(b.groupMaxBag, '묶음 최대 봉투 수', 1, 999);
  if (b.fileRetentionDays !== undefined) input.fileRetentionDays = intOf(b.fileRetentionDays, '배송 파일 보관 일수', 1, 90);
  if (b.smsNotiYn !== undefined) input.smsNotiYn = ynOf(b.smsNotiYn, '배송 문자');
  if (b.smsDayLimit !== undefined) input.smsDayLimit = intOf(b.smsDayLimit, '하루 문자 한도', 1, 1000);
  if (!Object.keys(input).length) throw bad('바꿀 항목이 없습니다.');
  return ok(res, await service.updateSetting({ auth: req.auth, company: req.company, input }), '저장했습니다.');
});

/** 3.13 POST /room — 업체 공지방 만들기 (공지방이 없는 업체) */
router.post('/room', canWrite, async (req, res) =>
  ok(res, await service.createRoom({ auth: req.auth, company: req.company }), '업체 공지방을 만들었습니다.'));

/** 3.5 GET /members — 사장·관리자 목록 */
router.get('/members', canRead, async (req, res) => {
  res.set('Cache-Control', 'no-store');
  return ok(res, await service.getMembers({ auth: req.auth, company: req.company }));
});

/** 3.6 POST /members — 사장·관리자 초대 */
router.post('/members', canWrite, inviteLimit, async (req, res) => {
  const b = req.body || {};
  const mobileNo = typeof b.mobileNo === 'string' ? b.mobileNo.trim() : '';
  if (!/^01\d-?\d{3,4}-?\d{4}$/.test(mobileNo)) throw bad('휴대전화 번호를 정확히 입력해 주세요.');
  const data = await service.inviteMember({ auth: req.auth, company: req.company, mobileNo, companyRoleCd: roleOf(b.companyRoleCd) });
  return ok(res, data, data.joinedYn === 'Y' ? '초대했습니다. 상대방이 받은 초대에서 수락하면 구성원이 됩니다.' : '아직 가입하지 않은 번호입니다.');
});

/** 3.7 PUT /members — 역할 변경·활동 해제·초대 취소 */
router.put('/members', canWrite, async (req, res) => {
  const b = req.body || {};
  if (typeof b.userId !== 'string' || !/^\d{15}$/.test(b.userId)) throw bad('구성원을 골라 주세요.');
  const off = b.activeYn !== undefined;
  if (off && b.activeYn !== 'N') throw bad('해제한 구성원은 다시 초대해 주세요.');
  if (off === (b.companyRoleCd !== undefined)) throw bad('역할 변경과 활동 해제 중 하나만 할 수 있습니다.');
  const data = await service.updateMember({
    auth: req.auth, company: req.company, userId: b.userId, companyRoleCd: off ? null : roleOf(b.companyRoleCd), activeYn: off ? 'N' : null,
  });
  return ok(res, data, '변경했습니다.');
});

function zoneInput(b) {
  return {
    zoneNm: textOf(b.zoneNm, '권역명', 100, { required: true }),
    centerAddr: textOf(b.centerAddr, '중심 주소', 300),
    radiusM: b.radiusM === undefined || b.radiusM === null ? null : intOf(b.radiusM, '반경', 100, 20000),
    sortOrd: b.sortOrd === undefined || b.sortOrd === null ? 0 : intOf(b.sortOrd, '순서', 0, 999),
  };
}

/** 3.8 GET /zones — 권역 목록 */
router.get('/zones', canRead, async (req, res) => {
  res.set('Cache-Control', 'no-store');
  return ok(res, await service.getZones({ company: req.company }));
});

/** 3.9 POST /zones — 권역 추가 */
router.post('/zones', canWrite, async (req, res) =>
  ok(res, await service.addZone({ auth: req.auth, company: req.company, input: zoneInput(req.body || {}) }), '권역을 추가했습니다.'));

/** 3.10 PUT /zones — 권역 수정 */
router.put('/zones', canWrite, async (req, res) =>
  ok(res, await service.updateZone({ auth: req.auth, company: req.company, zoneId: zoneIdOf(req.body?.zoneId), input: zoneInput(req.body || {}) }), '권역을 저장했습니다.'));

/** 3.11 PUT /zones/disable — 권역 사용 중지 */
router.put('/zones/disable', canWrite, async (req, res) =>
  ok(res, await service.disableZone({ auth: req.auth, company: req.company, zoneId: zoneIdOf(req.body?.zoneId) }), '권역 사용을 중지했습니다.'));
