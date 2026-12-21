// Service_W_Dawon_HOM_PLT_LST_010000 — 공간다원 홈 (WEB 일반 사용자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_HOM_PLT_LST_010000 (공간다원 홈).md §3
// 자기 Query 파일만 호출합니다. 휴대전화 번호 원문은 이 요청 안에서만 쓰고 저장·로그에 남기지 않습니다.
import { query, withTransaction } from '../../../../../common/db.js';
import { AppError, CODE } from '../../../../../common/response.js';
import { env } from '../../../../../common/env.js';
import { nextId } from '../../../../../common/idGenerator.js';
import { mobileHash, ipHash, normalizeMobile } from '../../../../../common/crypto.js';
import { verifyBotToken } from '../../../../../common/botGuard.js';
import { sendSms } from '../../../../../common/sms/smsSender.js';
import { resolveStoredImage } from '../../../../../common/storage.js';
import * as Q from '../../../../../queries/web/user/dawon/hom/Query_W_Dawon_HOM_PLT_LST_010000.js';

const CHANNEL_CD = 'WEB';
const SYSTEM_USER = 'SYSTEM';
const LIMIT_MOBILE_DAY = 3;
const LIMIT_IP_DAY = 20;
const LIMIT_IP_MINUTE = 5;

/** GET 홈 초기 정보 — _000001·_000002·_000003 (트랜잭션 없음) */
export async function getHome({ platformId }) {
  const [platformRows, videos, notices] = await Promise.all([
    query(Q.Query_W_Dawon_HOM_PLT_LST_010000_000001),
    query(Q.Query_W_Dawon_HOM_PLT_LST_010000_000002, [platformId ?? null, platformId ?? null]),
    query(Q.Query_W_Dawon_HOM_PLT_LST_010000_000003),
  ]);

  // 저장 파일이 실제로 있을 때만 logoYn·qrYn = 'Y' (저장 폴더 위치는 응답하지 않음)
  const platforms = await Promise.all(
    platformRows.map(async (row) => {
      const { logoSavePath, logoSaveFileNm, qrSavePath, qrSaveFileNm, videoCnt, ...rest } = row;
      const [logo, qr] = await Promise.all([
        resolveStoredImage(logoSavePath, logoSaveFileNm),
        resolveStoredImage(qrSavePath, qrSaveFileNm),
      ]);
      return { ...rest, videoCnt: Number(videoCnt), logoYn: logo ? 'Y' : 'N', qrYn: qr ? 'Y' : 'N' };
    }),
  );

  return {
    platforms,
    videos,
    notices,
    smsEnabledYn: env.homSmsEnabled ? 'Y' : 'N',
  };
}

/** GET 로고·QR 이미지 — _000008. kind = 'LOGO' | 'QR' */
export async function getPlatformImage({ platformId, kind }) {
  const rows = await query(Q.Query_W_Dawon_HOM_PLT_LST_010000_000008, [platformId]);
  const row = rows[0];
  if (!row) throw new AppError(CODE.NOT_FOUND, '플랫폼이 없습니다.');
  const image =
    kind === 'LOGO'
      ? await resolveStoredImage(row.logoSavePath, row.logoSaveFileNm)
      : await resolveStoredImage(row.qrSavePath, row.qrSaveFileNm);
  if (!image) throw new AppError(CODE.NOT_FOUND, kind === 'LOGO' ? '로고 파일이 없습니다.' : 'QR 파일이 없습니다.');
  return image;
}

/** 문자 발송 이력 등록 — _000007 (채번 포함 트랜잭션) */
async function writeSmsLog({ platformId, mHash, iHash, sendStsCd, failCd }) {
  await withTransaction(async (tx) => {
    const id = await nextId(tx, 'TB_HOM_SMS_LOG');
    await tx.query(Q.Query_W_Dawon_HOM_PLT_LST_010000_000007, [
      id,
      platformId,
      CHANNEL_CD,
      mHash,
      iHash,
      'Y',
      sendStsCd,
      failCd,
      SYSTEM_USER,
      SYSTEM_USER,
    ]);
  });
}

/**
 * POST 앱 링크 문자 받기
 * 순서: ① 발송 중지 확인 ② 입력 검증(Route) ③ 플랫폼 확인 ④ 봇 확인 ⑤ 해시 ⑥ 한도 ⑦ 발송 ⑧ 이력
 * ③ 플랫폼 확인을 봇·한도 확인보다 먼저 합니다 — 차단 이력(BLOCKED)도 플랫폼ID(FK)가 필요하기 때문
 */
export async function requestAppLinkSms({ platformId, mobile, botToken, ip }) {
  // ① 발송 중지 (법무 확인 전 기본값) — 이력 없이 종료
  if (!env.homSmsEnabled) {
    throw new AppError(CODE.CONFLICT, '지금은 문자 받기를 이용할 수 없습니다. QR 또는 링크를 이용해 주세요.', {
      detailCd: 'SMS_DISABLED',
    });
  }

  // ③ 플랫폼 확인
  const platformRows = await query(Q.Query_W_Dawon_HOM_PLT_LST_010000_000006, [platformId]);
  const platform = platformRows[0];
  if (!platform) throw new AppError(CODE.NOT_FOUND, '앱 링크를 받을 수 있는 플랫폼이 아닙니다.');

  // ⑤ 해시 (원문 번호는 아래 발송에만 쓰고 버림)
  const to = normalizeMobile(mobile);
  const mHash = mobileHash(to);
  const iHash = ipHash(ip);

  // ④ 봇 확인
  const bot = await verifyBotToken(botToken, ip);
  if (!bot.ok) {
    await writeSmsLog({ platformId, mHash, iHash, sendStsCd: 'BLOCKED', failCd: 'BOT' });
    throw new AppError(CODE.CONFLICT, '자동 요청으로 판단되어 차단했습니다. 잠시 후 다시 시도해 주세요.', {
      detailCd: 'BOT_BLOCKED',
    });
  }

  // ⑥ 요청 한도
  const [mobileCnt] = await query(Q.Query_W_Dawon_HOM_PLT_LST_010000_000004, [mHash]);
  const [ipCnt] = await query(Q.Query_W_Dawon_HOM_PLT_LST_010000_000005, [iHash]);
  let limitCd = null;
  if (Number(mobileCnt.dayCnt) >= LIMIT_MOBILE_DAY) limitCd = 'LIMIT_MOBILE';
  else if (Number(ipCnt.dayCnt) >= LIMIT_IP_DAY || Number(ipCnt.minuteCnt) >= LIMIT_IP_MINUTE) limitCd = 'LIMIT_IP';
  if (limitCd) {
    await writeSmsLog({ platformId, mHash, iHash, sendStsCd: 'BLOCKED', failCd: limitCd });
    throw new AppError(CODE.CONFLICT, '오늘 받을 수 있는 횟수를 넘었습니다. 내일 다시 시도해 주세요.', {
      detailCd: 'SMS_LIMIT',
    });
  }

  // ⑦ 발송 — 문구는 임시(법무 확인 후 확정)
  const text = `[공간다원] ${platform.platformNm} 앱 설치 ${platform.playStoreUrl}`;
  const sent = await sendSms({ to, text });

  // ⑧ 이력
  const sendStsCd = sent.ok ? 'SENT' : 'FAILED';
  await writeSmsLog({ platformId, mHash, iHash, sendStsCd, failCd: sent.ok ? null : 'PROVIDER' });
  return { sendStsCd };
}
