// W_Dawon_MBR_PRF_UPD_540000 (사업자 정보 확인) — 이 화면의 API 호출만 둡니다. (2026-12-25, D-34)
// 거래별 MD: docs/Web/Dawon/W_Dawon_MBR_PRF_UPD_540000 (사업자 정보 확인).md §3
import { http } from './http.js';

const BASE = '/api/web/admin/dawon/mbr/prf/upd/540000';

/** 3.1 사업자 회원 목록 — { bizVerifyStsCd, userBizTypeCd, keyword, page, size } */
export function getBizUsers(params, options = {}) {
  return http.get(BASE, { ...options, query: params });
}

/** 3.2 사업자등록증 (Blob) */
export function getBizUserFile(userId) {
  return http.blob(`${BASE}/file`, { query: { userId } });
}

/** 3.3 확인·반려 — { userId, actionCd: VERIFIED|REJECTED, reasonCn } */
export function putVerify(body) {
  return http.put(`${BASE}/verify`, body);
}
