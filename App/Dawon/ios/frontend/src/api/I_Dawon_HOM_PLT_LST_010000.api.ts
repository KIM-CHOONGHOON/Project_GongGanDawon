// I_Dawon_HOM_PLT_LST_010000 (공간다원 홈) — 이 화면의 API
import { http } from './http';
import type { HomeNotice } from '../components/HomeNotices';
import type { PlatformItem, VideoItem } from '../components/Platform';

export type Home = { platforms: (PlatformItem & { videoCnt: number })[]; videos: (VideoItem & { platformId: string })[]; notices: HomeNotice[] };
export const fetchHome = () => http.get<Home>('/hom/plt/lst/010000');
