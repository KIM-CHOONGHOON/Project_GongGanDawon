// I_Dawon_MBR_INV_LST_020100 (받은 초대·소속 수락) — 이 화면의 API
import { http } from './http';

const BASE = '/mbr/inv/lst/020100';
export type Received = { refTypeCd: 'GROUP'; refId: string; refNm: string; roleCd: string; joinStsCd: string; reqUserNm: string | null; reqDt: string; acceptDt: string | null };

export const fetchReceived = (tabCd: 'PENDING' | 'DONE') => http.get<{ list: Received[] }>(BASE, { tabCd });
export const decideReceived = (refId: string, actionCd: 'ACCEPT' | 'REJECT') => http.put<object>(BASE, { refTypeCd: 'GROUP', refId, actionCd });
