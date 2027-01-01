import assert from 'node:assert/strict';
import test from 'node:test';
import { mergeMessages, sentAlready, toLines } from '../src/lib/chat.ts';
import { clock, listTime, period } from '../src/lib/people.ts';

const m = (n: number, who: string, dt = '2027-01-01 10:00:00', cn = `글${n}`): any => ({ msgId: `M${String(n).padStart(12, '0')}`, sendUserId: who, sendDispNm: who, msgTypeCd: 'TEXT', msgCn: cn, regDt: dt });

test('겹친 글은 한 번만, 순서대로', () => {
  assert.deepEqual(mergeMessages([m(1, 'a'), m(3, 'a')], [m(2, 'b'), m(3, 'a')]).map((x) => x.msgCn), ['글1', '글2', '글3']);
});
test('답을 못 받은 글: 보낸 뒤의 내 글만 저장된 것으로 봄', () => {
  const p = { key: 'k', msgCn: '안녕', afterMsgId: m(2, 'a').msgId, failed: null };
  assert.equal(sentAlready([m(1, 'me', undefined, '안녕')], p, 'me'), false); // 예전에 쓴 같은 글
  assert.equal(sentAlready([m(3, 'x', undefined, '안녕')], p, 'me'), false); // 남이 쓴 같은 글
  assert.equal(sentAlready([m(3, 'me', undefined, '안녕')], p, 'me'), true);
});
test('줄 만들기: 날짜 줄, 이름·시각은 묶음에 한 번', () => {
  const l = toLines([m(1, 'a', '2026-12-31 23:59:00'), m(2, 'a'), m(3, 'a'), m(4, 'b')], [{ key: 'k', msgCn: 'x', afterMsgId: '', failed: null }], 'b');
  assert.deepEqual(l.map((x) => x.type), ['pending', 'msg', 'msg', 'msg', 'date', 'msg', 'date']);
  const msgs = l.filter((x) => x.type === 'msg').map((x: any) => [x.msg.msgCn, x.me, x.head, x.tail]);
  assert.deepEqual(msgs, [['글4', true, true, true], ['글3', false, false, true], ['글2', false, true, false], ['글1', false, true, true]]);
});
test('시각 표시', () => {
  const now = Date.parse('2027-01-01T12:00:00+09:00');
  assert.equal(listTime('2027-01-01 00:05:00', now), '오전 12:05');
  assert.equal(listTime('2026-12-31 13:00:00', now), '어제');
  assert.equal(listTime('2026-12-30 13:00:00', now), '2026.12.30');
  assert.equal(clock('2027-01-01 12:00:00'), '오후 12:00');
  assert.equal(period('2027-01-01 09:00:00', '2027-01-01 10:00:00', 'N'), '1월 1일 오전 9:00 ~ 오전 10:00');
  assert.equal(period('2027-01-01 00:00:00', '2027-01-02 23:59:00', 'Y'), '1월 1일 ~ 1월 2일');
});
