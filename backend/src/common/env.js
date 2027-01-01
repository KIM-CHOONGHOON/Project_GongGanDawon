// 환경 변수 로드 — 공통 인프라
// backend/.env 를 한 번만 읽습니다. 비밀 값은 이 파일·로그에 적지 않고 process.env 로만 씁니다.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const backendDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
dotenv.config({ path: path.join(backendDir, '.env'), quiet: true });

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
  storageRoot: process.env.STORAGE_ROOT || '',
  termsDraftVisible: process.env.TERMS_DRAFT_VISIBLE === 'true', // 약관 초안 보이기 — 개발 PC 전용 (D-61)
  homSmsEnabled: process.env.HOM_SMS_ENABLED === 'true',
};
