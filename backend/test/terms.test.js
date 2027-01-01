// 약관 단위 시험 — 상태 판정과 화면용 글 정리 (2027-01-01, D-61)
import test from 'node:test';
import assert from 'node:assert/strict';
import { cleanHtml, currentOf, withStatus } from '../src/common/terms.js';

const row = (termsVer, termsStsCd, effectDt = null) => ({ termsVer, termsStsCd, effectDt, todayDt: '2027-03-01' });
const rows = [row('1.0', 'PUBLISHED', '2027-01-10'), row('1.1', 'PUBLISHED', '2027-03-01'), row('2.0', 'PUBLISHED', '2027-04-01'), row('3.0', 'DRAFT')];

test('시행일이 된 가장 최근 버전이 시행 중이다', () => {
  assert.deepEqual(withStatus(rows, false).map((r) => [r.termsVer, r.statusCd]), [['2.0', 'UPCOMING'], ['1.1', 'CURRENT'], ['1.0', 'PAST']]);
  assert.equal(currentOf(rows, true).termsVer, '1.1');
});

test('초안은 허용할 때만 보이고, 시행 중인 약관이 없을 때만 대신 쓴다', () => {
  const draft = [row('0.9', 'DRAFT'), row('0.10', 'DRAFT')];
  assert.equal(currentOf(draft, false), null);
  assert.deepEqual(withStatus(draft, false), []);
  assert.equal(currentOf(draft, true).termsVer, '0.10');
});

test('시행 예정만 있으면 지금 쓸 약관은 없다', () => {
  assert.equal(currentOf([row('1.0', 'PUBLISHED', '2027-04-01')], false), null);
});

test('허용하지 않은 태그와 속성을 지운다', () => {
  assert.equal(cleanHtml('<p onclick="x()">가<a href="javascript:1">나</a><script>다</script></p>'), '<p>가나다</p>');
  assert.equal(cleanHtml('<td colspan="2" style="x">1 &lt; 2</td>'), '<td colspan="2">1 &lt; 2</td>');
  assert.equal(cleanHtml('<img src="x" />끝<br />'), '끝<br>');
});
