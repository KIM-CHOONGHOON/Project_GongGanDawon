// 공간톡 심볼 — 공통 인프라 (DESIGN_SYSTEM.md §5.2, 결정 D-30·D-31, TB_SYMBOL)
// ① 공개 이미지 경로: GET /api/common/dawon/symbol/:symbolCd → 웹용 가공본(PNG)을 저장소에서 읽어 전달
//    모든 화면(공통 EmptyState)이 부르는 경로라 특정 화면 ID 에 두지 않습니다(격리 원칙의 인프라 예외, PROJECT_GUIDE.md §3).
//    사용 중지·삭제·없는 코드면 대표 심볼(DEFAULT)로 대신 전달, 그것도 없으면 404.
// ② 이미지 가공: 원본(png/webp)의 가장자리와 이어진 바깥 흰 배경만 투명하게 바꾸고 256×256 PNG 로 만듭니다.
// ③ 저장 폴더: STORAGE_ROOT\gonggandawon\Article\Symbol\{SYMBOL_ID}\ — 관리 화면 W_Dawon_SYS_SYM_MNG_530000 이 씁니다.
import fs from 'node:fs/promises';
import path from 'node:path';
import { Router } from 'express';
import sharp from 'sharp';
import { env } from './env.js';
import { query } from './db.js';
import { resolveStoredImage } from './storage.js';

export const SYMBOL_ORG_EXT = ['png', 'webp'];
export const SYMBOL_ORG_MAX_BYTES = 10 * 1024 * 1024;
const WEB_SIZE = 256;
const WORK_SIZE = 1024;

/** 심볼 저장 폴더 (STORAGE_ROOT 안). STORAGE_ROOT 가 없으면 null */
export function symbolDir(symbolId) {
  if (!env.storageRoot || !/^SY\d{8}$/.test(symbolId)) return null;
  return path.join(path.resolve(env.storageRoot), 'gonggandawon', 'Article', 'Symbol', symbolId);
}

/** 실제 파일 내용으로 형식 확인 — 'png' | 'webp' | null (확장자는 믿지 않음) */
export async function detectSymbolFormat(buffer) {
  try {
    const meta = await sharp(buffer).metadata();
    if (!SYMBOL_ORG_EXT.includes(meta.format)) return null;
    if (!meta.width || !meta.height || meta.width < 64 || meta.height < 64 || meta.width > 8000 || meta.height > 8000) return null;
    return meta.format;
  } catch {
    return null;
  }
}

/** 원본 → 웹용 가공본(투명 배경 256×256 PNG) Buffer */
export async function makeSymbolWebImage(buffer) {
  const { data, info } = await sharp(buffer)
    .resize(WORK_SIZE, WORK_SIZE, { fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 1 } })
    .ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const w = info.width;
  const h = info.height;
  const isBg = (i) => data[i + 3] < 16 || (data[i] > 225 && data[i + 1] > 225 && data[i + 2] > 215);
  const seen = new Uint8Array(w * h);
  const stack = [];
  for (let x = 0; x < w; x++) stack.push(x, (h - 1) * w + x);
  for (let y = 0; y < h; y++) stack.push(y * w, y * w + w - 1);
  while (stack.length) {
    const p = stack.pop();
    if (seen[p] || !isBg(p * 4)) continue;
    seen[p] = 1;
    const x = p % w;
    const y = (p / w) | 0;
    if (x > 0) stack.push(p - 1);
    if (x < w - 1) stack.push(p + 1);
    if (y > 0) stack.push(p - w);
    if (y < h - 1) stack.push(p + w);
  }
  for (let p = 0; p < w * h; p++) {
    if (seen[p]) { data[p * 4 + 3] = 0; continue; }
    const x = p % w;
    const y = (p / w) | 0;
    const edge = (x > 0 && seen[p - 1]) || (x < w - 1 && seen[p + 1]) || (y > 0 && seen[p - w]) || (y < h - 1 && seen[p + w]);
    if (edge) {
      const lum = (data[p * 4] + data[p * 4 + 1] + data[p * 4 + 2]) / 3;
      if (lum > 170) data[p * 4 + 3] = Math.min(data[p * 4 + 3], Math.round((255 * (255 - lum)) / 85));
    }
  }
  return sharp(data, { raw: { width: w, height: h, channels: 4 } })
    .trim({ threshold: 1 })
    .resize(WEB_SIZE, WEB_SIZE, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png({ compressionLevel: 9, palette: true, quality: 90, effort: 10 })
    .toBuffer();
}

/**
 * 원본·웹용 파일 저장 (같은 이름이면 교체). 임시 파일에 쓴 뒤 이름을 바꿔 반쯤 쓰인 파일을 남기지 않습니다.
 * @returns {Promise<{ savePath: string, saveFileNm: string, webFileNm: string }>}
 */
export async function writeSymbolFiles(symbolId, orgBuffer, ext) {
  const dir = symbolDir(symbolId);
  if (!dir) throw new Error('STORAGE_ROOT 가 설정되지 않았거나 심볼ID 가 올바르지 않습니다.');
  const webBuffer = await makeSymbolWebImage(orgBuffer);
  await fs.mkdir(dir, { recursive: true });
  const saveFileNm = `${symbolId}_ORG.${ext}`;
  const webFileNm = `${symbolId}_WEB.png`;
  // 같은 심볼의 다른 확장자 원본은 지움 (png ↔ webp 교체)
  for (const e of SYMBOL_ORG_EXT) {
    if (e !== ext) await fs.rm(path.join(dir, `${symbolId}_ORG.${e}`), { force: true });
  }
  for (const [name, buf] of [[saveFileNm, orgBuffer], [webFileNm, webBuffer]]) {
    const tmp = path.join(dir, `${name}.tmp`);
    await fs.writeFile(tmp, buf);
    await fs.rename(tmp, path.join(dir, name));
  }
  return { savePath: dir, saveFileNm, webFileNm };
}

const SQL_SYMBOL_FILE = `
  SELECT SYMBOL_CD AS symbolCd, SAVE_PATH AS savePath, WEB_FILE_NM AS webFileNm
    FROM TB_SYMBOL
   WHERE SYMBOL_CD IN (?, 'DEFAULT')
     AND USE_YN = 'Y'
     AND DEL_YN = 'N'`;

export const symbolBasePath = '/api/common/dawon/symbol';
export const symbolRouter = Router();

/** 공개 이미지 — ?v=IMG_VER 를 붙이면 하루 캐시(교체 시 번호가 바뀌어 새로 받음) */
symbolRouter.get('/:symbolCd', async (req, res, next) => {
  try {
    const symbolCd = String(req.params.symbolCd || '').toUpperCase();
    if (!/^[A-Z][A-Z0-9_]{1,29}$/.test(symbolCd)) return res.status(404).end();
    const rows = await query(SQL_SYMBOL_FILE, [symbolCd]);
    const pick = rows.find((r) => r.symbolCd === symbolCd) || rows.find((r) => r.symbolCd === 'DEFAULT');
    const file = pick ? await resolveStoredImage(pick.savePath, pick.webFileNm) : null;
    if (!file) return res.status(404).end();
    res.set('Content-Type', file.contentType);
    res.set('Cache-Control', req.query.v ? 'public, max-age=86400' : 'public, max-age=300');
    res.set('X-Content-Type-Options', 'nosniff');
    return res.sendFile(file.absPath);
  } catch (e) {
    return next(e);
  }
});
