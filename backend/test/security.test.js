// 운영 환경 변수 점검 (2027-01-01, D-69)
import test from 'node:test';
import assert from 'node:assert/strict';
import { productionProblems } from '../src/common/security.js';

const GOOD = {
  JWT_SECRET: 'x'.repeat(40), USER_DATA_ENC_KEY: 'a', USER_DATA_HASH_KEY: 'a', PWD_PEPPER: 'a', SITE_SECRET_ENC_KEY: 'a', STORAGE_ROOT: '/data', DB_USER: 'gonggan', DB_PASSWORD: 'secret-value',
  CORS_ORIGIN: 'https://gonggandawon.kr, https://app.gonggandawon.kr', SMS_API_KEY: 'a', SMS_USER_ID: 'a', SMS_SENDER_NO: 'a', SMS_TEST_MODE: 'N', TERMS_DRAFT_VISIBLE: 'false',
};

test('올바른 운영 설정은 통과', () => assert.deepEqual(productionProblems(GOOD), []));

test('위험한 설정을 하나씩 찾아냄', () => {
  const bad = [['TERMS_DRAFT_VISIBLE', 'true'], ['SMS_TEST_MODE', 'Y'], ['JWT_SECRET', 'short'], ['CORS_ORIGIN', 'http://gonggandawon.kr'], ['DB_USER', 'root'], ['PWD_PEPPER', ''], ['CORS_ORIGIN', '']];
  for (const [k, v] of bad) {
    const r = productionProblems({ ...GOOD, [k]: v });
    assert.equal(r.length, 1, k);
    assert.ok(r[0].includes(k), k);
  }
});

test('문제 목록에 비밀값을 넣지 않음', () => {
  const r = productionProblems({ ...GOOD, JWT_SECRET: 'short-secret', CORS_ORIGIN: '' }).join();
  assert.ok(!r.includes('short-secret') && !r.includes('secret-value'));
});
