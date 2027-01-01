// 배송 증빙 사진 가공·저장 — 공통 인프라 (2026-12-27, D-47)
// 저장 위치: STORAGE_ROOT\shipping\{COMPANY_ID}\{배송일자 YYYYMMDD}\{임의 이름}.jpg
// 올린 사진은 방향을 바로잡아 긴 변 1600px JPEG 로 줄이고, 위치 등 촬영 정보(EXIF)는 지웁니다.
import crypto from 'node:crypto';
import sharp from 'sharp';
import { AppError, CODE } from '../response.js';
import { hasDiskSpace, removeStoredFile, sniffDocExt, storageDir, writeStoredFile } from '../storage.js';

const isHeic = (b) => b.length > 12 && b.toString('ascii', 4, 8) === 'ftyp' && /^(hei|hev|mif1|msf1)/.test(b.toString('ascii', 8, 12));

/** multer 파일 목록 → 저장할 JPEG 목록 [{ buffer, orgFileNm }]. 사진이 아니면 4000 */
export async function preparePhotos(files) {
  const out = [];
  for (const file of files) {
    if (isHeic(file.buffer)) throw new AppError(CODE.BAD_REQUEST, 'HEIC 사진은 올릴 수 없습니다. JPG로 바꾸거나 카메라로 바로 찍어 주세요.', { detailCd: 'HEIC' });
    if (!['png', 'jpg', 'webp'].includes(sniffDocExt(file.buffer))) throw new AppError(CODE.BAD_REQUEST, '사진은 JPG·PNG·WEBP만 올릴 수 있습니다.', { detailCd: 'NOT_IMAGE' });
    let buffer;
    try {
      buffer = await sharp(file.buffer, { limitInputPixels: 60_000_000 }).rotate().resize(1600, 1600, { fit: 'inside', withoutEnlargement: true }).flatten({ background: '#ffffff' }).jpeg({ quality: 82 }).toBuffer();
    } catch {
      throw new AppError(CODE.BAD_REQUEST, '열 수 없는 사진입니다. 다른 사진으로 올려 주세요.', { detailCd: 'NOT_IMAGE' });
    }
    // multer 는 파일명을 latin1 로 읽으므로 한글이 깨지지 않게 되돌립니다
    out.push({ buffer, orgFileNm: Buffer.from(String(file.originalname ?? ''), 'latin1').toString('utf8').replace(/[\p{Cc}\p{Cf}\\/]/gu, '').slice(0, 200) || 'photo.jpg' });
  }
  return out;
}

/** 배송일자 폴더에 저장 → [{ savePath, saveFileNm, orgFileNm, size }] */
export async function savePhotos({ companyId, dlvDt, photos }) {
  const savePath = storageDir('shipping', companyId, String(dlvDt).replaceAll('-', ''));
  if (!savePath) throw new AppError(CODE.SERVER_ERROR, '사진 저장 폴더가 설정되지 않았습니다. 관리자에게 알려 주세요.', { detailCd: 'NO_STORAGE' });
  if (!(await hasDiskSpace())) throw new AppError(CODE.SERVER_ERROR, '사진 저장 공간이 부족합니다. 관리자에게 알려 주세요.', { detailCd: 'DISK_FULL' });
  const saved = [];
  for (const p of photos) {
    const saveFileNm = `${crypto.randomUUID().replaceAll('-', '')}.jpg`;
    await writeStoredFile(savePath, saveFileNm, p.buffer);
    saved.push({ savePath, saveFileNm, orgFileNm: p.orgFileNm, size: p.buffer.length });
  }
  return saved;
}

/** 저장이 되돌려졌을 때 방금 쓴 파일 지우기 */
export async function discardPhotos(saved) {
  for (const s of saved) await removeStoredFile(s.savePath, s.saveFileNm).catch(() => {});
}
