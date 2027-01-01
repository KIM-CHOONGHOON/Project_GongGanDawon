// 플랫폼 로고·QR 이미지 — 공통 인프라 (2027-01-01, D-65)
// ① 공개 이미지 경로: GET /api/common/dawon/platform/{PLATFORM_ID}/{logo|qr} — 공간다원 홈·플랫폼 상세·회원 홈이 함께 씁니다.
//    노출 중인 플랫폼만 전달합니다. 숨긴 플랫폼의 미리보기는 관리 화면(W_Dawon_HOM_PLT_LST_510000)의 API 가 맡습니다.
// ② 올리기: 파일 내용으로 PNG·JPG·WEBP 인지 확인하고 PNG 로 다시 만들어 저장합니다(촬영 정보·숨은 내용 제거). SVG 는 받지 않습니다.
// 저장 폴더: STORAGE_ROOT\gonggandawon\Platform\Logo\{PLATFORM_ID} (D-28), …\Article\QR_Code (D-27)
import { Router } from 'express';
import sharp from 'sharp';
import { query } from '../db.js';
import { resolveStoredImage, storageDir } from '../storage.js';

export const PLATFORM_ID_RE = /^HP\d{8}$/;
export const IMAGE_KINDS = ['LOGO', 'QR'];
export const PLATFORM_IMAGE_MAX_BYTES = 5 * 1024 * 1024;
const FORMAT_EXT = { png: 'png', jpeg: 'jpg', webp: 'webp' };
const MAX_PX = { LOGO: 512, QR: 640 };

/** 저장 폴더 — STORAGE_ROOT 가 없으면 null */
export function platformImageDir(platformId, kind) {
  if (!PLATFORM_ID_RE.test(platformId)) return null;
  return kind === 'LOGO' ? storageDir('gonggandawon', 'Platform', 'Logo', platformId) : storageDir('gonggandawon', 'Article', 'QR_Code');
}
export const platformImageName = (platformId, kind, ext = 'png') => `${platformId}_${kind}.${ext}`;

/** 올린 파일 확인·변환 → { buffer(PNG), orgExt } | null */
export async function makePlatformImage(buffer, kind) {
  try {
    const img = sharp(buffer, { limitInputPixels: 40_000_000 });
    const meta = await img.metadata();
    const orgExt = FORMAT_EXT[meta.format];
    if (!orgExt || !(meta.width >= 32) || !(meta.height >= 32)) return null;
    const px = MAX_PX[kind];
    return { orgExt, buffer: await img.rotate().resize(px, px, { fit: 'inside', withoutEnlargement: true }).png({ compressionLevel: 9 }).toBuffer() };
  } catch {
    return null;
  }
}

/** 저장 파일 위치를 logoYn·qrYn 으로 바꿔 돌려줌 (위치는 응답에 넣지 않음) */
export async function withImageYn({ logoSavePath, logoSaveFileNm, qrSavePath, qrSaveFileNm, ...rest }) {
  const [logo, qr] = await Promise.all([resolveStoredImage(logoSavePath, logoSaveFileNm), resolveStoredImage(qrSavePath, qrSaveFileNm)]);
  return { ...rest, logoYn: logo ? 'Y' : 'N', qrYn: qr ? 'Y' : 'N' };
}

/** 이미지 응답 머리글 — svg(예전에 직접 넣은 파일) 안의 스크립트 실행 방지 포함 */
export function setImageHeaders(res, contentType, cacheControl) {
  res.set({
    'Content-Type': contentType,
    'Cache-Control': cacheControl,
    'X-Content-Type-Options': 'nosniff',
    'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; sandbox",
  });
}

const SQL_PLATFORM_FILE = `
  SELECT LOGO_SAVE_PATH AS logoSavePath, LOGO_SAVE_FILE_NM AS logoSaveFileNm,
         QR_SAVE_PATH AS qrSavePath, QR_SAVE_FILE_NM AS qrSaveFileNm
    FROM TB_HOM_PLATFORM
   WHERE PLATFORM_ID = ?
     AND DISP_YN = 'Y'
     AND DEL_YN = 'N'`;

export const platformImageBasePath = '/api/common/dawon/platform';
export const platformImageRouter = Router();

/** 공개 이미지 — ?v=imgVer 를 붙이면 플랫폼을 고칠 때마다 새로 받습니다 */
platformImageRouter.get('/:platformId/:kind', async (req, res) => {
  const { platformId } = req.params;
  const kind = req.params.kind.toUpperCase();
  if (!PLATFORM_ID_RE.test(platformId) || !IMAGE_KINDS.includes(kind)) return res.status(404).end();
  const [row] = await query(SQL_PLATFORM_FILE, [platformId]);
  const file = row && (kind === 'LOGO' ? await resolveStoredImage(row.logoSavePath, row.logoSaveFileNm) : await resolveStoredImage(row.qrSavePath, row.qrSaveFileNm));
  if (!file) return res.status(404).end();
  setImageHeaders(res, file.contentType, 'public, max-age=300');
  return res.sendFile(file.absPath);
});
