// 일정 규칙·업로드 파일 확인 단위 시험 (2027-01-01, D-63) — DB 를 쓰지 않습니다
import test from 'node:test';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import { calcTaskSts, calendarRange, isDate, toDt } from '../src/common/tsk/taskRule.js';
import { prepareUpload } from '../src/common/storage.js';

const m = (taskMbrRoleCd, taskStsCd, leftYn = 'N') => ({ taskMbrRoleCd, taskStsCd, leftYn });

test('전체 상태는 담당자 기준이고 미완료 → 지연 → 완료 순으로 정한다', () => {
  assert.equal(calcTaskSts([m('ASSIGNEE', 'DONE'), m('ASSIGNEE', 'DELAYED'), m('ASSIGNEE', 'INCOMPLETE')]), 'INCOMPLETE');
  assert.equal(calcTaskSts([m('ASSIGNEE', 'DONE'), m('ASSIGNEE', 'DELAYED')]), 'DELAYED');
  assert.equal(calcTaskSts([m('ASSIGNEE', 'DONE'), m('ASSIGNEE', 'PENDING')]), 'PENDING');
  assert.equal(calcTaskSts([m('ASSIGNEE', 'DONE'), m('ATTENDEE', 'PENDING')]), 'DONE');
  assert.equal(calcTaskSts([m('ATTENDEE', 'DONE')]), 'DONE');
});

test('대화방을 나간 사람은 세지 않는다', () => {
  assert.equal(calcTaskSts([m('ASSIGNEE', 'DONE'), m('ASSIGNEE', 'PENDING', 'Y')]), 'DONE');
  assert.equal(calcTaskSts([m('ASSIGNEE', 'PENDING', 'Y')]), null);
});

test('없는 날짜와 시각은 거절한다', () => {
  assert.equal(isDate('2027-02-29'), false);
  assert.equal(isDate('2028-02-29'), true);
  assert.equal(toDt('2027-01-05T09:30'), '2027-01-05 09:30:00');
  assert.equal(toDt('2027-01-05 24:00'), null);
});

test('달력 범위는 일요일부터 토요일까지다', () => {
  assert.deepEqual(calendarRange('MONTH', '2027-01-15'), { fromDt: '2026-12-27', toDt: '2027-02-06' });
  assert.deepEqual(calendarRange('MONTH', '2027-02-10'), { fromDt: '2027-01-31', toDt: '2027-03-06' });
  assert.deepEqual(calendarRange('WEEK', '2027-01-01'), { fromDt: '2026-12-27', toDt: '2027-01-02' });
  assert.deepEqual(calendarRange('DAY', '2027-01-01'), { fromDt: '2027-01-01', toDt: '2027-01-01' });
});

const up = (originalname, buffer) => prepareUpload({ originalname: Buffer.from(originalname, 'utf8').toString('latin1'), buffer });

test('사진은 촬영 정보를 지우고 JPG 로 바꾼다', async () => {
  const src = await sharp({ create: { width: 3000, height: 1000, channels: 3, background: '#D99B52' } }).withExif({ IFD0: { Copyright: 'x' } }).png().toBuffer();
  const r = await up('현장 사진.png', src);
  const meta = await sharp(r.buffer).metadata();
  assert.deepEqual([r.ok, r.ext, r.orgFileNm, meta.width, meta.exif], [true, 'jpg', '현장 사진.png', 2048, undefined]);
});

test('이름과 내용이 다른 파일, 매크로 문서, HEIC 는 받지 않는다', async () => {
  const zip = (...names) => Buffer.concat([Buffer.from('PK\x03\x04', 'latin1'), Buffer.alloc(30, 1), Buffer.from(names.join(' '))]);
  assert.equal((await up('a.pdf', Buffer.from('MZ 실행 파일입니다 1234567890'))).ok, false);
  assert.equal((await up('a.exe', Buffer.from('%PDF-1.7 1234567890'))).ok, false);
  assert.equal((await up('a.xlsx', zip('[Content_Types].xml', 'xl/workbook.xml'))).ok, true);
  assert.equal((await up('a.xlsx', zip('[Content_Types].xml', 'xl/workbook.xml', 'xl/vbaProject.bin'))).ok, false);
  assert.equal((await up('a.docx', zip('[Content_Types].xml', 'xl/workbook.xml'))).ok, false);
  assert.equal((await up('a.txt', Buffer.from('메모'))).ok, true);
  assert.equal((await up('a.jpg', Buffer.from('\x00\x00\x00\x18ftypheic0000000000', 'latin1'))).reason, 'HEIC');
});
