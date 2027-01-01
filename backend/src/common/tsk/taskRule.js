// 일정·업무 규칙 — 공통 인프라 (DB 없는 순수 함수, 2027-01-01 D-63, docs/Design/08_TEAM_SCHEDULE.md §2·§3)

const DT_RE = /^(\d{4})-(\d{2})-(\d{2}) ([01]\d|2[0-3]):([0-5]\d)(?::([0-5]\d))?$/;

/** 'YYYY-MM-DD' 가 실제로 있는 날짜인지 */
export function isDate(v) {
  if (typeof v !== 'string' || !/^20\d{2}-\d{2}-\d{2}$/.test(v)) return false;
  const d = new Date(`${v}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
}

/** 'YYYY-MM-DD HH:mm(:ss)' → 'YYYY-MM-DD HH:mm:ss', 올바르지 않으면 null */
export function toDt(v) {
  const m = DT_RE.exec(typeof v === 'string' ? v.replace('T', ' ') : '');
  if (!m || !isDate(`${m[1]}-${m[2]}-${m[3]}`)) return null;
  return `${m[1]}-${m[2]}-${m[3]} ${m[4]}:${m[5]}:${m[6] ?? '00'}`;
}

/**
 * 업무 전체 상태 — 담당자(없으면 참석자) 기준. 대화방을 나간 사람은 빼고, 셀 사람이 없으면 null(그대로 둠)
 * @param {{ taskMbrRoleCd: string, taskStsCd: string, leftYn?: string }[]} members
 */
export function calcTaskSts(members) {
  const here = members.filter((m) => m.leftYn !== 'Y');
  const assignees = here.filter((m) => m.taskMbrRoleCd === 'ASSIGNEE');
  const pool = (assignees.length ? assignees : here).map((m) => m.taskStsCd);
  if (!pool.length) return null;
  if (pool.includes('INCOMPLETE')) return 'INCOMPLETE';
  if (pool.includes('DELAYED')) return 'DELAYED';
  return pool.every((s) => s === 'DONE') ? 'DONE' : 'PENDING';
}

const addDays = (date, n) => {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

/** 달력 조회 범위 (일요일 시작) — MONTH 는 앞뒤 주 포함, WEEK 7일, DAY 1일 */
export function calendarRange(viewCd, baseDt) {
  const dow = (date) => new Date(`${date}T00:00:00Z`).getUTCDay();
  if (viewCd === 'DAY') return { fromDt: baseDt, toDt: baseDt };
  if (viewCd === 'WEEK') {
    const fromDt = addDays(baseDt, -dow(baseDt));
    return { fromDt, toDt: addDays(fromDt, 6) };
  }
  const first = `${baseDt.slice(0, 7)}-01`;
  const last = addDays(`${addDays(first, 31).slice(0, 7)}-01`, -1);
  return { fromDt: addDays(first, -dow(first)), toDt: addDays(last, 6 - dow(last)) };
}
