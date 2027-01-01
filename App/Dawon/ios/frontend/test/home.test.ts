// 알림 이동 화면과 사업자등록번호 — 화면 없이 확인 (npm test)
import test from 'node:test';
import assert from 'node:assert/strict';
import { noticeTarget } from '../src/lib/links.ts';
import { formatBizNo, isBizNo, playTime } from '../src/lib/rules.ts';

const all = () => true;
test('알림은 WEB ID 를 같은 번호의 앱 화면으로 바꿔 엶', () => {
  assert.deepEqual(noticeTarget('W_Dawon_TSK_STS_REG_010200', 'T000000001', all), { name: 'I_Dawon_TSK_STS_REG_010200', params: { taskId: 'T000000001' } });
  assert.deepEqual(noticeTarget('W_Dawon_MBR_FRD_LST_030000', null, all), { name: 'Main', params: { screen: 'friends' } });
  assert.deepEqual(noticeTarget('W_Dawon_AUT_LGN_UPD_020100', null, all, true), { name: 'I_Dawon_AUT_LGN_UPD_020100', params: { mode: 'mobile' } });
});
test('갈 수 없는 알림', () => {
  assert.equal(noticeTarget(null, null, all), null);
  assert.equal(noticeTarget('W_Dawon_DLV_REQ_DTL_030200', null, all), null);
  assert.equal(noticeTarget('W_Dawon_TSK_STS_REG_010200', null, all), null);
  assert.equal(noticeTarget('W_Dawon_MBR_GRP_LST_010000', null, () => false), null);
  assert.equal(noticeTarget('W_Dawon_MBR_PRF_UPD_540000', null, all), 'PC');
  assert.equal(noticeTarget('W_Dawon_PRJ_AIP_WIZ_010100', null, all), 'PC');
});
test('사업자등록번호와 영상 길이', () => {
  assert.equal(formatBizNo('1234567891'), '123-45-67891');
  assert.equal(formatBizNo('1234'), '123-4');
  assert.deepEqual([isBizNo('123-45-67891'), isBizNo('1234567890'), isBizNo('123')], [true, false, false]);
  assert.deepEqual([playTime(90), playTime(null)], ['1:30', '']);
});
