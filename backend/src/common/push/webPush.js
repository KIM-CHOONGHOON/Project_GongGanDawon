// 웹 푸시 발송 어댑터 — 공통 인프라 (2026-12-27, D-49)
// 키: VAPID_PUBLIC_KEY·VAPID_PRIVATE_KEY·VAPID_SUBJECT(.env). 없으면 보내지 않고 NOT_CONFIGURED.
// 구독 주소는 알려진 푸시 서비스만 허용합니다(다른 서버로 요청을 보내게 하는 것을 막음). 구독 정보·내용은 로그에 남기지 않습니다.
import * as webpush from 'web-push';

const HOSTS = [/^fcm\.googleapis\.com$/, /\.push\.services\.mozilla\.com$/, /\.notify\.windows\.com$/, /\.push\.apple\.com$/];

export const isPushReady = () => Boolean(process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY && process.env.VAPID_SUBJECT);
export const pushPublicKey = () => (isPushReady() ? process.env.VAPID_PUBLIC_KEY : null);

/** 브라우저 구독 정보 확인 → 저장할 JSON 글자. 올바르지 않으면 null */
export function serializeSubscription(sub) {
  try {
    const url = new URL(sub.endpoint);
    const { p256dh, auth } = sub.keys;
    if (url.protocol !== 'https:' || (url.port && url.port !== '443') || url.username || !HOSTS.some((re) => re.test(url.hostname))) return null;
    if (!/^[\w-]{80,100}=*$/.test(p256dh) || !/^[\w-]{20,30}=*$/.test(auth)) return null;
    const text = JSON.stringify({ endpoint: url.href, keys: { p256dh, auth } });
    return text.length <= 1000 ? text : null;
  } catch {
    return null;
  }
}

/** @returns {Promise<{ ok: boolean, reason: null|'NOT_CONFIGURED'|'GONE'|'PROVIDER' }>} GONE = 구독이 끝나 지워야 함 */
export async function sendPush(token, { title, body, url }) {
  if (!isPushReady()) return { ok: false, reason: 'NOT_CONFIGURED' };
  let sub;
  try { sub = JSON.parse(token); } catch { return { ok: false, reason: 'GONE' }; }
  if (!serializeSubscription(sub)) return { ok: false, reason: 'GONE' };
  try {
    const req = await webpush.generateRequestDetails(sub, JSON.stringify({ title, body, url }), {
      TTL: 6 * 3600,
      urgency: 'high',
      vapidDetails: { subject: process.env.VAPID_SUBJECT, publicKey: process.env.VAPID_PUBLIC_KEY, privateKey: process.env.VAPID_PRIVATE_KEY },
    });
    const headers = Object.fromEntries(Object.entries(req.headers).filter(([k]) => k.toLowerCase() !== 'content-length').map(([k, v]) => [k, String(v)]));
    const res = await fetch(req.endpoint, { method: 'POST', headers, body: req.body, redirect: 'error', signal: AbortSignal.timeout(10000) });
    if (res.ok) return { ok: true, reason: null };
    if (res.status === 404 || res.status === 410) return { ok: false, reason: 'GONE' };
    console.warn(`[PUSH] 발송 실패: HTTP ${res.status}`);
  } catch (err) {
    console.warn(`[PUSH] 발송 실패: ${err?.name}`);
  }
  return { ok: false, reason: 'PROVIDER' };
}
