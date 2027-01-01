// I_Dawon_AUT_DEV_LST_030000 (로그인 기기 관리) — 이 화면의 API
import { http } from './http';

const BASE = '/aut/dev/lst/030000';
export type DeviceSession = {
  sessionId: string; deviceTypeCd: string; deviceTypeNm: string; deviceNm: string | null; osNm: string | null; loginDt: string; lastUseDt: string;
  sessionStsCd: string; sessionStsNm: string; endDt: string | null; endReason: string | null; ipMasked: string | null; currentYn: 'Y' | 'N';
};
export type PwdHist = { chgDt: string; pwdChgTypeCd: string; pwdChgTypeNm: string; deviceNm: string | null; osNm: string | null; ipMasked: string | null };
export type Devices = { sessions: DeviceSession[]; limits: { deviceTypeCd: string; deviceTypeNm: string; limitCnt: number; useCnt: number }[]; pwdHists: PwdHist[] };

export const fetchDevices = () => http.get<Devices>(BASE);
export const logoutDevices = (sessionIds: string[]) => http.put<{ revokedCnt: number }>(`${BASE}/logout`, { sessionIds });
