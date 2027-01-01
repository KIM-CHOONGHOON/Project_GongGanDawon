// W_Dawon_DLV_DRV_REG_020100 (기사 등록) — 이 화면의 API 호출만 둡니다. (2026-12-26, D-37)
// 거래별 MD: docs/Web/Dawon/W_Dawon_DLV_DRV_REG_020100 (기사 등록).md §3
import { http } from './http.js';

const BASE = '/api/web/dawon/dlv/drv/reg/020100';
const forCompany = (companyId) => ({ headers: { 'X-Company-Id': companyId } });

/** 3.1 휴대전화로 회원 찾기 → { joinedYn, userNmMasked, canInviteYn, reasonCd, companyRoleCd } */
export function postLookup(companyId, mobileNo) {
  return http.post(`${BASE}/lookup`, { mobileNo }, forCompany(companyId));
}

/** 3.2 기사 상세 */
export function getDriver(companyId, userId) {
  return http.get(BASE, { query: { userId }, ...forCompany(companyId) });
}

/** 3.3 기사 초대({ mobileNo, vehicleNo }) · 다시 초대({ userId, vehicleNo }) → { joinedYn } */
export function postDriver(companyId, body) {
  return http.post(BASE, body, forCompany(companyId));
}

/** 3.4 차량번호·배송 담당·담당 권역({ userId, vehicleNo, driveYn, zoneIds }) · 해제·초대 취소({ userId, activeYn: 'N' }) → { resultCd } */
export function putDriver(companyId, body) {
  return http.put(BASE, body, forCompany(companyId));
}

/** 3.6 기사를 관리자로 지정 — 사장만 (2026-12-27, D-46) */
export function putPromote(companyId, userId) {
  return http.put(`${BASE}/promote`, { userId }, forCompany(companyId));
}
