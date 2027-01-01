// RestApi_A_Dawon_HOM_TRM_LST_040000 — 약관 조회 (안드로이드, 2027-01-01 D-72)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_HOM_TRM_LST_040000 (약관 조회).md §3
// 입력 확인과 응답 형식. 저장 폴더와 파일 해시는 응답에 넣지 않습니다.
import { badInput, ok } from '../../backend/kit.js';
import * as service from '../../service/hom/Service_A_Dawon_HOM_TRM_LST_040000.js';

async function pick(q) {
  if (!['TERMS', 'PRIVACY_POLICY', 'PRIVACY', 'MARKETING'].includes(q.termsTypeCd)) throw await badInput('COM_E_0003', '약관 종류');
  if (typeof q.termsVer !== 'string' || !/^[0-9A-Za-z.-]{1,20}$/.test(q.termsVer)) throw await badInput('COM_E_0003', '버전');
  return { termsTypeCd: q.termsTypeCd, termsVer: q.termsVer };
}

/** 3.1 약관 종류와 버전 */
export async function getList(req, res) {
  return ok(res, await service.getList());
}

/** 3.2 본문 */
export async function getView(req, res) {
  return ok(res, await service.getView(await pick(req.query)));
}

/** 3.3 워드 원본 */
export async function getFile(req, res) {
  const file = await service.getFile(await pick(req.query));
  res.attachment(file.fileNm);
  res.type(file.contentType);
  return res.send(file.buffer);
}
