// 요청 한도 — 공통 인프라 (PROJECT_GUIDE.md §3, 공개 API·검색 요청 한도)
// 2026-12-23 작성: 서버 메모리에서 IP별 횟수를 셉니다(서버 1대 전제). 서버를 여러 대로 늘리면 공유 저장소로 바꿉니다.
// IP 원문은 메모리에서만 쓰고 로그에 남기지 않습니다.
import { AppError, CODE } from './response.js';

const buckets = new Map(); // key → { count, resetAt }

setInterval(() => {
  const now = Date.now();
  for (const [key, b] of buckets) if (b.resetAt <= now) buckets.delete(key);
}, 60 * 1000).unref();

/**
 * Express 미들웨어 — 같은 이름(name) 안에서 IP별 windowMs 동안 limit 회까지 허용
 * by: 'user' 면 IP 대신 로그인한 회원별로 셉니다 — requireAuth 뒤에 씀 (2027-01-01, D-64)
 * @param {{ name: string, limit: number, windowMs: number, message?: string, by?: 'ip'|'user' }} opt
 */
export function rateLimit({ name, limit, windowMs, message, by = 'ip' }) {
  return (req, res, next) => {
    const key = `${name}:${by === 'user' && req.auth ? req.auth.userId : req.ip}`;
    const now = Date.now();
    let b = buckets.get(key);
    if (!b || b.resetAt <= now) {
      b = { count: 0, resetAt: now + windowMs };
      buckets.set(key, b);
    }
    b.count += 1;
    if (b.count > limit) {
      res.set('Retry-After', String(Math.ceil((b.resetAt - now) / 1000)));
      return next(new AppError(CODE.BAD_REQUEST, message || '요청이 많습니다. 잠시 후 다시 시도해 주세요.', {
        detailCd: 'RATE_LIMIT',
      }));
    }
    return next();
  };
}
