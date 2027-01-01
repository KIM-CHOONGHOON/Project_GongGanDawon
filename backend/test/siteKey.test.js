// 사이트 키·약관 게시 규칙 시험 — DB 없는 순수 함수 (2027-01-01, D-66)
import test from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { dueAlert, secretTail } from '../src/common/siteKeyRule.js';
import { decryptSiteSecret, encryptSiteSecret } from '../src/common/crypto.js';
import { compareVer, minEffectDt, termsFileOf, todoWordsOf } from '../src/common/terms.js';

const DAY = 86400000;
const now = Date.parse('2027-03-01T09:00:00+09:00');
const due = (leftDays, lastAgo = null, alertDays = 30) => dueAlert({ expireAt: now + leftDays * DAY, alertDays, lastAlertAt: lastAgo === null ? null : now - lastAgo * DAY, now });

test('만료 30·7·1일 전에 한 번씩만 알린다', () => {
  assert.equal(due(31), null);
  assert.equal(due(30), 30);
  assert.equal(due(29, 1), null);
  assert.equal(due(7, 23), 7);
  assert.equal(due(1, 6), 1);
  assert.equal(due(-1, 2), 0);
});
test('서버가 꺼져 있어 기준일을 지나쳐도 알리고, 시작 일수보다 먼저 알리지 않는다', () => {
  assert.equal(due(5, 25), 5);
  assert.equal(due(20, null, 14), null);
  assert.equal(due(14, null, 14), 14);
  assert.equal(due(60, null, 60), 60);
});
test('비밀번호·인증서·짧은 값은 뒤 4자리도 남기지 않는다', () => {
  assert.equal(secretTail('API_KEY', 'abcdefgh12345678'), '5678');
  assert.equal(secretTail('API_KEY', 'abcd1234'), null);
  assert.equal(secretTail('LOGIN_ACCOUNT', 'longpassword1234'), null);
  assert.equal(secretTail('CERT', '-----END CERTIFICATE-----'), null);
});
test('암호문은 다른 키의 것과 바꿔 넣으면 풀리지 않는다', () => {
  process.env.SITE_SECRET_ENC_KEY = randomBytes(32).toString('base64');
  const enc = encryptSiteSecret('비밀 value', 'SK1:SECRET');
  assert.ok(!enc.includes('value'));
  assert.equal(decryptSiteSecret(enc, 'SK1:SECRET'), '비밀 value');
  assert.throws(() => decryptSiteSecret(enc, 'SK2:SECRET'));
});
test('약관 시행일과 남은 글자를 확인한다', () => {
  assert.equal(minEffectDt({ todayDt: '2027-03-01' }), '2027-03-01');
  assert.equal(minEffectDt({ todayDt: '2027-03-01', lastEffectDt: '2027-01-01' }), '2027-03-08');
  assert.equal(minEffectDt({ todayDt: '2027-03-01', lastEffectDt: '2027-01-01', majorYn: 'Y' }), '2027-03-31');
  assert.equal(minEffectDt({ todayDt: '2027-03-01', lastEffectDt: '2027-05-01' }), '2027-05-02');
  assert.deepEqual(todoWordsOf('<p>시행일: 게시할 <b>때</b> 정함</p>'), ['게시할 때 정함']);
  assert.ok(compareVer('1.10', '1.9') > 0);
  assert.equal(termsFileOf('TERMS', '1.1').saveFileNm, '공간다원_이용약관_v1.1.docx');
});
