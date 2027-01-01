// 서버 보안 설정 — 공통 인프라 (2027-01-01, D-69)
// 이 서버는 API·이미지·파일만 내려 주므로 어떤 응답도 다른 사이트 안에 끼워 넣거나 스크립트로 실행할 수 없게 합니다.
// 화면(HTML)을 내려 주는 웹 서버의 설정은 운영 안내서(8-3단계)에서 따로 정합니다.
const PROD = process.env.NODE_ENV === 'production';

/** 모든 응답에 붙는 보안 머리글 */
export function securityHeaders(req, res, next) {
  res.set({
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'",
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Cross-Origin-Resource-Policy': 'same-site', // app. 과 api. 은 같은 사이트
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  });
  if (PROD) res.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  next();
}

const REQUIRED = ['JWT_SECRET', 'USER_DATA_ENC_KEY', 'USER_DATA_HASH_KEY', 'PWD_PEPPER', 'SITE_SECRET_ENC_KEY', 'STORAGE_ROOT', 'CORS_ORIGIN', 'DB_PASSWORD', 'SMS_API_KEY', 'SMS_USER_ID', 'SMS_SENDER_NO'];

/** 운영 환경 변수의 문제 목록 — 값은 넣지 않고 이름만 (DB를 쓰지 않는 순수 함수) */
export function productionProblems(env) {
  const out = REQUIRED.filter((k) => !env[k]).map((k) => `${k} 이(가) 비어 있음`);
  if (env.TERMS_DRAFT_VISIBLE === 'true') out.push('TERMS_DRAFT_VISIBLE 은 운영에서 false 여야 함 (약관 초안이 보임)');
  if (env.SMS_TEST_MODE === 'Y') out.push('SMS_TEST_MODE 는 운영에서 N 이어야 함 (인증 문자가 가지 않음)');
  if (env.JWT_SECRET && env.JWT_SECRET.length < 32) out.push('JWT_SECRET 이 32자보다 짧음');
  if ((env.CORS_ORIGIN || '').split(',').some((o) => o.trim() && !o.trim().startsWith('https://'))) out.push('CORS_ORIGIN 에 https 가 아닌 주소가 있음');
  if (env.DB_USER === 'root') out.push('DB_USER 가 root 임 (이 서비스 전용 계정을 써야 함)');
  return out;
}

/** 운영(NODE_ENV=production)에서 설정이 잘못되어 있으면 서버를 시작하지 않음 */
export function assertProductionEnv() {
  if (!PROD) return;
  const problems = productionProblems(process.env);
  if (problems.length) throw new Error(`운영 설정을 확인해 주세요 (backend/.env)\n - ${problems.join('\n - ')}`);
}
