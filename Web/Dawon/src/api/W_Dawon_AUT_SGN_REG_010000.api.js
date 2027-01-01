// W_Dawon_AUT_SGN_REG_010000 (회원 가입) — 이 화면의 API 호출만 둡니다.
// 거래별 MD: docs/Web/Dawon/W_Dawon_AUT_SGN_REG_010000 (회원 가입).md §3
// 이메일·휴대전화·비밀번호·인증번호·인증 토큰은 요청 본문으로만 보냅니다(URL·로그 금지).
import { http } from './http.js';

const BASE = '/api/web/dawon/aut/sgn/reg/010000';

/** 3.1 인증번호 발송 — { smsAuthId, expireSec, resendAfterSec } */
export function sendSmsCode({ mobileNo }) {
  return http.post(`${BASE}/sms`, { purposeCd: 'JOIN', mobileNo });
}

/** 3.2 인증번호 확인 — { verifyToken, expireSec } */
export function verifySmsCode({ smsAuthId, code }) {
  return http.post(`${BASE}/sms/verify`, { smsAuthId, code });
}

/** 3.3 이메일 중복 확인 — { availableYn } */
export function checkEmail({ email }) {
  return http.post(`${BASE}/check`, { email });
}

/** 3.4 초대 코드 확인 — { inviteTypeCd, inviterNm, expireDt } */
export function fetchInvite({ inviteCd, signal }) {
  return http.get(`${BASE}/invite`, { query: { inviteCd }, signal });
}

/** 3.6 지금 동의받는 약관 버전 — { joinOpenYn, terms[{ agreeTypeCd, agreeVer, draftYn }] } */
export function fetchTerms({ signal } = {}) {
  return http.get(`${BASE}/terms`, { signal });
}

/** 3.7 약관 본문 — { agreeVer, draftYn, effectDt, html } */
export function fetchTermsView({ agreeTypeCd, signal }) {
  return http.get(`${BASE}/terms/view`, { query: { agreeTypeCd }, signal });
}

/** 3.5 가입 — { accessToken, user{ userNm, friendCd }, friendYn } (WEB은 Refresh 토큰을 HttpOnly 쿠키로 받음). 요청에 mobileNo 포함(2026-12-23) */
export function join(payload) {
  return http.post(BASE, payload);
}
