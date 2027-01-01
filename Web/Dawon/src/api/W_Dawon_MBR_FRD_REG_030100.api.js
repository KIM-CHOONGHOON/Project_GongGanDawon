// W_Dawon_MBR_FRD_REG_030100 (친구 찾기·요청) — 이 화면의 API 호출만 둡니다.
// 거래별 MD: docs/Web/Dawon/W_Dawon_MBR_FRD_REG_030100 (친구 찾기·요청).md §3
import { http } from './http.js';

const BASE = '/api/web/dawon/mbr/frd/reg/030100';

/** 3.1 찾기 — searchTypeCd: PHONE | EMAIL | CODE */
export const searchFriend = (searchTypeCd, searchValue) => http.post(`${BASE}/search`, { searchTypeCd, searchValue });
/** 3.3 친구 요청 — { findToken } 또는 { roomId | grpId, targetUserId }, reqMsg */
export const requestFriend = (body) => http.post(BASE, body);
/** 3.4 내 친구 코드·찾기 설정 */
export const getMyCode = (options = {}) => http.get(`${BASE}/me`, options);
/** 3.5 번호로 나를 찾기 허용 */
export const savePhoneSearch = (phoneSearchYn) => http.put(`${BASE}/me`, { phoneSearchYn });
