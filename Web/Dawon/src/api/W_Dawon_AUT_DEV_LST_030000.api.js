// W_Dawon_AUT_DEV_LST_030000 (로그인 기기 관리) — 이 화면의 API 호출만 둡니다.
// 거래별 MD: docs/Web/Dawon/W_Dawon_AUT_DEV_LST_030000 (로그인 기기 관리).md §3
import { http } from './http.js';

const BASE = '/api/web/dawon/aut/dev/lst/030000';

/** 3.1 로그인 기기·비밀번호 이력 — { sessions[], limits[], pwdHists[] } */
export const getDevices = ({ signal } = {}) => http.get(BASE, { signal });

/** 3.2 다른 기기 로그아웃 — { revokedCnt } */
export const logoutDevices = (sessionIds) => http.put(`${BASE}/logout`, { sessionIds });
