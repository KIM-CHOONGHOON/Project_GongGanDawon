// W_Dawon_MBR_PRF_UPD_040000 (회원 정보·사업자 정보) — 이 화면의 API 호출만 둡니다. (2026-12-25, D-34)
// 거래별 MD: docs/Web/Dawon/W_Dawon_MBR_PRF_UPD_040000 (회원 정보·사업자 정보).md §3
import { http } from './http.js';

const BASE = '/api/web/dawon/mbr/prf/upd/040000';

/** 3.1 내 정보 */
export function getMyInfo(options = {}) {
  return http.get(BASE, options);
}

/** 3.2 대화명·사업자 정보 저장 — { nickNm, userBizTypeCd, bizRegNo, ceoNm, bizAddr, bizAddrDtl, bizCondNm, bizItemNm } */
export function putMyInfo(body) {
  return http.put(BASE, body);
}

/** 3.3 사업자등록증 올리기 (+ aiAgreeYn='Y' 면 항목 자동 추출) → { bizFile, extract: { status, fields } } */
export function postBizFile(file, aiAgreeYn) {
  const form = new FormData();
  form.append('aiAgreeYn', aiAgreeYn);
  form.append('file', file);
  return http.post(`${BASE}/file`, form);
}

/** 3.4 내 사업자등록증 (Blob) */
export function getBizFile() {
  return http.blob(`${BASE}/file`);
}
