// Route_W_Dawon_HOM_PLT_LST_010000 — 공간다원 홈 (WEB 일반 사용자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_HOM_PLT_LST_010000 (공간다원 홈).md §3
// 공개 화면: requireAuth·requirePgmAuth 를 적용하지 않습니다. 문자 받기는 Service 에서 한도·봇 확인.
import { Router } from 'express';
import { AppError, CODE, ok } from '../../../../../common/response.js';
import * as service from '../../../../../services/web/user/dawon/hom/Service_W_Dawon_HOM_PLT_LST_010000.js';

export const basePath = '/api/web/dawon/hom/plt/lst/010000';
export const router = Router();

const PLATFORM_ID_RE = /^HP\d{8}$/;
const MOBILE_RE = /^010\d{8}$/;
const CACHE_5MIN = 'public, max-age=300';

function readPlatformId(value, required) {
  if (value === undefined || value === null || value === '') {
    if (required) throw new AppError(CODE.BAD_REQUEST, '플랫폼을 선택해 주세요.');
    return null;
  }
  if (typeof value !== 'string' || !PLATFORM_ID_RE.test(value)) {
    throw new AppError(CODE.BAD_REQUEST, '플랫폼ID 형식이 올바르지 않습니다.');
  }
  return value;
}

/** 3.1 GET / — 홈 초기 정보 (5분 캐시) */
router.get('/', async (req, res) => {
  const platformId = readPlatformId(req.query.platformId, false);
  const data = await service.getHome({ platformId });
  res.set('Cache-Control', CACHE_5MIN);
  return ok(res, data);
});

/** 3.3 GET /logo·/qr — 플랫폼 로고·QR 이미지 (저장 파일, 5분 캐시) */
for (const [subPath, kind] of [
  ['/logo', 'LOGO'],
  ['/qr', 'QR'],
]) {
  router.get(subPath, async (req, res) => {
    const platformId = readPlatformId(req.query.platformId, true);
    const image = await service.getPlatformImage({ platformId, kind });
    res.set({
      'Content-Type': image.contentType,
      'Cache-Control': CACHE_5MIN,
      'X-Content-Type-Options': 'nosniff',
      // svg 안의 스크립트 실행 방지
      'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; sandbox",
    });
    return res.sendFile(image.absPath);
  });
}

/** 3.2 POST /sms — 앱 링크 문자 받기 (휴대전화는 본문으로만) */
router.post('/sms', async (req, res) => {
  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const platformId = readPlatformId(body.platformId, true);
  const mobile = typeof body.mobile === 'string' ? body.mobile.replace(/[\s-]/g, '') : '';
  if (!MOBILE_RE.test(mobile)) {
    throw new AppError(CODE.BAD_REQUEST, '휴대전화 번호는 010으로 시작하는 11자리로 입력해 주세요.');
  }
  if (body.agreeYn !== 'Y') throw new AppError(CODE.BAD_REQUEST, '문자 수신에 동의해 주세요.');
  const botToken = typeof body.botToken === 'string' ? body.botToken : '';
  if (!botToken || botToken.length > 2048) throw new AppError(CODE.BAD_REQUEST, '봇 확인을 완료해 주세요.');

  const data = await service.requestAppLinkSms({ platformId, mobile, botToken, ip: req.ip });
  res.set('Cache-Control', 'no-store');
  return ok(res, data);
});
