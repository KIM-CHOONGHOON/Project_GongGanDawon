// 공간다원 안드로이드 앱 서버 — 이 앱의 router·restAPI·service 가 쓰는 것을 내보냅니다 (2027-01-01, D-72)
export * from '../../../../backend/src/common/appKit.js';

/** 이 앱의 채널 — 화면 권한(TB_PGM_MGMT.CHANNEL_CD)과 소켓 접속에 씀 */
export const CHANNEL = 'ANDROID';

/** 요청 본문 — 객체가 아니면 빈 객체 */
export const bodyOf = (req) => (req.body && typeof req.body === 'object' && !Array.isArray(req.body) ? req.body : {});
/** 글 한 줄 — 비었으면 null, 길면 자름 */
export const textOf = (v, max) => (typeof v === 'string' && v.trim() ? v.trim().slice(0, max) : null);
