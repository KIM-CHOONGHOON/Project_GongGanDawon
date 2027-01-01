// 일정 날짜 계산 — 화면 없이 시험할 수 있는 순수 함수. 날짜·시각은 모두 한국 시각 글자('YYYY-MM-DD HH:mm:ss')로 다룹니다.
export type TaskTime = { startDt: string | null; dueDt: string; changedDueDt?: string | null; allDayYn: string; taskStsCd?: string };
export const WEEK = ['일', '월', '화', '수', '목', '금', '토'];
const iso = (d: Date) => d.toISOString().slice(0, 10);
export const todayKst = (now = Date.now()) => iso(new Date(now + 9 * 3600_000));
export function addDays(date: string, n: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return iso(d);
}
export const dow = (date: string) => new Date(`${date.slice(0, 10)}T00:00:00Z`).getUTCDay();
/** 달 옮기기 — 31일에서 옮겨도 그 달 안에 머묾 */
export function addMonths(date: string, n: number): string {
  const y = Number(date.slice(0, 4));
  const m = Number(date.slice(5, 7)) - 1 + n;
  const last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  return iso(new Date(Date.UTC(y, m, Math.min(Number(date.slice(8, 10)), last))));
}
/** 달력 칸 — 일요일부터, 그 달이 걸친 주만 (서버 calendarRange 와 같음) */
export function monthDays(date: string): string[] {
  const first = `${date.slice(0, 7)}-01`;
  const from = addDays(first, -dow(first));
  const last = addDays(addMonths(first, 1), -1);
  const out: string[] = [];
  for (let d = from; d <= addDays(last, 6 - dow(last)); d = addDays(d, 1)) out.push(d);
  return out;
}
export const weekDays = (date: string) => Array.from({ length: 7 }, (_, i) => addDays(date, i - dow(date)));
export const dayText = (d: string) => `${Number(d.slice(5, 7))}월 ${Number(d.slice(8, 10))}일 ${WEEK[dow(d)]}요일`;

export const endOf = (t: TaskTime) => t.changedDueDt ?? t.dueDt;
export const startOf = (t: TaskTime) => t.startDt ?? t.dueDt;
export const onDay = (t: TaskTime, d: string) => startOf(t).slice(0, 10) <= d && endOf(t).slice(0, 10) >= d;
/** 시간표에 그릴 일정 — 하루 안에서 시각이 정해진 것만 */
export const isTimed = (t: TaskTime) => t.allDayYn === 'N' && startOf(t).slice(0, 10) === endOf(t).slice(0, 10);
export const minutes = (dt: string) => Number(dt.slice(11, 13)) * 60 + Number(dt.slice(14, 16));
/** 끝나지 않았고 마감까지 24시간이 남지 않음 */
export function isSoon(t: TaskTime, now = Date.now()): boolean {
  const left = Date.parse(`${endOf(t).slice(0, 10)}T${endOf(t).slice(11, 16)}:00+09:00`) - now;
  return t.taskStsCd === 'PENDING' && left > 0 && left <= 86400_000;
}
/** 목록의 시각 — 그날 시작하면 시작 시각, 이어지는 날이면 '계속' */
export function timeOn(t: TaskTime, d: string): string {
  if (t.allDayYn === 'Y') return '종일';
  const hm = (dt: string) => dt.slice(11, 16);
  if (startOf(t).slice(0, 10) === d) return t.startDt ? hm(t.startDt) : `${hm(endOf(t))} 마감`;
  return endOf(t).slice(0, 10) === d ? `${hm(endOf(t))} 마감` : '계속';
}

export type Block<T> = { task: T; top: number; height: number; lane: number; lanes: number };
/** 겹치는 일정을 옆 칸으로 나눔 (분 단위) */
export function layoutDay<T extends TaskTime>(tasks: T[]): Block<T>[] {
  const items: Block<T>[] = tasks.map((t) => {
    const end = minutes(endOf(t));
    const start = t.startDt ? minutes(t.startDt) : Math.max(0, end - 30); // 마감만 있으면 마감 전 30분
    return { task: t, top: start, height: Math.max(30, end - start), lane: 0, lanes: 1 };
  }).sort((a, b) => a.top - b.top || b.height - a.height);
  let group: Block<T>[] = [];
  let groupEnd = -1;
  const close = () => { const lanes = Math.max(0, ...group.map((g) => g.lane + 1)); group.forEach((g) => { g.lanes = lanes; }); group = []; };
  items.forEach((it) => {
    if (it.top >= groupEnd) close();
    const used = new Set(group.filter((g) => g.top + g.height > it.top).map((g) => g.lane));
    while (used.has(it.lane)) it.lane += 1;
    group.push(it);
    groupEnd = Math.max(groupEnd, it.top + it.height);
  });
  close();
  return items;
}

/** 시작을 옮기면 걸리는 시간을 그대로 두고 마감도 함께 옮김 */
export function moveDue(oldStart: string, newStart: string, due: string): string {
  const ms = (v: string) => Date.parse(`${v.slice(0, 10)}T${v.slice(11, 16) || '00:00'}:00Z`);
  const d = new Date(ms(due) + ms(newStart) - ms(oldStart)).toISOString();
  return due.length > 10 ? `${d.slice(0, 10)} ${d.slice(11, 16)}` : d.slice(0, 10);
}
