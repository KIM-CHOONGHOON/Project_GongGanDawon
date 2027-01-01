// W_Dawon_HOM_PLT_DTL_510100 (플랫폼 영상 관리) — 이 화면의 API 호출만 둡니다.
// 거래별 MD: docs/Web/Dawon/W_Dawon_HOM_PLT_DTL_510100 (플랫폼 영상 관리).md §3
import { http } from './http.js';

const BASE = '/api/web/admin/dawon/hom/plt/dtl/510100';

/** 3.1 플랫폼과 영상 목록 */
export const getVideos = (platformId, options = {}) => http.get(BASE, { ...options, query: { platformId } });
/** 3.2 등록 — youtube: 주소 또는 영상 ID */
export const createVideo = (body) => http.post(BASE, body);
/** 3.3 수정 */
export const updateVideo = (body) => http.put(BASE, body);
/** 3.4 순서 */
export const sortVideos = (platformId, videoIds) => http.put(`${BASE}/sort`, { platformId, videoIds });
/** 3.5 삭제 */
export const deleteVideo = (videoId, modDt) => http.put(`${BASE}/delete`, { videoId, modDt });
