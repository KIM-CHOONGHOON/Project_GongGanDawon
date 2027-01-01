// I_Dawon_HOM_PLT_DTL_010100 (플랫폼 상세) — 이 화면의 API
import { http } from './http';
import type { PlatformItem, VideoItem } from '../components/Platform';

export type PlatformDetail = { platform: PlatformItem & { descCn: string | null; playStoreUrl: string | null; webUrl: string | null }; videos: VideoItem[]; others: { platformId: string; platformNm: string }[] };
export const fetchPlatform = (platformId: string) => http.get<PlatformDetail>('/hom/plt/dtl/010100', { platformId });
