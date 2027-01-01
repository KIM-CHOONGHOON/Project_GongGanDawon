// 홈페이지 공통 함수 단위 시험 (2027-01-01, D-65)
import test from 'node:test';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import { youtubeIdOf } from '../src/common/hom/youtube.js';
import { makePlatformImage } from '../src/common/hom/platformImage.js';

test('유튜브 주소에서 영상 ID 찾기', () => {
  const id = 'dQw4w9WgXcQ';
  for (const s of [id, ` ${id} `, `https://www.youtube.com/watch?v=${id}&t=3`, `https://youtu.be/${id}?si=x`, `youtube.com/shorts/${id}`, `https://m.youtube.com/live/${id}`, `https://www.youtube-nocookie.com/embed/${id}`]) assert.equal(youtubeIdOf(s), id, s);
  for (const s of ['', null, 'abc', 'https://evil.com/watch?v=' + id, `https://youtube.com.evil.com/watch?v=${id}`, 'https://www.youtube.com/watch?v=short', 'https://www.youtube.com/@channel']) assert.equal(youtubeIdOf(s), null, String(s));
});

test('플랫폼 이미지는 내용으로 형식을 확인하고 PNG 로 바꿈', async () => {
  const src = sharp({ create: { width: 900, height: 300, channels: 3, background: '#ffffff' } });
  const r = await makePlatformImage(await src.jpeg().toBuffer(), 'LOGO');
  assert.equal(r.orgExt, 'jpg');
  const meta = await sharp(r.buffer).metadata();
  assert.deepEqual([meta.format, meta.width], ['png', 512]);
  assert.equal(await makePlatformImage(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="99" height="99"><script/></svg>'), 'LOGO'), null);
  assert.equal(await makePlatformImage(Buffer.from('not an image'), 'QR'), null);
});
