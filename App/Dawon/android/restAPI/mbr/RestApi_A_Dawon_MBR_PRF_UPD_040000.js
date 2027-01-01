// RestApi_A_Dawon_MBR_PRF_UPD_040000 — 회원 정보·사업자 정보 (안드로이드, 2027-01-02 D-72)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_MBR_PRF_UPD_040000 (회원 정보·사업자 정보).md §3
// 본인 정보만 다룹니다(회원번호는 토큰에서).
import { badInput, bodyOf, CODE, msgError, ok } from '../../backend/kit.js';
import * as service from '../../service/mbr/Service_A_Dawon_MBR_PRF_UPD_040000.js';

/** 글자 칸 — 비우면 null. 길거나 제어 문자가 있으면 4000 */
async function readText(v, name, max) {
  if (v === undefined || v === null) return null;
  const s = typeof v === 'string' ? v.trim() : null;
  if (s === null || /[\p{Cc}\p{Cf}]/u.test(s)) throw await badInput('COM_E_0003', name);
  if ([...s].length > max) throw await badInput('COM_E_0002', name, max);
  return s || null;
}

/** 3.1 GET / — 내 정보 */
export const getMyInfo = async (req, res) => ok(res, await service.getMyInfo({ auth: req.auth }));

/** 3.2 PUT / — 대화명·사업자 정보 저장 */
export const updateMyInfo = async (req, res) => {
  const b = bodyOf(req);
  if (!service.BIZ_TYPES.includes(b.userBizTypeCd)) throw await badInput('COM_E_0003', '회원 구분');
  const bizRegNo = (await readText(b.bizRegNo, '사업자등록번호', 20))?.replace(/[-\s]/g, '') || null;
  if (bizRegNo && !/^\d{10}$/.test(bizRegNo)) throw await badInput('MBR_E_0034');
  const input = {
    nickNm: await readText(b.nickNm, '대화명', 20),
    userBizTypeCd: b.userBizTypeCd,
    bizRegNo,
    ceoNm: await readText(b.ceoNm, '대표자', 50),
    bizAddr: await readText(b.bizAddr, '업장 주소', 300),
    bizAddrDtl: await readText(b.bizAddrDtl, '상세 주소', 200),
    bizCondNm: await readText(b.bizCondNm, '업태', 100),
    bizItemNm: await readText(b.bizItemNm, '업종', 100),
  };
  return ok(res, await service.updateMyInfo({ auth: req.auth, input }));
};

/** 3.3 POST /file — 사업자등록증 올리기 (multipart: file, aiAgreeYn) */
export const uploadBizFile = async (req, res) => ok(res, await service.uploadBizFile({ auth: req.auth, file: req.file, aiAgreeYn: req.body?.aiAgreeYn === 'Y' ? 'Y' : 'N' }));

/** 3.4 GET /file — 내 사업자등록증 보기 */
export const getBizFile = async (req, res) => {
  const file = await service.getBizFile({ auth: req.auth });
  if (!file) throw await msgError(CODE.NOT_FOUND, 'COM_E_0014');
  res.set({ 'Content-Type': file.contentType, 'X-Content-Type-Options': 'nosniff' });
  return res.sendFile(file.absPath);
};
