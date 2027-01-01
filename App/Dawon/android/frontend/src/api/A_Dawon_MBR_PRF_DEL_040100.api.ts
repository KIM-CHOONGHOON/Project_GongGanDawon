// A_Dawon_MBR_PRF_DEL_040100 (회원 탈퇴) — 이 화면의 API
import { http } from './http';

const BASE = '/mbr/prf/del/040100';
export type WithdrawInfo = { staffYn: 'Y' | 'N'; groups: { grpNm: string; otherCnt: number }[]; friendCnt: number; roomCnt: number; canYn: 'Y' | 'N'; reasons: { dtlCd: string; dtlNm: string }[] };
export const fetchInfo = () => http.get<WithdrawInfo>(BASE);
export const withdraw = (password: string, reasonCd: string | null) => http.post<object>(BASE, { password, reasonCd, confirmYn: 'Y' });
