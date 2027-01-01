// 운영 도구의 순수 함수 (2027-01-01, D-71)
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { parseDdl } from '../ops/schema.mjs';

test('설계 파일에서 표·칸·코드·메시지를 읽음', () => {
  const d = parseDdl(fs.readFileSync(new URL('../../docs/Table/CREATE_TABLES.sql', import.meta.url), 'utf8'));
  assert.equal(d.tables.size, 55);
  assert.ok(d.tables.get('TB_USER').has('WITHDRAW_DT') && !d.tables.get('TB_USER').has('PRIMARY'));
  assert.ok([...d.tables.values()].every((c) => c.has('REG_DT') && c.has('MOD_USER_ID')));
  assert.ok(d.messages.has('SYS_I_0011') && d.codes.has('CD00000276') && d.programs.has('W_Dawon_MBR_PRF_DEL_040100'));
});
