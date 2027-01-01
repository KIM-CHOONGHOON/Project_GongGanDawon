// W_Dawon_DLV_GRP_MNG_040000 (배송 묶음 조정·기사 배정) — 이 화면의 API 호출만 둡니다. (2026-12-26, D-41)
// 거래별 MD: docs/Web/Dawon/W_Dawon_DLV_GRP_MNG_040000 (배송 묶음 조정·기사 배정).md §3
import { http } from './http.js';

const BASE = '/api/web/dawon/dlv/grp/mng/040000';
const forCompany = (companyId) => ({ headers: { 'X-Company-Id': companyId } });

/** 3.11 내가 사장·관리자인 업체 → { list[] } */
export function getCompanies() {
  return http.get(`${BASE}/companies`);
}

/** 3.1 묶음 보드 — dlvDt('' = 오늘) → { dlvDt, today, groupMaxBag, groups[], zones[], requests[], drivers[] } */
export function getBoard(companyId, dlvDt) {
  return http.get(BASE, { query: { dlvDt }, ...forCompany(companyId) });
}

/** 3.2 자동 묶음 → { createdCnt, assignedReqCnt } */
export function postAuto(companyId, dlvDt) {
  return http.post(`${BASE}/auto`, { dlvDt }, forCompany(companyId));
}

/** 3.3 새 묶음 — { dlvDt, groupNm, zoneId } */
export function postGroup(companyId, body) {
  return http.post(`${BASE}/group`, body, forCompany(companyId));
}

/** 3.4 묶음 이름 변경 — { dlvGroupId, versionNo, groupNm } */
export function putGroup(companyId, body) {
  return http.put(`${BASE}/group`, body, forCompany(companyId));
}

/** 3.5 빈 묶음 삭제 — { dlvGroupId, versionNo } */
export function putGroupDelete(companyId, body) {
  return http.put(`${BASE}/group/delete`, body, forCompany(companyId));
}

/** 3.6 요청 이동·배차 해제 — { items[], toGroupId, toGroupVersionNo, applyZoneYn } → { movedCnt } */
export function putMove(companyId, body) {
  return http.put(`${BASE}/move`, body, forCompany(companyId));
}

/** 3.7 배차 확정·기사 변경 — { dlvGroupId, versionNo, driverUserId } → { assignedCnt, driverUserNm } */
export function putDispatch(companyId, body) {
  return http.put(`${BASE}/dispatch`, body, forCompany(companyId));
}

/** 3.8 맡은 직원에게 배송 정보 다시 보내기 (2026-12-27, D-49) → { noti: { channelCd, sendStsCd, failReasonCd } } */
export function postNoti(companyId, dlvGroupId) {
  return http.post(`${BASE}/noti`, { dlvGroupId }, forCompany(companyId));
}
