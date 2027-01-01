// Service_W_Dawon_AUT_LGN_DTL_020000 — 로그인 (WEB 일반 사용자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_AUT_LGN_DTL_020000 (로그인).md §3
// 자기 Query 파일만 호출합니다. 이메일·비밀번호·Refresh 토큰 원문은 이 요청 안에서만 쓰고 저장·로그에 남기지 않습니다.
// 2026-12-23 작성: 3.1 로그인, 3.2 토큰 갱신, 3.3 로그아웃, 3.4 회원 구분·허용 화면(F-15).
// 소켓: 기기 한도로 로그아웃된 기기 알림 notice:new 는 커밋 뒤 발신(2027-01-01, D-60). auth:logout 은 아직 없음(세션 종료는 다음 요청 때 확인).
// 권한 캐시 버전(pgmAuthVer)은 공통 인프라 requirePgmAuth 작성 전이라 0 을 돌려줍니다.
import { withTransaction } from '../../../../../common/db.js';
import { AppError, CODE } from '../../../../../common/response.js';
import { nextId } from '../../../../../common/idGenerator.js';
import { REFRESH_EXPIRE_DAYS, signAccessToken } from '../../../../../common/auth.js';
import {
  emailHash,
  encrypt,
  hashPassword,
  needsPasswordRehash,
  newRefreshToken,
  refreshTokenHash,
  verifyPassword,
} from '../../../../../common/crypto.js';
import * as Q from '../../../../../queries/web/user/dawon/aut/Query_W_Dawon_AUT_LGN_DTL_020000.js';
import { emitNotices } from '../../../../../socket/socketServer.js';

const SYSTEM_USER = 'SYSTEM';
const PGM_AUTH_VER = 0;
const DEVICE_LIMIT = { PHONE: 2, TABLET: 1, PC: 1 };
const REFRESH_RACE_SEC = 30; // 직전 토큰이 이 시간 안에 다시 오면 탭 동시 갱신으로 보고 세션을 끊지 않음
const LOGIN_FAIL_MESSAGE = '이메일 또는 비밀번호가 맞지 않습니다.';

// 없는 이메일에도 비밀번호 확인 시간을 비슷하게 쓰기 위한 가짜 해시 (원문 의미 없음)
let dummyHashPromise = null;
function dummyHash() {
  if (!dummyHashPromise) dummyHashPromise = hashPassword(`dummy-${Date.now()}`);
  return dummyHashPromise;
}

/** 허용 화면 목록 판정 — DENY 우선, 행이 없으면 목록에 없음(차단) */
async function loadPgmAuth(tx, { userId, userTypeCd }) {
  const rows = await tx.query(Q.Query_W_Dawon_AUT_LGN_DTL_020000_000012, [userTypeCd, userId]);
  return rows
    .filter((r) => r.typeEffectCd !== 'DENY' && r.userEffectCd !== 'DENY')
    .map((r) => r.pgmId);
}

async function endSession(tx, { sessionId, stsCd, reason, modUserId }) {
  await tx.query(Q.Query_W_Dawon_AUT_LGN_DTL_020000_000008, [stsCd, reason, modUserId, sessionId]);
}

/**
 * 3.1 로그인
 * 실패 횟수 갱신은 커밋해야 하므로, 트랜잭션 안에서는 결과 객체만 돌려주고 오류는 커밋 뒤에 던집니다.
 * 기기 한도 초과(4090)는 MD 대로 롤백(트랜잭션 안에서 throw)합니다.
 * 반환: { accessToken, refreshToken(쿠키용), user, mobileVerifyRequiredYn, pgmAuth, pgmAuthVer }
 */
