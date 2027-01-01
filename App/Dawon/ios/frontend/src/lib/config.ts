/** 이 앱의 채널 — 서버 주소와 소켓 접속에 씀 */
export const CHANNEL = 'IOS';
export const API_ROOT = '/api/ios/dawon';

// 맥의 시뮬레이터는 맥 자신의 주소를 씀. 실제 아이폰으로 개발할 때는 EXPO_PUBLIC_API_URL 에 서버 주소를 적음. 배포한 앱은 HTTPS 주소만 씁니다.
const DEV_URL = 'http://127.0.0.1:4000';
export const API_URL = (process.env.EXPO_PUBLIC_API_URL || (__DEV__ ? DEV_URL : 'https://api.gonggandawon.kr')).replace(/\/$/, '');
/** 초대·친구 링크 주소 — 앱이 없으면 웹에서 가입 */
export const SITE_URL = 'https://gonggandawon.kr';
