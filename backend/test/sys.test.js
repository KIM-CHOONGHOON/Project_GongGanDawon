// 공통 메시지 관리 단위 시험 — 값 자리 보존 규칙 (2027-01-01, D-60)
import test from 'node:test';
import assert from 'node:assert/strict';
import { formatMessage } from '../src/common/message.js';
import { sameSlots, slotsOf } from '../src/services/web/admin/dawon/sys/Service_W_Dawon_SYS_MSG_MNG_550000.js';

test('값 자리는 개수까지 같아야 하고 순서는 바꿀 수 있다', () => {
  const before = '{0}은(는) {1}자 이하로 입력해 주세요.';
  assert.equal(sameSlots(before, '{1}자까지만 쓸 수 있습니다: {0}'), true);
  assert.equal(sameSlots(before, '{0}을(를) 줄여 주세요.'), false);
  assert.equal(sameSlots(before, '{0} {1} {1}'), false);
  assert.equal(sameSlots(before, '{0} {1} {2}'), false);
});

test('값 자리가 아닌 중괄호는 받지 않는다', () => {
  assert.equal(sameSlots('저장했습니다.', '{이름} 저장했습니다.'), false);
  assert.equal(sameSlots('저장했습니다.', '잘 저장했습니다.'), true);
});

test('값 안의 중괄호는 다시 바뀌지 않는다', () => {
  assert.deepEqual(slotsOf('{1} {0}'), ['{0}', '{1}']);
  assert.equal(formatMessage('필요한 자리: {0}', ['{0}, {1}']), '필요한 자리: {0}, {1}');
});
