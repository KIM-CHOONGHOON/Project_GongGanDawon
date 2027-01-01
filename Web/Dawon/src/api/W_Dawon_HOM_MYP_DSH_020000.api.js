// W_Dawon_HOM_MYP_DSH_020000 (회원 홈) — 이 화면의 API 호출만 둡니다.
// 거래별 MD: docs/Web/Dawon/W_Dawon_HOM_MYP_DSH_020000 (회원 홈).md §3
import { http } from './http.js';

const BASE = '/api/web/dawon/hom/myp/dsh/020000';

/** 3.1 회원 홈 — user, summary, platforms[], notices[] */
export const getMemberHome = (options = {}) => http.get(BASE, options);
