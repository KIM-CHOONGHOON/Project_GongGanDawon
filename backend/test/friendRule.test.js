// 친구 관계 규칙 시험 (common/mbr/friendRule.js, 2027-01-01, D-64)
import test from 'node:test';
import assert from 'node:assert/strict';
import { changePlan, isFriend, relationOf, requestPlan } from '../src/common/mbr/friendRule.js';

test('상대가 나를 차단해도 내게 보이는 관계는 그대로', () => {
  assert.equal(relationOf('ACCEPTED', 'BLOCKED'), 'FRIEND');
  assert.equal(relationOf('REQUESTED', 'BLOCKED'), 'REQUESTED');
  assert.equal(relationOf(null, 'BLOCKED'), 'NONE');
  assert.equal(relationOf('BLOCKED', 'ACCEPTED'), 'BLOCKED');
  assert.equal(isFriend('ACCEPTED', 'BLOCKED'), false);
});

test('거절한 사실은 요청한 쪽에 보이지 않음', () => {
  assert.equal(relationOf('REQUESTED', 'REJECTED'), 'REQUESTED');
  assert.equal(relationOf('REJECTED', 'REQUESTED'), 'NONE');
});

test('요청 — 차단·30일 안 거절은 조용히, 상대가 먼저 요청했으면 바로 친구', () => {
  assert.equal(requestPlan(null, null), 'SEND');
  assert.equal(requestPlan(null, 'BLOCKED'), 'QUIET');
  assert.equal(requestPlan(null, 'REJECTED'), 'QUIET');
  assert.equal(requestPlan(null, 'REJECTED', { rejectExpired: true }), 'SEND');
  assert.equal(requestPlan('RECEIVED', 'REQUESTED'), 'ACCEPT');
  assert.equal(requestPlan('REJECTED', 'REQUESTED'), 'ACCEPT');
  assert.equal(requestPlan('BLOCKED', 'REQUESTED'), 'BLOCKED');
  assert.equal(requestPlan('ACCEPTED', 'BLOCKED'), 'FRIEND');
});

test('변경 — 상대의 차단·거절 기록은 지우지 않음', () => {
  assert.deepEqual(changePlan('DELETE', 'ACCEPTED', 'BLOCKED'), { my: 'DEL', peer: undefined });
  assert.deepEqual(changePlan('UNBLOCK', 'BLOCKED', 'BLOCKED'), { my: 'DEL', peer: undefined });
  assert.deepEqual(changePlan('UNBLOCK', 'BLOCKED', 'ACCEPTED'), { my: 'DEL', peer: 'DEL' });
  assert.deepEqual(changePlan('CANCEL', 'REQUESTED', 'REJECTED'), { my: 'DEL', peer: undefined });
  assert.deepEqual(changePlan('DELETE', 'ACCEPTED', 'ACCEPTED'), { my: 'DEL', peer: 'DEL' });
});

test('할 수 없는 변경은 null', () => {
  assert.equal(changePlan('ACCEPT', 'REQUESTED', 'RECEIVED'), null);
  assert.equal(changePlan('BLOCK', null, null), null);
  assert.equal(changePlan('UNBLOCK', 'ACCEPTED', 'ACCEPTED'), null);
});
