// W_Dawon_HOM_PLT_LST_010000 (공간다원 홈) — 이 화면의 API 호출만 둡니다.
// 거래별 MD: docs/Web/Dawon/W_Dawon_HOM_PLT_LST_010000 (공간다원 홈).md §3
import { http } from './http.js';

const BASE = '/api/web/dawon/hom/plt/lst/010000';
const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

/** 3.1 홈 초기 정보 — platforms[], videos[], notices[], smsEnabledYn */
export function fetchHome({ signal } = {}) {
  return http.get(BASE, { signal });
}

/** 3.2 앱 링크 문자 받기 — 휴대전화는 요청 본문으로만 보냅니다 */
export function requestAppLinkSms({ platformId, mobile, agreeYn, botToken }) {
  return http.post(`${BASE}/sms`, { platformId, mobile, agreeYn, botToken });
}

/** 3.3 플랫폼 로고 이미지 주소 (logoYn = 'Y' 일 때만 사용) */
export function logoImageUrl(platformId) {
  return `${API_BASE_URL}${BASE}/logo?platformId=${encodeURIComponent(platformId)}`;
}

/** 3.3 플랫폼 QR 이미지 주소 (qrYn = 'Y' 일 때만 사용) */
export function qrImageUrl(platformId) {
  return `${API_BASE_URL}${BASE}/qr?platformId=${encodeURIComponent(platformId)}`;
}
