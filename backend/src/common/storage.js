// 저장소 밖 자료 파일 읽기 — 공통 인프라 (PROJECT_GUIDE.md §8.6)
// DB 에 적힌 저장 폴더 + 저장 파일명으로 파일 경로를 만들되,
// STORAGE_ROOT(예: C:\GongGanDaWon_Storage) 안의 허용 이미지 파일만 돌려줍니다.
import fs from 'node:fs/promises';
import path from 'node:path';
import { env } from './env.js';

export const IMAGE_CONTENT_TYPE = {
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
  svg: 'image/svg+xml',
};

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
  const absPath = path.resolve(savePath, saveFileNm);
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
  const absPath = path.resolve(savePath, fileNm);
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

const MIN_FREE_BYTES = 1024 ** 3; // 1GB

/** 저장 디스크의 남은 공간이 충분한지 — 확인할 수 없으면 막지 않습니다 (2026-12-27, D-47) */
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
