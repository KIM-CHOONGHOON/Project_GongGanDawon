// RestApi_A_Dawon_MBR_GRP_REG_010100 — 회원 및 그룹 등록 (안드로이드, 2027-01-01 D-72)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_MBR_GRP_REG_010100 (회원 및 그룹 등록).md §3
// 접근: requireAuth + requirePgmAuth + 회원별 요청 한도. 번호·이메일은 요청 본문으로만 받습니다.
import { badInput, normalizeEmail, normalizeMobile, ok } from '../../backend/kit.js';
import * as service from '../../service/mbr/Service_A_Dawon_MBR_GRP_REG_010100.js';

async function grpIdOf(v) {
  if (typeof v !== 'string' || !/^G\d{9}$/.test(v)) throw await badInput('COM_E_0003', '그룹');
  return v;
}
async function infoOf(b) {
  const grpNm = typeof b.grpNm === 'string' ? b.grpNm.trim() : '';
  const grpDesc = typeof b.grpDesc === 'string' ? b.grpDesc.trim() || null : null;
  if (!grpNm) throw await badInput('COM_E_0001', '그룹 이름');
  if ([...grpNm].length > 50) throw await badInput('COM_E_0002', '그룹 이름', 50);
  if (/\p{Cc}/u.test(grpNm) || (grpDesc && /[^\P{Cc}\n]/u.test(grpDesc))) throw await badInput('COM_E_0003', '그룹 정보');
  if (grpDesc && [...grpDesc].length > 500) throw await badInput('COM_E_0002', '설명', 500);
  return { grpNm, grpDesc, grpTypeCd: typeof b.grpTypeCd === 'string' ? b.grpTypeCd : '' };
}
/** 회원 목록 — { userId(친구) 또는 findToken(방금 찾은 회원), mbrAliasNm } */
async function membersOf(v, min) {
  const list = Array.isArray(v) ? v : [];
  if (list.length < min || list.length > 100) throw await badInput('MBR_E_0020');
  const out = [];
  for (const m of list) {
    const mbrAliasNm = typeof m?.mbrAliasNm === 'string' ? m.mbrAliasNm.trim() || null : null;
    if (mbrAliasNm && ([...mbrAliasNm].length > 20 || /\p{Cc}/u.test(mbrAliasNm))) throw await badInput('COM_E_0002', '직함·별칭', 20);
    if (typeof m?.findToken === 'string' && m.findToken.length <= 1000) out.push({ findToken: m.findToken, mbrAliasNm });
    else if (/^\d{15}$/.test(m?.userId ?? '')) out.push({ userId: m.userId, mbrAliasNm });
    else throw await badInput('COM_E_0003', '회원');
  }
  return out;
}

/** 3.1 GET /?grpId= — 등록 화면 정보 (grpId 가 있으면 기존 그룹) */
export const getForm = async (req, res) => ok(res, await service.getForm({ auth: req.auth, grpId: req.query.grpId ? await grpIdOf(req.query.grpId) : null }));

/** 3.2 POST /search — 친구가 아닌 회원 찾기 (회원별 분당 20회·하루 200회) */
export const search = async (req, res) => {
  const raw = typeof req.body?.keyword === 'string' ? req.body.keyword.trim() : '';
  const mobile = normalizeMobile(raw);
  let q;
  if (raw.length <= 200 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw)) q = { searchTypeCd: 'EMAIL', searchValue: normalizeEmail(raw) };
  else if (/^[\d\s-]+$/.test(raw) && /^01\d{8,9}$/.test(mobile)) q = { searchTypeCd: 'PHONE', searchValue: mobile };
  else if (/^[A-Za-z0-9]{8}$/.test(raw)) q = { searchTypeCd: 'CODE', searchValue: raw.toUpperCase() };
  else throw await badInput('COM_E_0003', '휴대전화 번호·이메일·친구 코드');
  return ok(res, await service.search({ auth: req.auth, ...q }));
};

/** 3.3 POST / — 그룹 만들기 (회원 0~100명) */
export const create = async (req, res) => {
  const b = req.body ?? {};
  return ok(res, await service.create({ auth: req.auth, ...(await infoOf(b)), members: await membersOf(b.members, 0) }));
};

/** 3.4 POST /members — 기존 그룹에 회원 추가 */
export const add = async (req, res) => {
  const b = req.body ?? {};
  return ok(res, await service.add({ auth: req.auth, grpId: await grpIdOf(b.grpId), members: await membersOf(b.members, 1) }));
};

/** 3.5 PUT / — 그룹 이름·유형·설명 수정 */
export const update = async (req, res) => {
  const b = req.body ?? {};
  return ok(res, await service.update({ auth: req.auth, grpId: await grpIdOf(b.grpId), ...(await infoOf(b)) }));
};
