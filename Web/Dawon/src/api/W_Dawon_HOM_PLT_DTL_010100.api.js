// W_Dawon_HOM_PLT_DTL_010100 (플랫폼 상세) — 이 화면의 API 호출만 둡니다.
// 거래별 MD: docs/Web/Dawon/W_Dawon_HOM_PLT_DTL_010100 (플랫폼 상세).md §3
import { http } from './http.js';

const BASE = '/api/web/dawon/hom/plt/dtl/010100';

/** 3.1 플랫폼 상세 — platform, videos[], others[], smsEnabledYn */
export const getPlatform = (platformId, options = {}) => http.get(BASE, { ...options, query: { platformId } });
