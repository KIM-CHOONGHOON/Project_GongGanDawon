// 일정 표시 도우미 — 공통 인프라 (2027-01-01, D-63). 시각은 'YYYY-MM-DD HH:mm:ss'(KST) 글자를 그대로 다룹니다.
const DAYS = ['일', '월', '화', '수', '목', '금', '토'];

export const todayKst = () => new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10);
export const dayOfWeek = (date) => new Date(`${date}T00:00:00Z`).getUTCDay();
export function addDays(date, n) {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
/** 1월 5일 (화) */
export const dateText = (dt) => `${Number(dt.slice(5, 7))}월 ${Number(dt.slice(8, 10))}일 (${DAYS[dayOfWeek(dt.slice(0, 10))]})`;
/** 1월 5일 (화) 09:30, 종일이면 날짜만 */
export const dtText = (dt, allDayYn) => (dt ? `${dateText(dt)}${allDayYn === 'Y' ? '' : ` ${dt.slice(11, 16)}`}` : '');
/** 시작 ~ 마감 */
export function periodText({ startDt, dueDt, allDayYn }) {
  if (!startDt) return `${dtText(dueDt, allDayYn)}까지`;
  if (startDt.slice(0, 10) === dueDt.slice(0, 10)) return allDayYn === 'Y' ? `${dateText(dueDt)} 종일` : `${dtText(startDt)} ~ ${dueDt.slice(11, 16)}`;
  return `${dtText(startDt, allDayYn)} ~ ${dtText(dueDt, allDayYn)}`;
}
