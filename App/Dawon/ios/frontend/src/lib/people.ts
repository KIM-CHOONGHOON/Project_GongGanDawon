// 이름·날짜 표시 — 화면 없이 시험할 수 있는 순수 함수
export const dayOf = (v: string | null | undefined) => (v ? `${Number(v.slice(5, 7))}월 ${Number(v.slice(8, 10))}일` : '');
/** 대화 목록 시각 — 오늘은 시각, 어제, 올해는 월일, 그 전은 연.월.일 */
export function listTime(v: string | null | undefined, now = Date.now()): string {
  if (!v) return '';
  const kst = (back: number) => new Date(now + 9 * 3600_000 - back * 86400_000).toISOString().slice(0, 10); // 서버 시각이 한국 시각이라 기기 시간대를 쓰지 않음
  const d = v.slice(0, 10);
  if (d === kst(0)) return clock(v);
  if (d === kst(1)) return '어제';
  return d.slice(0, 4) === kst(0).slice(0, 4) ? dayOf(v) : d.replaceAll('-', '.');
}
export function clock(v: string): string {
  const h = Number(v.slice(11, 13));
  return `${h < 12 ? '오전' : '오후'} ${h % 12 || 12}:${v.slice(14, 16)}`;
}
export function dateLabel(v: string): string {
  const d = new Date(Number(v.slice(0, 4)), Number(v.slice(5, 7)) - 1, Number(v.slice(8, 10)));
  return `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일 ${'일월화수목금토'[d.getDay()]}요일`;
}
/** 이름 찾기 — 띄어쓰기와 대소문자를 무시 */
export const has = (text: string | null | undefined, q: string) => (text ?? '').replace(/\s/g, '').toLowerCase().includes(q.replace(/\s/g, '').toLowerCase());
export const count = (s: string) => [...s].length;
/** 일정 기간 — 종일이면 시각을 뺌 */
export function period(start: string | null, due: string | null, allDayYn: string): string {
  const one = (v: string) => (allDayYn === 'Y' ? dayOf(v) : `${dayOf(v)} ${clock(v)}`);
  if (!start || !due) return due ? `${one(due)}까지` : start ? one(start) : '';
  if (start.slice(0, 10) === due.slice(0, 10)) return allDayYn === 'Y' ? dayOf(start) : start === due ? one(start) : `${one(start)} ~ ${clock(due)}`;
  return `${one(start)} ~ ${one(due)}`;
}
