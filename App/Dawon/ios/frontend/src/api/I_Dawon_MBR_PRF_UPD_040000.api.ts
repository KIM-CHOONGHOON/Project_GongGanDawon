// I_Dawon_MBR_PRF_UPD_040000 (회원 정보·사업자 정보) — 이 화면의 API
import { http } from './http';

const BASE = '/mbr/prf/upd/040000';
export type BizForm = { bizRegNo: string; ceoNm: string; bizAddr: string; bizAddrDtl: string; bizCondNm: string; bizItemNm: string };
export type MyInfo = { [K in keyof BizForm]: string | null } & {
  userNm: string; nickNm: string | null; emailMasked: string; mobileMasked: string | null; userBizTypeCd: string; bizVerifyStsCd: 'WAIT' | 'VERIFIED' | 'REJECTED' | null; bizVerifyStsNm: string | null;
  bizFile: { orgNm: string; ext: string } | null; aiExtractYn: 'Y' | 'N'; bizTypes: { dtlCd: string; dtlNm: string }[];
};
export type Uploaded = { bizFile: { orgNm: string; ext: string }; extract: { status: string; fields?: { [K in keyof BizForm]?: string | null } } };
export const fetchMyInfo = () => http.get<MyInfo>(BASE);
export const saveMyInfo = (v: Partial<BizForm> & { nickNm: string | null; userBizTypeCd: string }) => http.put<MyInfo & { waitYn: 'Y' | 'N' }>(BASE, v);
export const uploadBizFile = (form: FormData) => http.upload<Uploaded>(`${BASE}/file`, {}, form);
export const bizFileSource = () => http.fileSource(`${BASE}/file`, {});
