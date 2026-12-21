// 공개 API 봇 확인 — 공통 인프라 (Cloudflare Turnstile)
// TURNSTILE_SECRET_KEY 가 없으면 확인하지 못하므로 항상 차단(NOT_CONFIGURED)합니다.

const VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

/**
 * @param {string} token 화면에서 받은 Turnstile 토큰
 * @param {string} [remoteIp]
 * @returns {Promise<{ ok: boolean, reason: string|null }>}
 */
export async function verifyBotToken(token, remoteIp) {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return { ok: false, reason: 'NOT_CONFIGURED' };
  if (!token || typeof token !== 'string') return { ok: false, reason: 'NO_TOKEN' };

  const form = new URLSearchParams({ secret, response: token });
  if (remoteIp) form.append('remoteip', remoteIp);

  try {
    const response = await fetch(VERIFY_URL, {
      method: 'POST',
      body: form,
      signal: AbortSignal.timeout(5000),
    });
    const result = await response.json();
    return result && result.success === true ? { ok: true, reason: null } : { ok: false, reason: 'REJECTED' };
  } catch {
    return { ok: false, reason: 'UNAVAILABLE' };
  }
}
