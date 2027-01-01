import assert from 'node:assert/strict';
import test from 'node:test';
import { addMonths, dayText, isSoon, isTimed, layoutDay, monthDays, moveDue, onDay, timeOn, todayKst, weekDays } from '../src/lib/task.ts';

const t = (s: string | null, e: string, o: any = {}) => ({ startDt: s && `2027-01-${s}:00`, dueDt: `2027-01-${e}:00`, allDayYn: 'N', taskStsCd: 'PENDING', ...o });
test('달력 칸과 달 옮기기', () => {
  const d = monthDays('2027-01-15');
  assert.deepEqual([d[0], d.at(-1), d.length], ['2026-12-27', '2027-02-06', 42]);
  assert.equal(addMonths('2027-01-31', 1), '2027-02-28');
  assert.equal(addMonths('2027-01-05', -1), '2026-12-05');
  assert.deepEqual([weekDays('2027-01-02')[0], weekDays('2027-01-02')[6]], ['2026-12-27', '2027-01-02']);
  assert.equal(todayKst(Date.parse('2027-01-01T15:30:00Z')), '2027-01-02');
  assert.deepEqual([dayText('2027-01-02'), dayText('2027-01-02 10:00')], ['1월 2일 토요일', '1월 2일 토요일']);
});
test('며칠에 걸친 일정과 시각 글자', () => {
  const x = t('05 09:00', '07 18:00');
  assert.deepEqual(['2027-01-04', '2027-01-05', '2027-01-06', '2027-01-07', '2027-01-08'].map((d) => onDay(x, d)), [false, true, true, true, false]);
  assert.deepEqual(['2027-01-05', '2027-01-06', '2027-01-07'].map((d) => timeOn(x, d)), ['09:00', '계속', '18:00 마감']);
  assert.equal(isTimed(x), false);
  assert.equal(onDay(t('05 09:00', '05 18:00', { changedDueDt: '2027-01-09 10:00:00' }), '2027-01-08'), true); // 미룬 날까지
  assert.equal(timeOn(t(null, '05 18:00'), '2027-01-05'), '18:00 마감');
});
test('겹친 일정은 옆 칸으로', () => {
  const l = layoutDay([t('05 09:00', '05 11:00'), t('05 10:00', '05 12:00'), t('05 11:00', '05 12:00'), t('05 13:00', '05 14:00')]);
  assert.deepEqual(l.map((b) => [b.top / 60, b.lane, b.lanes]), [[9, 0, 2], [10, 1, 2], [11, 0, 2], [13, 0, 1]]);
});
test('곧 마감, 시작을 옮기면 마감도', () => {
  assert.equal(isSoon(t(null, '05 18:00'), Date.parse('2027-01-05T00:00:00+09:00')), true);
  assert.equal(isSoon(t(null, '05 18:00', { taskStsCd: 'DONE' }), Date.parse('2027-01-05T00:00:00+09:00')), false);
  assert.equal(moveDue('2027-01-05 23:00', '2027-01-06 23:30', '2027-01-06 00:30'), '2027-01-07 01:00');
  assert.equal(moveDue('2027-01-05', '2027-01-31', '2027-01-06'), '2027-02-01');
});
