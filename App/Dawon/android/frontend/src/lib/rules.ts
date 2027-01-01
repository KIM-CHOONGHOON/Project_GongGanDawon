// 입력 규칙 — 서버와 같은 기준 (서버가 다시 확인합니다). 화면 없이 시험할 수 있는 순수 함수만 둡니다.
export const isEmail = (v: string) => v.length <= 100 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
export const isMobile = (v: string) => /^01[016789]\d{7,8}$/.test(v);
export const onlyDigits = (v: string) => v.replace(/\D/g, '');

/** 01012345678 → 010-1234-5678 (입력하는 동안에도 씀) */
export function formatMobile(v: string): string {
  const d = onlyDigits(v).slice(0, 11);
  if (d.length < 4) return d;
  if (d.length < 8) return `${d.slice(0, 3)}-${d.slice(3)}`;
  return `${d.slice(0, 3)}-${d.slice(3, d.length - 4)}-${d.slice(-4)}`;
}

/** 비밀번호 — 8~64자, 영문·숫자 포함, 이메일·휴대전화와 같으면 안 됨 */
export function isPassword(pw: string, email = '', mobile = ''): boolean {
  if (pw.length < 8 || pw.length > 64 || !/[A-Za-z]/.test(pw) || !/\d/.test(pw)) return false;
  return !(email && pw.toLowerCase() === email.toLowerCase()) && !(mobile && pw === mobile);
}

export function mmss(sec: number): string {
  const s = Math.max(0, sec);
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

/** '2027-01-01 09:05:00' → '1월 1일 오전 9:05' (올해가 아니면 연도 포함) */
export function shortDt(v: string | null | undefined, now = new Date()): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})/.exec(v ?? '');
  if (!m) return '';
  const h = Number(m[4]);
  const y = Number(m[1]) === now.getFullYear() ? '' : `${m[1]}년 `;
  return `${y}${Number(m[2])}월 ${Number(m[3])}일 ${h < 12 ? '오전' : '오후'} ${h % 12 || 12}:${m[5]}`;
}

/** 영상 길이 90 → '1:30' */
export const playTime = (sec: number | null | undefined) => (sec && sec > 0 ? `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}` : '');
/** 사업자등록번호 1234567891 → 123-45-67891 (입력하는 동안에도 씀) */
export function formatBizNo(v: string | null | undefined): string {
  const d = onlyDigits(v ?? '').slice(0, 10);
  return [d.slice(0, 3), d.slice(3, 5), d.slice(5)].filter(Boolean).join('-');
}
/** 사업자등록번호 체크 숫자 (서버와 같은 기준) */
export function isBizNo(v: string): boolean {
  const d = [...onlyDigits(v)].map(Number);
  if (d.length !== 10) return false;
  const sum = [1, 3, 7, 1, 3, 7, 1, 3, 5].reduce((s, w, i) => s + d[i]! * w, 0) + Math.floor((d[8]! * 5) / 10);
  return (10 - (sum % 10)) % 10 === d[9];
}
