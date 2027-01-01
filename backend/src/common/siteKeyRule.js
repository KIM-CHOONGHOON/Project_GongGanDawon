// 사이트 키 규칙 — 공통 인프라, DB 없는 순수 함수 (2027-01-01, D-66)
const DAY_MS = 86400 * 1000;
const ALERT_AT = [30, 7, 1]; // 만료 며칠 전에 알릴지 (여기에 키마다 정한 시작 일수를 더함)
// 뒤 4자리도 보여 주지 않는 종류 — 비밀번호는 짧아서 일부만으로도 단서가 되고, 인증서·SSH 키는 끝이 모두 같은 글자
const NO_TAIL = new Set(['LOGIN_ACCOUNT', 'CERT', 'SSH_KEY']);

/** 목록에 보일 뒤 4자리 — 짧은 값(12자 미만)은 남기지 않음 */
export function secretTail(keyTypeCd, secret) {
  const s = String(secret ?? '').trim();
  const tail = s.slice(-4);
  return !NO_TAIL.has(keyTypeCd) && s.length >= 12 && /^[\x21-\x7e]{4}$/.test(tail) ? tail : null;
}

/**
 * 지금 보낼 만료 알림 — null 없음 / 0 만료됨 / n 은 남은 일수(올림)
 * 서버가 꺼져 있던 날이 있어도 지나간 기준일을 한 번만 알립니다.
 * @param {{ expireAt: number, alertDays: number, lastAlertAt: number|null, now: number }} v  (밀리초)
 */
export function dueAlert({ expireAt, alertDays, lastAlertAt, now }) {
  if (expireAt <= now) return 0;
  const at = [...new Set([alertDays, ...ALERT_AT])].filter((d) => d <= alertDays).map((d) => expireAt - d * DAY_MS).filter((t) => t <= now);
  if (!at.length || (lastAlertAt !== null && lastAlertAt >= Math.max(...at))) return null;
  return Math.ceil((expireAt - now) / DAY_MS);
}