export async function login({ email, password, device, revokeSessionId, ip }) {
  const eHash = emailHash(email);
  const ipEnc = encrypt(String(ip ?? ''));

  const notices = [];
  const result = await withTransaction(async (tx) => {
    // ① 회원 잠금 조회
    const [user] = await tx.query(Q.Query_W_Dawon_AUT_LGN_DTL_020000_000001, [eHash]);
    if (!user) {
      await verifyPassword(password, await dummyHash());
      return { failCd: 'NO_USER' };
    }

    // ② 잠금 중
    if (Number(user.lockRemainSec) > 0) {
      return { failCd: 'LOCKED', lockRemainSec: Number(user.lockRemainSec) };
    }

    // ③ 비밀번호 확인 → 실패 횟수 +1 (5회면 10분 잠금)
    const passOk = await verifyPassword(password, user.pwdHash);
    if (!passOk) {
      await tx.query(Q.Query_W_Dawon_AUT_LGN_DTL_020000_000002, [SYSTEM_USER, user.userId]);
      const nextCnt = Number(user.loginFailCnt) + 1;
      return nextCnt >= 5 ? { failCd: 'LOCKED_NOW', lockRemainSec: 600 } : { failCd: 'BAD_PASSWORD' };
    }

    // 이용 중지 회원 (비밀번호가 맞을 때만 알려 줌)
    if (user.userStsCd !== 'ACTIVE') return { failCd: 'INACTIVE' };

    // ④ 성공 갱신 (재해시 필요하면 새 해시)
    const newPwdHash = needsPasswordRehash(user.pwdHash) ? await hashPassword(password) : null;
    await tx.query(Q.Query_W_Dawon_AUT_LGN_DTL_020000_000003, [newPwdHash, newPwdHash, user.userId, user.userId]);

    // ⑤ 같은 기기 재로그인 → 기존 세션 종료 (한도를 차지하지 않음)
    const sameDevice = await tx.query(Q.Query_W_Dawon_AUT_LGN_DTL_020000_000005, [user.userId, device.deviceUuid]);
    for (const s of sameDevice) {
      await endSession(tx, { sessionId: s.sessionId, stsCd: 'LOGOUT', reason: '같은 기기 재로그인', modUserId: user.userId });
    }

    // ⑥ 같은 유형 활성 세션 → 한도 확인
    const limit = DEVICE_LIMIT[device.deviceTypeCd] ?? 1;
    const sessions = await tx.query(Q.Query_W_Dawon_AUT_LGN_DTL_020000_000006, [user.userId, device.deviceTypeCd]);
    const revoked = [];
    if (sessions.length >= limit) {
      if (!revokeSessionId) {
        throw new AppError(CODE.CONFLICT, '로그인할 기기를 정해 주세요.', {
          detailCd: 'DEVICE_LIMIT',
          data: {
            deviceLimit: {
              deviceTypeCd: device.deviceTypeCd,
              limitCnt: limit,
              sessions: sessions.map((s) => ({
                sessionId: s.sessionId,
                deviceNm: s.deviceNm,
                osNm: s.osNm,
                lastUseDt: s.lastUseDt,
              })),
            },
          },
        });
      }
      if (!sessions.some((s) => s.sessionId === revokeSessionId)) {
        throw new AppError(CODE.BAD_REQUEST, '로그아웃할 기기를 다시 골라 주세요.', { detailCd: 'REVOKE_SESSION_INVALID' });
      }
      // ⑦ 고른 기기 + (그래도 넘치면) 가장 오래 쓰지 않은 기기 순으로 종료
      const order = [
        revokeSessionId,
        ...sessions.filter((s) => s.sessionId !== revokeSessionId).map((s) => s.sessionId).reverse(),
      ];
      const needCnt = sessions.length - limit + 1;
      for (const sid of order.slice(0, needCnt)) {
        await endSession(tx, { sessionId: sid, stsCd: 'REVOKED', reason: '기기 한도 초과', modUserId: user.userId });
        const target = sessions.find((s) => s.sessionId === sid);
        const noticeId = await nextId(tx, 'TB_NOTICE_MSG');
        const noticeTitle = '다른 기기에서 로그인해 로그아웃되었습니다';
        notices.push({ userId: user.userId, noticeId, noticeTitle });
        await tx.query(Q.Query_W_Dawon_AUT_LGN_DTL_020000_000011, [
          noticeId,
          user.userId,
          noticeTitle,
          `${target?.deviceNm || '이전 기기'}에서 로그아웃되었습니다. 본인이 아니라면 비밀번호를 바꿔 주세요.`,
          sid,
          user.userId,
          user.userId,
        ]);
        revoked.push(sid);
      }
    }

    // ⑧ 세션 등록 → (재해시면) 비밀번호 이력 → 허용 화면 → JWT
    const refreshToken = newRefreshToken();
    const sessionId = await nextId(tx, 'TB_USER_SESSION');
    await tx.query(Q.Query_W_Dawon_AUT_LGN_DTL_020000_000007, [
      sessionId,
      user.userId,
      device.deviceTypeCd,
      device.deviceUuid,
      device.deviceNm,
      device.osNm,
      device.appVer,
      refreshTokenHash(refreshToken),
      REFRESH_EXPIRE_DAYS,
      device.pushToken,
      ipEnc,
      user.userId,
      user.userId,
    ]);
    if (newPwdHash) {
      const pwdHistId = await nextId(tx, 'TB_USER_PWD_HIST');
      await tx.query(Q.Query_W_Dawon_AUT_LGN_DTL_020000_000004, [
        pwdHistId,
        user.userId,
        newPwdHash,
        sessionId,
        device.deviceTypeCd,
        device.deviceNm,
        device.osNm,
        device.appVer,
        ipEnc,
        user.userId,
        user.userId,
      ]);
    }
    const pgmAuth = await loadPgmAuth(tx, user);

    const accessToken = signAccessToken({
      userId: user.userId,
      sessionId,
      userRoleCd: user.userRoleCd,
      userTypeCd: user.userTypeCd,
    });
    return {
      accessToken,
      refreshToken,
      user: { userNm: user.userNm, userRoleCd: user.userRoleCd, userTypeCd: user.userTypeCd },
      mobileVerifyRequiredYn: user.mobileVerifyRequiredYn,
      pgmAuth,
      pgmAuthVer: PGM_AUTH_VER,
      revokedSessionIds: revoked, // 소켓 auth:logout 대상 (소켓 서버 작성 후 사용)
    };
  });

  // 커밋 뒤 실패 응답
  switch (result.failCd) {
    case 'NO_USER':
    case 'BAD_PASSWORD':
      throw new AppError(CODE.UNAUTHORIZED, LOGIN_FAIL_MESSAGE, { detailCd: 'LOGIN_FAILED' });
    case 'LOCKED':
    case 'LOCKED_NOW': {
      const min = Math.max(1, Math.ceil(result.lockRemainSec / 60));
      const msg = result.failCd === 'LOCKED_NOW'
        ? `비밀번호를 5번 틀려 ${min}분 동안 로그인할 수 없습니다.`
        : `로그인이 잠겨 있습니다. ${min}분 뒤에 다시 시도해 주세요.`;
      throw new AppError(CODE.FORBIDDEN, msg, { detailCd: 'LOGIN_LOCKED', data: { lockRemainMin: min } });
    }
    case 'INACTIVE':
      throw new AppError(CODE.FORBIDDEN, '이용이 중지된 계정입니다. 고객센터에 문의해 주세요.', { detailCd: 'USER_INACTIVE' });
    default:
      emitNotices(notices);
      return result;
  }
}

