// W_Dawon_AUT_LGN_UPD_020100 (이메일 찾기·비밀번호 변경) — 이 화면의 API 호출만 둡니다.
// 거래별 MD: docs/Web/Dawon/W_Dawon_AUT_LGN_UPD_020100 (이메일 찾기·비밀번호 변경).md §3
// 이메일·휴대전화·비밀번호·인증번호·인증 토큰은 요청 본문으로만 보냅니다(URL·로그 금지).
import { http } from './http.js';

const BASE = '/api/web/dawon/aut/lgn/upd/020100';

/** 3.1 인증번호 발송 — { smsAuthId, expireSec, resendAfterSec } */
export const sendSmsCode = ({ purposeCd, mobileNo }) => http.post(`${BASE}/sms`, { purposeCd, mobileNo });

/** 3.2 인증번호 확인 — { verifyToken, expireSec } */
export const verifySmsCode = ({ purposeCd, smsAuthId, code }) => http.post(`${BASE}/sms/verify`, { purposeCd, smsAuthId, code });

/** 3.3 이메일 찾기 — { emailMasked } */
export const findEmail = ({ verifyToken }) => http.post(`${BASE}/find-email`, { verifyToken });

/** 3.4 비밀번호 재설정 — { verifyToken, email, newPassword, device } */
export const resetPassword = (payload) => http.put(`${BASE}/reset`, payload);

/** 3.5 비밀번호 변경 — { revokedCnt } */
export const changePassword = ({ currentPassword, newPassword }) => http.put(BASE, { currentPassword, newPassword });

/** 3.6 휴대전화 변경 — { mobileMasked } */
export const changeMobile = ({ verifyToken, mobileNo, currentPassword }) => http.put(`${BASE}/mobile`, { verifyToken, mobileNo, currentPassword });
