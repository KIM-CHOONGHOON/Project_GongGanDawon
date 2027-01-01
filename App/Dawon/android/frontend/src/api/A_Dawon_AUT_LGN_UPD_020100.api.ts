// A_Dawon_AUT_LGN_UPD_020100 (이메일 찾기·비밀번호 변경) — 이 화면의 API
import { http } from './http';
import type { DeviceInfo } from '../lib/device';
import type { SentCode } from '../components/MobileVerify';

const BASE = '/aut/lgn/upd/020100';
export type PurposeCd = 'FIND_EMAIL' | 'RESET_PWD' | 'CHANGE_MOBILE';

export const sendCode = (purposeCd: PurposeCd, mobileNo: string) => http.post<SentCode>(`${BASE}/sms`, { purposeCd, mobileNo });
export const verifyCode = (purposeCd: PurposeCd, smsAuthId: string, code: string) => http.post<{ verifyToken: string }>(`${BASE}/sms/verify`, { purposeCd, smsAuthId, code });
export const findEmail = (verifyToken: string) => http.post<{ emailMasked: string }>(`${BASE}/find-email`, { verifyToken });
export const resetPassword = (b: { verifyToken: string; email: string; newPassword: string; device: DeviceInfo }) => http.put<object>(`${BASE}/reset`, b);
export const changePassword = (b: { currentPassword: string; newPassword: string }) => http.put<{ revokedCnt: number }>(BASE, b);
export const changeMobile = (b: { verifyToken: string; mobileNo: string; currentPassword: string }) => http.put<{ mobileMasked: string }>(`${BASE}/mobile`, b);
