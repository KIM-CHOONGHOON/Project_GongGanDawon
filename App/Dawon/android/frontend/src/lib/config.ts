import { Platform } from 'react-native';

/** 이 앱의 채널 — 서버 주소와 소켓 접속에 씀 */
export const CHANNEL = 'ANDROID';
export const API_ROOT = '/api/android/dawon';

// 가상 휴대전화에서 이 PC 는 10.0.2.2. 배포한 앱은 HTTPS 주소만 씁니다.
const DEV_URL = Platform.OS === 'web' ? 'http://127.0.0.1:4000' : 'http://10.0.2.2:4000';
export const API_URL = (process.env.EXPO_PUBLIC_API_URL || (__DEV__ ? DEV_URL : 'https://api.gonggandawon.kr')).replace(/\/$/, '');
/** 초대·친구 링크 주소 — 앱이 없으면 웹에서 가입 */
export const SITE_URL = 'https://gonggandawon.kr';
