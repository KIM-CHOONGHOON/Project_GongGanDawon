// 저장 위치 옮기기 (2027-01-01, D-71)
import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { env } from '../src/common/env.js';
import { localDir } from '../src/common/storage.js';

test('다른 PC 의 전체 경로와 상대 경로가 같은 곳을 가리킴', () => {
  env.storageRoot = path.resolve('/somewhere/store');
  const want = path.join(env.storageRoot, 'gonggandawon', 'Platform', 'Logo', 'HP00000001');
  for (const p of ['C:\\GongGanDaWon_Storage\\gonggandawon\\Platform\\Logo\\HP00000001', 'D:/x/gonggandawon/Platform/Logo/HP00000001', 'Platform/Logo/HP00000001', 'gonggandawon/Platform/Logo/HP00000001']) assert.equal(localDir(p), want, p);
});
test('한국 시간으로 계산', () => assert.equal(new Date('2027-01-01T00:00:00Z').getHours(), 9));
