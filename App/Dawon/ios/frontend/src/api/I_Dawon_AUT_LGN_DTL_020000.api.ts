// I_Dawon_AUT_LGN_DTL_020000 (로그인) — 이 화면의 API. 토큰 갱신은 공통 http.ts 가 부릅니다.
import { http, type Session } from './http';
import type { DeviceInfo } from '../lib/device';

const BASE = '/aut/lgn/dtl/020000';
export type LimitSession = { sessionId: string; deviceNm: string | null; osNm: string | null; lastUseDt: string };
export type DeviceLimit = { deviceTypeCd: string; limitCnt: number; sessions: LimitSession[] };

export const login = (b: { email: string; password: string; device: DeviceInfo; revokeSessionId?: string | null }) => http.post<Session>(BASE, b);
export const logout = () => http.post<object>(`${BASE}/logout`);
