// 기록 자동 삭제·IP 마스킹 단위 시험 (2027-01-01, D-62) — DB 를 쓰지 않습니다
import test from 'node:test';
import assert from 'node:assert/strict';
import { CLEANUP_STEPS, msUntilNextRun } from '../src/batch/authCleanupBatch.js';
import { maskIp } from '../src/common/crypto.js';

test('다음 실행은 오늘 또는 내일 03:30 이다', () => {
  assert.equal(msUntilNextRun(new Date(2027, 0, 1, 3, 0)), 30 * 60 * 1000);
  assert.equal(msUntilNextRun(new Date(2027, 0, 1, 3, 30)), 24 * 60 * 60 * 1000);
  assert.equal(msUntilNextRun(new Date(2027, 0, 31, 23, 30)), 4 * 60 * 60 * 1000);
});

test('삭제는 정해 둔 기록에만, 기간 조건과 함께 한다', () => {
  const tables = CLEANUP_STEPS.filter((s) => s.sql.startsWith('DELETE')).map((s) => {
    assert.match(s.sql, /DATE_SUB\(NOW\(\), INTERVAL \d+ (DAY|YEAR)\)/);
    return /^DELETE FROM (\w+)/.exec(s.sql)[1];
  });
  assert.deepEqual(tables.sort(), ['TB_AUTH_SMS', 'TB_HOM_SMS_LOG', 'TB_NOTICE_MSG', 'TB_USER_PWD_HIST', 'TB_USER_SESSION']);
});

test('IP 는 앞부분만 보인다', () => {
  assert.equal(maskIp('211.234.10.7'), '211.234.*.*');
  assert.equal(maskIp('::ffff:211.234.10.7'), '211.234.*.*');
  assert.equal(maskIp('2001:db8:1:2::3'), '2001:db8:*:*');
  assert.equal(maskIp(''), '');
});
