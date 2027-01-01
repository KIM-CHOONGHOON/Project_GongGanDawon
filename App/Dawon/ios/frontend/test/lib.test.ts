// 화면 없이 확인하는 규칙 — npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import { formatMobile, isEmail, isMobile, isPassword, mmss, shortDt } from '../src/lib/rules.ts';
import { htmlBlocks } from '../src/lib/htmlBlocks.ts';

test('입력 규칙', () => {
  assert.ok(isEmail('a@b.kr') && !isEmail('a@b') && !isEmail('a b@c.kr'));
  assert.ok(isMobile('01012345678') && !isMobile('0212345678') && !isMobile('010-1234-5678'));
  assert.ok(isPassword('abcd1234') && !isPassword('abcdefgh') && !isPassword('ab12') && !isPassword('A1@B.kr99', 'a1@b.kr99'));
  assert.deepEqual(['010', '0101234', '01012345678', '0111234567'].map(formatMobile), ['010', '010-1234', '010-1234-5678', '011-123-4567']);
  assert.equal(mmss(179), '02:59');
  assert.equal(mmss(-3), '00:00');
});

test('날짜 표시', () => {
  const now = new Date(2027, 0, 5);
  assert.equal(shortDt('2027-01-01 00:05:00', now), '1월 1일 오전 12:05');
  assert.equal(shortDt('2026-12-31 13:00:00', now), '2026년 12월 31일 오후 1:00');
  assert.equal(shortDt(null, now), '');
});

test('약관 글 나누기', () => {
  const b = htmlBlocks('<h1>제목</h1><p>첫 <strong>줄</strong> &amp; 끝</p><ol><li>하나</li><li>둘</li></ol><table><tr><th>항목</th><th>내용</th></tr><tr><td><p>이름</p></td><td>필수</td></tr></table><p><script>alert(1)</script></p>');
  assert.deepEqual(b.slice(0, 4), [{ kind: 'h1', text: '제목' }, { kind: 'p', text: '첫 줄 & 끝' }, { kind: 'li', text: '하나', mark: '1.' }, { kind: 'li', text: '둘', mark: '2.' }]);
  const t = b[4];
  assert.ok(t?.kind === 'table' && t.rows.length === 2 && t.rows[1]?.[0]?.text === '이름' && t.rows[0]?.[0]?.head);
});
