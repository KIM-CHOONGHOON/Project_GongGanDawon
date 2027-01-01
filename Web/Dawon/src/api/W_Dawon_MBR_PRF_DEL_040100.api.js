// W_Dawon_MBR_PRF_DEL_040100 (회원 탈퇴) — 이 화면의 API 호출만 둡니다. (2027-01-01, D-70)
// 거래별 MD: docs/Web/Dawon/W_Dawon_MBR_PRF_DEL_040100 (회원 탈퇴).md §3
import { http } from './http.js';

const BASE = '/api/web/dawon/mbr/prf/del/040100';
/** 3.1 탈퇴 전 확인 */
export const getInfo = (options = {}) => http.get(BASE, options);
/** 3.2 탈퇴 — { password, confirmYn: 'Y', reasonCd } */
export const withdraw = (body) => http.post(BASE, body);
