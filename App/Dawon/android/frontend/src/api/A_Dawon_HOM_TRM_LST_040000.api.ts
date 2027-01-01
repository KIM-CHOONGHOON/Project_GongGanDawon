// A_Dawon_HOM_TRM_LST_040000 (약관 조회) — 이 화면의 API
import { http } from './http';

const BASE = '/hom/trm/lst/040000';
export type TermsVer = { termsVer: string; statusCd: string; effectDt: string | null };
export type TermsType = { termsTypeCd: string; termsTypeNm: string; versions: TermsVer[] };

export const fetchList = () => http.get<{ types: TermsType[] }>(BASE);
export const fetchView = (termsTypeCd: string, termsVer: string) => http.get<TermsVer & { termsTypeCd: string; html: string }>(`${BASE}/view`, { termsTypeCd, termsVer });
