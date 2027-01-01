// 탈퇴한 회원의 이름 바꾸기 (2027-01-01, D-70)
import test from 'node:test';
import assert from 'node:assert/strict';
import { scrubNames } from '../src/common/mbr/withdraw.js';
import { maskName } from '../src/common/crypto.js';

test('이름과 대화명을 모두 바꿈', () => {
  assert.equal(scrubNames("홍길동님이 '청소' 일정을 수정했습니다. 새 방장은 길동이님입니다.", ['홍길동', '길동이', null, '']), "탈퇴한 회원님이 '청소' 일정을 수정했습니다. 새 방장은 탈퇴한 회원님입니다.");
  assert.equal(scrubNames('가나님, 홍길동님이 나갔습니다.', ['홍길동']), '가나님, 탈퇴한 회원님이 나갔습니다.');
});
test('다른 이름의 일부는 바꾸지 않음', () => {
  assert.equal(scrubNames('홍길동님이 왔습니다', ['길동']), '홍길동님이 왔습니다');
  assert.equal(scrubNames('나 혼자 갔습니다', ['나']), '나 혼자 갔습니다');
});
test('정규식 글자가 든 대화명', () => assert.equal(scrubNames('a.b(1)님이 나갔습니다', ['a.b(1)']), '탈퇴한 회원님이 나갔습니다'));
test('이름 가리기는 탈퇴한 회원을 그대로 둠', () => {
  assert.equal(maskName('탈퇴한 회원'), '탈퇴한 회원');
  assert.equal(maskName('홍길동'), '홍*동');
});
