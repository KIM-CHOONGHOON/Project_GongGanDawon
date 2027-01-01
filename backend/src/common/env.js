// 환경 변수 로드 — 공통 인프라
// backend/.env 를 한 번만 읽습니다. 비밀 값은 이 파일·로그에 적지 않고 process.env 로만 씁니다.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

// 서버 PC 의 시간대와 관계없이 한국 시간으로 계산 (배치 실행 시각 등, 2027-01-01 D-71)
process.env.TZ = 'Asia/Seoul';

const backendDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
// 운영은 버전 폴더 밖의 설정 파일을 씀 (GDW_ENV_FILE, 배포해도 그대로 유지)
dotenv.config({ path: process.env.GDW_ENV_FILE || path.join(backendDir, '.env'), quiet: true });

/** 필수 값이 비어 있으면 서버 시작 시 바로 알립니다 (값 자체는 출력하지 않음) */
export function requireEnv(name) {
  const value = process.env[name];
  if (value === undefined || value === '') {
    throw new Error(`환경 변수 ${name} 이(가) 설정되지 않았습니다 (backend/.env).`);
  }
  return value;
}

export const env = {
  port: Number(process.env.PORT || 4000),
  corsOrigins: (process.env.CORS_ORIGIN || '')
    .split(',')
    .map((v) => v.trim())
    .filter(Boolean),
  // 앞단 프록시의 X-Forwarded-For 를 믿을 범위 — 쉼표로 이은 IP·CIDR 또는 loopback (기본, 2027-01-01 D-69)
  trustProxy: (process.env.TRUST_PROXY || 'loopback').split(',').map((v) => v.trim()).filter(Boolean),
  webDist: process.env.WEB_DIST || '', // 빌드한 화면 폴더 — 운영에서 서버가 화면도 함께 제공 (D-71)
  storageRoot: process.env.STORAGE_ROOT || '',
  termsDraftVisible: process.env.TERMS_DRAFT_VISIBLE === 'true', // 약관 초안 보이기 — 개발 PC 전용 (D-61)
  homSmsEnabled: process.env.HOM_SMS_ENABLED === 'true',
};