/**
 * 3.2 토큰 갱신 (교체·연장)
 * 반환: { accessToken, refreshToken(쿠키용), user, mobileVerifyRequiredYn, pgmAuth, pgmAuthVer }
 * 실패: 4010 + detailCd (REFRESH_INVALID·REFRESH_REUSED·SESSION_ENDED·REFRESH_RACE)
 */
export async function refresh({ refreshToken, pushToken, ip }) {
  const rHash = refreshTokenHash(refreshToken);
  const ipEnc = encrypt(String(ip ?? ''));

  const result = await withTransaction(async (tx) => {
    const [s] = await tx.query(Q.Query_W_Dawon_AUT_LGN_DTL_020000_000009, [rHash, rHash, rHash]);
    if (!s) return { failCd: 'REFRESH_INVALID' };

    if (s.matchCd === 'PREV') {
      // 다른 탭이 방금 교체한 경우는 세션을 끊지 않음
      if (s.sessionStsCd === 'ACTIVE' && Number(s.lastUseSec) <= REFRESH_RACE_SEC) return { failCd: 'REFRESH_RACE' };
      await endSession(tx, { sessionId: s.sessionId, stsCd: 'REVOKED', reason: 'Refresh 토큰 재사용 감지', modUserId: SYSTEM_USER });
      return { failCd: 'REFRESH_REUSED', revokedSessionIds: [s.sessionId] };
    }

    if (s.sessionStsCd !== 'ACTIVE' || s.aliveYn !== 'Y' || s.userStsCd !== 'ACTIVE' || s.delYn !== 'N') {
      return { failCd: 'SESSION_ENDED' };
    }

    const newToken = newRefreshToken();
    await tx.query(Q.Query_W_Dawon_AUT_LGN_DTL_020000_000010, [
      refreshTokenHash(newToken),
      REFRESH_EXPIRE_DAYS,
      ipEnc,
      pushToken,
      s.userId,
      s.sessionId,
    ]);
    const pgmAuth = await loadPgmAuth(tx, s);
    const accessToken = signAccessToken({
      userId: s.userId,
      sessionId: s.sessionId,
      userRoleCd: s.userRoleCd,
      userTypeCd: s.userTypeCd,
    });
    return {
      accessToken,
      refreshToken: newToken,
      user: { userNm: s.userNm, userRoleCd: s.userRoleCd, userTypeCd: s.userTypeCd },
      mobileVerifyRequiredYn: s.mobileVerifyRequiredYn,
      pgmAuth,
      pgmAuthVer: PGM_AUTH_VER,
    };
  });

  if (result.failCd) {
    const message = result.failCd === 'REFRESH_RACE' ? '잠시 후 다시 시도해 주세요.' : '로그인이 끝났습니다. 다시 로그인해 주세요.';
    throw new AppError(CODE.UNAUTHORIZED, message, { detailCd: result.failCd });
  }
  return result;
}

/** 3.3 로그아웃 — 현재 세션 LOGOUT, 푸시 토큰 삭제 */
export async function logout({ userId, sessionId }) {
  await withTransaction(async (tx) => {
    await endSession(tx, { sessionId, stsCd: 'LOGOUT', reason: '로그아웃', modUserId: userId });
  });
  return {};
}
