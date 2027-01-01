// 공간다원 안드로이드 앱 서버 시작점 (2027-01-01, D-72)
// 서버는 하나입니다. backend/src/app.js 가 켜질 때 이 파일을 읽어 router 폴더의 Route_A_*.js 를 자동으로 붙입니다.
import { fileURLToPath } from 'node:url';

export const channel = 'ANDROID';
export const routerDir = fileURLToPath(new URL('../router', import.meta.url));
