// 저장소 밖 자료 파일 읽기 — 공통 인프라 (PROJECT_GUIDE.md §8.6)
// DB 에 적힌 저장 폴더 + 저장 파일명으로 파일 경로를 만들되,
// STORAGE_ROOT(예: C:\GongGanDaWon_Storage) 안의 허용 이미지 파일만 돌려줍니다.
import { randomBytes } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { env } from './env.js';

export const IMAGE_CONTENT_TYPE = {
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
  svg: 'image/svg+xml',
};

/**
 * DB 에 적힌 저장 위치 → 이 서버의 폴더 (2027-01-01, D-71)
 * 'C:\\GongGanDaWon_Storage\\gonggandawon\\Platform\\…' 처럼 다른 PC 의 전체 경로가 적혀 있어도 gonggandawon 아래 부분만 떼어 STORAGE_ROOT 에 붙입니다.
 */
export function localDir(savePath) {
  const p = String(savePath).replaceAll('\\', '/');
  const i = p.lastIndexOf('/gonggandawon/');
  const tail = i >= 0 ? p.slice(i + '/gonggandawon/'.length) : p.replace(/^gonggandawon\//, '');
  return path.resolve(env.storageRoot, 'gonggandawon', tail);
}

/**
 * 저장 이미지 파일 확인
 * @param {string|null} savePath 저장 폴더 위치
 * @param {string|null} saveFileNm 저장 파일명
 * @returns {Promise<{ absPath: string, contentType: string } | null>} 쓸 수 없으면 null
 */
export async function resolveStoredImage(savePath, saveFileNm) {
  if (!env.storageRoot || !savePath || !saveFileNm) return null;
  // 파일명에 폴더 구분자가 있으면 거부
  if (/[\\/]/.test(saveFileNm) || saveFileNm.includes('..')) return null;

  const ext = path.extname(saveFileNm).slice(1).toLowerCase();
  const contentType = IMAGE_CONTENT_TYPE[ext];
  if (!contentType) return null;

  const root = path.resolve(env.storageRoot);
  const absPath = path.join(localDir(savePath), saveFileNm);
  const rel = path.relative(root, absPath);
  if (!rel || rel.startsWith('..') || path.isAbsolute(rel)) return null;

  try {
    const stat = await fs.stat(absPath);
    if (!stat.isFile()) return null;
  } catch {
    return null;
  }
  return { absPath, contentType };
}

// ---------------------------------------------------------------------
// 문서·이미지 저장 파일 (2026-12-25, D-34 사업자등록증) — STORAGE_ROOT 안만 다룹니다
// ---------------------------------------------------------------------
export const DOC_CONTENT_TYPE = { ...IMAGE_CONTENT_TYPE, pdf: 'application/pdf' };
delete DOC_CONTENT_TYPE.svg;

/** 저장 폴더 경로 — 각 마디는 영문·숫자·밑줄만 (STORAGE_ROOT 가 없으면 null) */
export function storageDir(...parts) {
  if (!env.storageRoot || !parts.length || parts.some((p) => !/^[A-Za-z0-9_]+$/.test(String(p)))) return null;
  return path.join(path.resolve(env.storageRoot), ...parts.map(String));
}

/** 파일 저장 (같은 이름이면 교체, 임시 파일에 쓴 뒤 이름 바꿈). removeNames 는 같은 폴더에서 함께 지울 파일 */
export async function writeStoredFile(dir, fileNm, buffer, removeNames = []) {
  if (!dir || /[\\/]/.test(fileNm) || fileNm.includes('..')) throw new Error('저장 경로가 올바르지 않습니다.');
  await fs.mkdir(dir, { recursive: true });
  for (const nm of removeNames) if (nm !== fileNm && !/[\\/]/.test(nm)) await fs.rm(path.join(dir, nm), { force: true });
  const tmp = path.join(dir, `${fileNm}.tmp`);
  await fs.writeFile(tmp, buffer);
  await fs.rename(tmp, path.join(dir, fileNm));
}

/** 저장 파일 지우기 (없으면 그대로) */
export async function removeStoredFile(savePath, fileNm) {
  const file = await resolveStoredFile(savePath, fileNm);
  if (file) await fs.rm(file.absPath, { force: true });
}

/** 저장 파일 확인 (이미지·PDF) — 쓸 수 없으면 null */
export async function resolveStoredFile(savePath, fileNm, types = DOC_CONTENT_TYPE) {
  if (!env.storageRoot || !savePath || !fileNm) return null;
  if (/[\\/]/.test(fileNm) || fileNm.includes('..')) return null;
  const contentType = types[path.extname(fileNm).slice(1).toLowerCase()];
  if (!contentType) return null;
  const root = path.resolve(env.storageRoot);
  const absPath = path.join(localDir(savePath), fileNm);
  const rel = path.relative(root, absPath);
  if (!rel || rel.startsWith('..') || path.isAbsolute(rel)) return null;
  try {
    const stat = await fs.stat(absPath);
    if (!stat.isFile()) return null;
  } catch {
    return null;
  }
  return { absPath, contentType };
}

/** 파일 내용으로 형식 확인 (확장자를 믿지 않음) — png/jpg/webp/pdf, 아니면 null */
export function sniffDocExt(buffer) {
  if (!buffer || buffer.length < 12) return null;
  if (buffer[0] === 0x89 && buffer.toString('ascii', 1, 4) === 'PNG') return 'png';
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return 'jpg';
  if (buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP') return 'webp';
  if (buffer.toString('ascii', 0, 5) === '%PDF-') return 'pdf';
  return null;
}

// ---------------------------------------------------------------------
// 업로드 파일 공통 저장 (2027-01-01, D-55·D-63) — docs/Design/15_COMMON_POLICY.md §1
// 저장 키는 STORAGE_ROOT\gonggandawon 아래 상대 경로('Task/Evidence/202701/{임의 이름}.jpg')이고 나중에 R2 객체 키로 그대로 씁니다.
// 형식은 확장자와 파일 내용이 모두 맞아야 합니다. 사진은 방향을 바로잡아 줄이고 촬영 정보(위치 등)를 지웁니다.
// ---------------------------------------------------------------------
export const UPLOAD_MAX_BYTES = 20 * 1024 * 1024;
export const UPLOAD_MAX_CNT = 10;
const UPLOAD_ROOT = 'gonggandawon';
const UPLOAD_KEY_RE = /^[A-Za-z]+\/[A-Za-z]+\/\d{6}\/[0-9a-f]{32}\.[a-z]{3,4}$/;
const MIN_FREE_BYTES = 1024 ** 3; // 1GB
const IMAGE_MAX_PX = 2048;
const OFFICE = 'application/vnd.openxmlformats-officedocument';
const UPLOAD_MIME = {
  pdf: 'application/pdf',
  xlsx: `${OFFICE}.spreadsheetml.sheet`,
  docx: `${OFFICE}.wordprocessingml.document`,
  pptx: `${OFFICE}.presentationml.presentation`,
  hwp: 'application/x-hwp',
  hwpx: 'application/hwp+zip',
  txt: 'text/plain',
};
const isZip = (b) => b.length > 30 && b.toString('latin1', 0, 4) === 'PK\x03\x04';
const officeOf = (part) => (b) => isZip(b) && b.includes('[Content_Types].xml') && b.includes(part) && !b.includes('vbaProject.bin');
const DOC_CHECK = {
  pdf: (b) => b.toString('latin1', 0, 5) === '%PDF-',
  xlsx: officeOf('xl/workbook.xml'),
  docx: officeOf('word/document.xml'),
  pptx: officeOf('ppt/presentation.xml'),
  hwp: (b) => b.toString('hex', 0, 8) === 'd0cf11e0a1b11ae1' && b.includes('HWP Document File'),
  hwpx: (b) => isZip(b) && b.includes('application/hwp+zip'),
  txt: (b) => !b.includes(0),
};
const isHeic = (b) => b.length > 12 && b.toString('latin1', 4, 8) === 'ftyp' && /^(hei|hev|mif1|msf1)/.test(b.toString('latin1', 8, 12));

/** 저장 디스크의 남은 공간이 1GB 이상인지 — 확인할 수 없으면 막지 않습니다 */
export async function hasDiskSpace() {
  if (!env.storageRoot) return false;
  try {
    const s = await fs.statfs(path.resolve(env.storageRoot));
    const ok = s.bavail * s.bsize >= MIN_FREE_BYTES;
    if (!ok) console.error('[STORAGE] 저장 디스크의 남은 공간이 1GB 미만입니다. 정리하거나 용량을 늘려 주세요.');
    return ok;
  } catch {
    return true;
  }
}

/**
 * multer 파일 1개 확인·가공 → { ok: true, buffer, orgFileNm, ext, mimeType, fileTypeCd } | { ok: false, reason: 'HEIC'|'TYPE', orgFileNm }
 */
export async function prepareUpload(file) {
  // multer 는 파일명을 latin1 로 읽으므로 한글이 깨지지 않게 되돌립니다
  const name = Buffer.from(String(file.originalname ?? ''), 'latin1').toString('utf8').replace(/[\p{Cc}\p{Cf}\\/:*?"<>|]/gu, '').trim();
  const orgFileNm = [...(name || '파일')].slice(-200).join('');
  const b = file.buffer;
  if (isHeic(b)) return { ok: false, reason: 'HEIC', orgFileNm };
  if (['png', 'jpg', 'webp'].includes(sniffDocExt(b))) {
    try {
      const buffer = await sharp(b, { limitInputPixels: 60_000_000 }).rotate()
        .resize(IMAGE_MAX_PX, IMAGE_MAX_PX, { fit: 'inside', withoutEnlargement: true })
        .flatten({ background: '#ffffff' }).jpeg({ quality: 85 }).toBuffer();
      return { ok: true, buffer, orgFileNm, ext: 'jpg', mimeType: 'image/jpeg', fileTypeCd: 'IMAGE' };
    } catch {
      return { ok: false, reason: 'TYPE', orgFileNm };
    }
  }
  const ext = path.extname(orgFileNm).slice(1).toLowerCase();
  if (!Object.hasOwn(DOC_CHECK, ext) || !b.length || !DOC_CHECK[ext](b)) return { ok: false, reason: 'TYPE', orgFileNm };
  return { ok: true, buffer: b, orgFileNm, ext, mimeType: UPLOAD_MIME[ext], fileTypeCd: 'DOC' };
}

/** 파일 저장 → 저장 키. 저장할 수 없으면 null (folder 예: ['Task', 'Evidence'], yyyymm 예: '202701') */
export async function saveUpload(folder, yyyymm, { buffer, ext }) {
  const dir = storageDir(UPLOAD_ROOT, ...folder, yyyymm);
  if (!dir || !(await hasDiskSpace())) return null;
  const fileNm = `${randomBytes(16).toString('hex')}.${ext}`;
  await writeStoredFile(dir, fileNm, buffer);
  return [...folder, yyyymm, fileNm].join('/');
}

function uploadPath(saveKey) {
  if (!env.storageRoot || !UPLOAD_KEY_RE.test(String(saveKey))) return null;
  return path.join(path.resolve(env.storageRoot), UPLOAD_ROOT, ...saveKey.split('/'));
}

/** 저장 키 → 절대 경로 (파일이 없으면 null) */
export async function resolveUpload(saveKey) {
  const absPath = uploadPath(saveKey);
  if (!absPath) return null;
  try {
    return (await fs.stat(absPath)).isFile() ? absPath : null;
  } catch {
    return null;
  }
}

/** 작은 미리보기 JPEG (긴 변 320px) */
export const makeThumb = (absPath) => sharp(absPath).resize(320, 320, { fit: 'inside', withoutEnlargement: true }).jpeg({ quality: 75 }).toBuffer();

/** 저장 파일 지우기 (없으면 그대로). 키 형식이 올바르지 않으면 오류 */
export async function removeUpload(saveKey) {
  const absPath = uploadPath(saveKey);
  if (!absPath) throw new Error('저장 키가 올바르지 않습니다.');
  await fs.rm(absPath, { force: true });
}
