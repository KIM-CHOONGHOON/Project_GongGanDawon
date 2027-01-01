// 창 순서 (iOS) — 화면 없이 확인 (npm test)
import test from 'node:test';
import assert from 'node:assert/strict';
import { endTurn, inTurn, takeTurn } from '../src/lib/modalGate.ts';

test('앞 창이 다 닫힌 뒤에 다음 창을 엶', () => {
  const a = Symbol('a'), b = Symbol('b'), c = Symbol('c'), log: string[] = [];
  takeTurn(a, () => log.push('a'));
  takeTurn(b, () => log.push('b'));
  const leave = takeTurn(c, () => log.push('c'));
  assert.deepEqual(log, ['a']);
  endTurn(b); // 차례가 아닌 창의 신호는 무시
  assert.deepEqual(log, ['a']);
  leave(); // 기다리다 그만둔 창은 열지 않음
  endTurn(a);
  assert.deepEqual(log, ['a', 'b']);
  endTurn(b);
  assert.deepEqual(log, ['a', 'b']);
});
test('카메라 같은 시스템 창도 차례를 지키고, 실패해도 다음 창을 막지 않음', async () => {
  const a = Symbol('a');
  let opened = false;
  takeTurn(a, () => {});
  const job = inTurn(async () => { opened = true; throw new Error('취소'); });
  await Promise.resolve();
  assert.equal(opened, false);
  endTurn(a);
  await assert.rejects(job);
  assert.equal(await inTurn(async () => 'ok'), 'ok');
});
