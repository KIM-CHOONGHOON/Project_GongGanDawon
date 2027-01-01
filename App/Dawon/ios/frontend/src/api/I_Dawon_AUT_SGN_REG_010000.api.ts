// I_Dawon_AUT_SGN_REG_010000 (회원 가입) — 이 화면의 API
import { http } from './http';
import type { DeviceInfo } from '../lib/device';
import type { SentCode } from '../components/MobileVerify';

const BASE = '/aut/sgn/reg/010000';
export type AgreeTypeCd = 'TERMS' | 'PRIVACY' | 'AGE14' | 'MARKETING';
export type TermsInfo = { joinOpenYn: 'Y' | 'N'; terms: { agreeTypeCd: AgreeTypeCd; agreeVer: string; draftYn: 'Y' | 'N' }[] };
export type TermsView = { agreeTypeCd: AgreeTypeCd; agreeVer: string; draftYn: 'Y' | 'N'; effectDt: string | null; html: string };
export type Invite = { inviteTypeCd: string; inviterNm: string; grpNm: string | null; expireDt: string };
export type JoinBody = {
  verifyToken: string; mobileNo: string; email: string; password: string; userNm: string; device: DeviceInfo;
  agrees: { agreeTypeCd: AgreeTypeCd; agreeVer: string; agreeYn: 'Y' | 'N' }[]; inviteCd: string | null; inviteFriendYn: 'Y' | 'N';
};

export const fetchTerms = () => http.get<TermsInfo>(`${BASE}/terms`);
export const fetchTermsView = (agreeTypeCd: AgreeTypeCd) => http.get<TermsView>(`${BASE}/terms/view`, { agreeTypeCd });
export const sendCode = (mobileNo: string) => http.post<SentCode>(`${BASE}/sms`, { purposeCd: 'JOIN', mobileNo });
export const verifyCode = (smsAuthId: string, code: string) => http.post<{ verifyToken: string }>(`${BASE}/sms/verify`, { smsAuthId, code });
export const checkEmail = (email: string) => http.post<{ availableYn: 'Y' | 'N' }>(`${BASE}/check`, { email });
export const fetchInvite = (inviteCd: string) => http.get<Invite>(`${BASE}/invite`, { inviteCd });
export const join = (b: JoinBody) => http.post<{ accessToken: string; refreshToken: string; user: { userNm: string }; friendYn: 'Y' | 'N' }>(BASE, b);
