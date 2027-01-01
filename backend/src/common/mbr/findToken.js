// 회원 찾기 확인 토큰 — 공통 인프라 (2027-01-01, D-64)
// 회원번호는 차례로 늘어나는 숫자라 그대로 주고받으면 남의 번호를 넣어 회원 이름을 모을 수 있습니다.
// 번호·이메일·친구 코드로 직접 찾은 회원만, 찾은 사람이, 10분 안에 쓸 수 있게 암호문으로 건넵니다.
import { decrypt, encrypt } from '../crypto.js';

const TTL_MS = 10 * 60 * 1000;

/** useCd: 쓰는 곳('FRIEND' | 'GROUP'), srcCd: 찾은 방법(PHONE | EMAIL | CODE) */
export function issueFindToken({ useCd, byUserId, targetUserId, srcCd }) {
  return encrypt(JSON.stringify({ k: 'FIND', u: useCd, b: byUserId, t: targetUserId, s: srcCd, e: Date.now() + TTL_MS }));
}

/** → { targetUserId, srcCd }, 위조·만료·다른 회원의 토큰이면 null */
export function readFindToken(token, { useCd, byUserId }) {
  try {
    const v = JSON.parse(decrypt(token));
    if (v.k !== 'FIND' || v.u !== useCd || v.b !== byUserId || !(v.e > Date.now())) return null;
    return { targetUserId: v.t, srcCd: v.s };
  } catch {
    return null;
  }
}
