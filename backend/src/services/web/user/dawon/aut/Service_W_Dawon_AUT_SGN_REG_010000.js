// Service_W_Dawon_AUT_SGN_REG_010000 — 회원 가입 (WEB 일반 사용자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_AUT_SGN_REG_010000 (회원 가입).md §3
// 자기 Query 파일만 호출합니다. 휴대전화 번호·인증번호 원문은 이 요청 안에서만 쓰고 저장·로그에 남기지 않습니다.
// 2026-12-23 작성: 3.1 인증번호 발송, 3.2 인증번호 확인, 3.3 이메일 중복 확인, 3.4 초대 코드 확인, 3.5 가입.
// 2027-01-01(D-61): 3.6 약관 버전, 3.7 약관 본문. 동의 버전은 화면 값을 믿지 않고 지금 시행 중인 버전과 비교합니다.
// 소켓: 번호 해제·초대 가입 알림 notice:new 는 커밋 뒤 발신(2027-01-01, D-60). friend:accepted 도 커밋 뒤(D-64).
import { query, withTransaction } from '../../../../../common/db.js';
import { CODE } from '../../../../../common/response.js';
import { badInput, msgError, msg } from '../../../../../common/message.js';
import { currentOf, readTermsHtml } from '../../../../../common/terms.js';
import { nextId } from '../../../../../common/idGenerator.js';
import { REFRESH_EXPIRE_DAYS, signAccessToken } from '../../../../../common/auth.js';
import {
  emailHash,
  encrypt,
  hashPassword,
  ipHash,
  mobileHash,
  newFriendCode,
  newRefreshToken,
  newVerifyToken,
  normalizeEmail,
  normalizeMobile,
  randomCode6,
  refreshTokenHash,
  safeEqualHex,
  smsCodeHash,
  verifyTokenHash,
} from '../../../../../common/crypto.js';
import { sendSms } from '../../../../../common/sms/smsSender.js';
import * as Q from '../../../../../queries/web/user/dawon/aut/Query_W_Dawon_AUT_SGN_REG_010000.js';
import { emitNotices, emitToUser } from '../../../../../socket/socketServer.js';

const PURPOSE_CD = 'JOIN';
const SYSTEM_USER = 'SYSTEM';
const EXPIRE_SEC = 180; // 인증번호 유효 3분
const RESEND_AFTER_SEC = 60; // 다시 받기 대기
const VERIFY_TOKEN_EXPIRE_SEC = 600; // 인증 토큰 10분 (가입 API 의 _000007 에서 확인)
const LIMIT_MOBILE_DAY = 5;
const LIMIT_IP_DAY = 20;
const MAX_TRY = 5;

/**
 * 3.1 인증번호 발송
 * ① 해시 ② 한도(번호 하루 5회·IP 하루 20회·60초) ③ 6자리 생성 → _000003 등록 → 커밋
 * ④ 알리고 발송 ⑤ 실패 시 _000020 무효화. 이미 가입된 번호인지는 응답에 넣지 않습니다.
 */
export async function sendJoinSms({ mobileNo, ip }) {
  await assertJoinOpen(await loadTerms()); // 가입을 받지 않을 때는 문자도 보내지 않음
  const to = normalizeMobile(mobileNo);
  const mHash = mobileHash(to);
  const iHash = ipHash(ip);
  const code = randomCode6();

  const smsAuthId = await withTransaction(async (tx) => {
    const [mobileCnt] = await tx.query(Q.Query_W_Dawon_AUT_SGN_REG_010000_000001, [mHash, PURPOSE_CD]);
    const [ipCnt] = await tx.query(Q.Query_W_Dawon_AUT_SGN_REG_010000_000002, [iHash]);

    const lastSendSec = mobileCnt.lastSendSec === null ? null : Number(mobileCnt.lastSendSec);
    if (lastSendSec !== null && lastSendSec < RESEND_AFTER_SEC) {
      throw await msgError(CODE.BAD_REQUEST, 'AUT_E_0009', [RESEND_AFTER_SEC - lastSendSec], { waitSec: RESEND_AFTER_SEC - lastSendSec });
    }
    if (Number(mobileCnt.dayCnt) >= LIMIT_MOBILE_DAY || Number(ipCnt.dayCnt) >= LIMIT_IP_DAY) {
      throw await badInput('AUT_E_0010');
    }

    const id = await nextId(tx, 'TB_AUTH_SMS');
    await tx.query(Q.Query_W_Dawon_AUT_SGN_REG_010000_000003, [
      id,
      mHash,
      PURPOSE_CD,
      smsCodeHash(id, code),
      EXPIRE_SEC,
      encrypt(String(ip ?? '')),
      iHash,
      SYSTEM_USER,
      SYSTEM_USER,
    ]);
    return id;
  });

  // ④ 커밋 후 발송 (90바이트 이내 단문)
  const sent = await sendSms({ to, text: `[공간다원] 인증번호 ${code} (3분 이내 입력)` });
  if (!sent.ok) {
    // ⑤ 발송 실패 — 이 인증번호는 쓸 수 없게 바로 만료
    await withTransaction((tx) => tx.query(Q.Query_W_Dawon_AUT_SGN_REG_010000_000020, [SYSTEM_USER, smsAuthId]));
    throw await msgError(CODE.SERVER_ERROR, 'AUT_E_0011');
  }

  return { smsAuthId, expireSec: EXPIRE_SEC, resendAfterSec: RESEND_AFTER_SEC };
}

/**
 * 3.2 인증번호 확인 → 인증 토큰
 * ① _000004 잠금 조회(없음·만료·인증 완료 4040, 5회 초과 4030)
 * ② 불일치: _000005 시도 +1 → 4000 + remainCnt ③ 일치: 토큰 발급, _000005 로 VERIFY_DT·토큰 해시 저장
 * 실패 시도도 기록해야 하므로 트랜잭션을 커밋한 뒤 오류를 돌려줍니다.
 */
export async function verifyJoinSms({ smsAuthId, code }) {
  const result = await withTransaction(async (tx) => {
    const rows = await tx.query(Q.Query_W_Dawon_AUT_SGN_REG_010000_000004, [smsAuthId, PURPOSE_CD]);
    const row = rows[0];
    if (!row || row.expiredYn === 'Y' || row.verifiedYn === 'Y') {
      return { error: await msgError(CODE.NOT_FOUND, 'AUT_E_0012') };
    }
    const tryCnt = Number(row.tryCnt);
    if (tryCnt >= MAX_TRY) {
      return { error: await msgError(CODE.FORBIDDEN, 'AUT_E_0013') };
    }

    if (!safeEqualHex(row.codeHash, smsCodeHash(row.smsAuthId, code))) {
      await tx.query(Q.Query_W_Dawon_AUT_SGN_REG_010000_000005, ['N', null, SYSTEM_USER, row.smsAuthId]);
      const remainCnt = Math.max(MAX_TRY - (tryCnt + 1), 0);
      return {
        error: await msgError(CODE.BAD_REQUEST, 'AUT_E_0014', [], { remainCnt }),
      };
    }

    const token = newVerifyToken();
    await tx.query(Q.Query_W_Dawon_AUT_SGN_REG_010000_000005, ['Y', verifyTokenHash(token), SYSTEM_USER, row.smsAuthId]);
    return { data: { verifyToken: token, expireSec: VERIFY_TOKEN_EXPIRE_SEC } };
  });

  if (result.error) throw result.error;
  return result.data;
}

// =====================================================================
// 3.3 이메일 중복 확인 · 3.4 초대 코드 확인 · 3.5 가입 (2026-12-23)
// =====================================================================

const REQUIRED_AGREES = ['TERMS', 'PRIVACY', 'AGE14'];
const AGREE_TYPES = [...REQUIRED_AGREES, 'MARKETING'];
const DOC_TYPES = ['TERMS', 'PRIVACY', 'MARKETING']; // 문서가 있는 항목 (AGE14 는 확인 문구만)
const AGE14_VER = '1.0';
const FRIEND_CD_RETRY = 5;

/** 항목별 지금 시행 중인 약관 — { TERMS: row|null, PRIVACY: …, MARKETING: … } (_000021) */
async function loadTerms() {
  const rows = await query(Q.Query_W_Dawon_AUT_SGN_REG_010000_000021);
  return Object.fromEntries(DOC_TYPES.map((cd) => [cd, currentOf(rows.filter((r) => r.termsTypeCd === cd))]));
}

const joinOpen = (terms) => REQUIRED_AGREES.every((cd) => cd === 'AGE14' || terms[cd]);
async function assertJoinOpen(terms) {
  if (!joinOpen(terms)) throw await msgError(CODE.CONFLICT, 'AUT_E_0020');
}

/** 3.6 지금 동의받는 약관 버전 — 선택 약관이 게시되지 않았으면 목록에서 빠짐 */
export async function getTerms() {
  const terms = await loadTerms();
  return {
    joinOpenYn: joinOpen(terms) ? 'Y' : 'N',
    terms: DOC_TYPES.filter((cd) => terms[cd]).map((cd) => ({ agreeTypeCd: cd, agreeVer: terms[cd].termsVer, draftYn: terms[cd].statusCd === 'DRAFT' ? 'Y' : 'N' })),
  };
}

/** 3.7 약관 본문 */
export async function getTermsView({ agreeTypeCd }) {
  const row = (await loadTerms())[agreeTypeCd];
  const html = row ? await readTermsHtml(row) : null;
  if (html === null) throw await msgError(CODE.NOT_FOUND, 'HOM_E_0001');
  return { agreeTypeCd, agreeVer: row.termsVer, draftYn: row.statusCd === 'DRAFT' ? 'Y' : 'N', effectDt: row.effectDt, html };
}

/** 비밀번호 규칙 — 화면(checkPassword)과 같음: 8~64자, 영문·숫자 포함, 이메일·휴대전화와 같으면 안 됨 */
export function isValidPassword(password, email, mobileNo) {
  if (typeof password !== 'string' || password.length < 8 || password.length > 64) return false;
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) return false;
  if (email && password.toLowerCase() === email.toLowerCase()) return false;
  if (mobileNo && password === mobileNo) return false;
  return true;
}

/** 3.3 이메일 중복 확인 — _000006 */
export async function checkEmail({ email }) {
  const rows = await query(Q.Query_W_Dawon_AUT_SGN_REG_010000_000006, [emailHash(email)]);
  return { availableYn: Number(rows[0].cnt) === 0 ? 'Y' : 'N' };
}

/** 3.4 초대 코드 확인 — _000015 (트랜잭션 밖 단건 조회) */
export async function getInvite({ inviteCd }) {
  const rows = await query(Q.Query_W_Dawon_AUT_SGN_REG_010000_000015, [inviteCd]);
  const row = rows[0];
  if (!row) throw await msgError(CODE.NOT_FOUND, 'AUT_E_0015');
  return { inviteTypeCd: row.inviteTypeCd, inviterNm: row.inviterNm, grpNm: row.grpNm, expireDt: row.expireDt };
}

/** 알림 등록 — _000018 */
async function addNotice(tx, notices, { rcvUserId, noticeTypeCd, noticeTitle, noticeCn, linkPgmId = null, refId = null, regUserId }) {
  const noticeId = await nextId(tx, 'TB_NOTICE_MSG');
  await tx.query(Q.Query_W_Dawon_AUT_SGN_REG_010000_000018, [
    noticeId,
    rcvUserId,
    noticeTypeCd,
    noticeTitle,
    noticeCn,
    linkPgmId,
    refId,
    regUserId,
    regUserId,
  ]);
  notices.push({ userId: rcvUserId, noticeId, noticeTitle });
}

/** 중복 키(이메일·휴대전화·친구 코드 동시 가입) → 4090 */
function isDuplicate(err) {
  return err && (err.code === 'ER_DUP_ENTRY' || err.errno === 1062);
}

/**
 * 3.5 가입 (단일 트랜잭션)
 * ① 인증 토큰 잠금·사용 처리(_000007·_000008), 휴대전화 해시 일치 확인 ② 이메일 중복(_000006)
 * ③ 같은 번호 기존 회원 번호 해제·알림(_000009·_000010·_000018) ④ 회원 등록(_000019·_000011)
 * ⑤ 약관(_000012) ⑥ 초대(_000015~_000018) ⑦ 세션(_000014) → 비밀번호 이력(_000013, 세션 FK) → JWT
 * 반환: { accessToken, refreshToken(쿠키용), user }
 */
export async function join({ verifyToken, email, password, userNm, mobileNo, agrees, inviteCd, inviteFriendYn, device, ip }) {
  // 동의한 버전이 지금 시행 중인 버전과 같은지 — 가입하는 사이 약관이 바뀌었으면 다시 읽고 동의
  const terms = await loadTerms();
  await assertJoinOpen(terms);
  const agreed = (cd) => agrees.find((a) => a.agreeTypeCd === cd && a.agreeYn === 'Y');
  if (DOC_TYPES.some((cd) => agreed(cd) && agreed(cd).agreeVer !== terms[cd]?.termsVer)) throw await msgError(CODE.CONFLICT, 'AUT_E_0019');

  const normEmail = normalizeEmail(email);
  const mobile = normalizeMobile(mobileNo);
  const pwdHash = await hashPassword(password); // 트랜잭션 밖에서 계산(약 0.1초, 잠금 시간 줄이기)
  const refreshToken = newRefreshToken();
  const ipEnc = encrypt(String(ip ?? ''));

  const notices = [];
  try {
    const joined = await withTransaction(async (tx) => {
      // ① 인증 토큰
      const tokenRows = await tx.query(Q.Query_W_Dawon_AUT_SGN_REG_010000_000007, [
        verifyTokenHash(verifyToken),
        PURPOSE_CD,
        VERIFY_TOKEN_EXPIRE_SEC,
      ]);
      const token = tokenRows[0];
      if (!token || token.mobileHash !== mobileHash(mobile)) {
        throw await msgError(CODE.UNAUTHORIZED, 'AUT_E_0016');
      }
      await tx.query(Q.Query_W_Dawon_AUT_SGN_REG_010000_000008, [SYSTEM_USER, token.smsAuthId]);

      // ② 이메일 중복
      const eHash = emailHash(normEmail);
      const [emailCnt] = await tx.query(Q.Query_W_Dawon_AUT_SGN_REG_010000_000006, [eHash]);
      if (Number(emailCnt.cnt) > 0) {
        throw await msgError(CODE.CONFLICT, 'AUT_E_0017');
      }

      // ④-1 회원번호 (기존 회원 알림의 등록자로도 씀)
      const userId = await nextId(tx, 'TB_USER');

      // ③ 같은 번호 기존 회원 — 번호 해제 + 알림
      const mHash = mobileHash(mobile);
      const owners = await tx.query(Q.Query_W_Dawon_AUT_SGN_REG_010000_000009, [mHash]);
      for (const owner of owners) {
        await tx.query(Q.Query_W_Dawon_AUT_SGN_REG_010000_000010, [userId, owner.userId]);
        await addNotice(tx, notices, {
          rcvUserId: owner.userId,
          noticeTypeCd: 'AUTH',
          noticeTitle: '휴대전화 번호가 해제되었습니다',
          noticeCn: '다른 회원이 같은 휴대전화 번호로 인증해 이 계정의 번호가 해제되었습니다. 다음 로그인 때 번호를 다시 인증해 주세요.',
          linkPgmId: 'W_Dawon_AUT_LGN_UPD_020100',
          regUserId: userId,
        });
      }

      // ⑥-1 초대 확인 (가입 전에 잠금 — 유효하지 않으면 초대 없이 가입)
      let invite = null;
      if (inviteCd) {
        const inviteRows = await tx.query(Q.Query_W_Dawon_AUT_SGN_REG_010000_000015, [inviteCd]);
        invite = inviteRows[0] || null;
      }

      // ④-2 친구 코드 (중복이면 다시 생성)
      let friendCd = null;
      for (let i = 0; i < FRIEND_CD_RETRY && !friendCd; i += 1) {
        const candidate = newFriendCode();
        const [cnt] = await tx.query(Q.Query_W_Dawon_AUT_SGN_REG_010000_000019, [candidate]);
        if (Number(cnt.cnt) === 0) friendCd = candidate;
      }
      if (!friendCd) throw await msgError(CODE.SERVER_ERROR, 'COM_E_0008');

      // ④-3 회원 등록
      await tx.query(Q.Query_W_Dawon_AUT_SGN_REG_010000_000011, [
        userId,
        encrypt(normEmail),
        eHash,
        encrypt(mobile),
        mHash,
        token.verifyDt,
        pwdHash,
        userNm,
        friendCd,
        invite ? invite.inviteId : null,
        userId,
        userId,
      ]);

      // ⑤ 약관 동의 (항목별 1행)
      for (const typeCd of AGREE_TYPES) {
        const ver = typeCd === 'AGE14' ? AGE14_VER : terms[typeCd]?.termsVer;
        if (!ver) continue; // 게시하지 않은 선택 약관
        const agreeId = await nextId(tx, 'TB_USER_AGREE');
        await tx.query(Q.Query_W_Dawon_AUT_SGN_REG_010000_000012, [
          agreeId,
          userId,
          typeCd,
          ver,
          agreed(typeCd) ? 'Y' : 'N',
          userId,
          userId,
        ]);
      }

      // ⑥-2 초대 가입 처리·친구·초대자 알림
      let friendYn = 'N';
      if (invite) {
        await tx.query(Q.Query_W_Dawon_AUT_SGN_REG_010000_000016, [userId, userId, invite.inviteId]);
        if (invite.inviteTypeCd === 'FRIEND' && inviteFriendYn !== 'N') {
          await tx.query(Q.Query_W_Dawon_AUT_SGN_REG_010000_000017, [
            userId, invite.inviterUserId, userId, userId,
            invite.inviterUserId, userId, userId, userId,
          ]);
          friendYn = 'Y';
        }
        // 그룹 초대 — 가입 요청을 만들어 두고, 새 회원이 받은 초대에서 수락하면 그룹 회원 (D-64)
        if (invite.inviteTypeCd === 'GROUP') {
          const [g] = await tx.query(Q.Query_W_Dawon_AUT_SGN_REG_010000_000022, [invite.refId, invite.inviterUserId]);
          if (g) {
            await tx.query(Q.Query_W_Dawon_AUT_SGN_REG_010000_000023, [invite.refId, userId, g.grpNm, g.grpTypeCd, g.grpDesc, invite.inviterUserId, invite.inviterUserId]);
            await addNotice(tx, notices, {
              rcvUserId: userId, noticeTypeCd: 'SYSTEM', noticeTitle: await msg('MBR_I_0004'), noticeCn: await msg('MBR_I_0005', invite.inviterNm, g.grpNm),
              linkPgmId: 'W_Dawon_MBR_INV_LST_020100', regUserId: invite.inviterUserId,
            });
          }
        }
        await addNotice(tx, notices, {
          rcvUserId: invite.inviterUserId,
          noticeTypeCd: invite.inviteTypeCd === 'FRIEND' ? 'FRIEND' : 'SYSTEM',
          noticeTitle: `${userNm}님이 초대로 가입했어요`,
          noticeCn: friendYn === 'Y' ? '이제 서로 친구입니다.' : null,
          refId: invite.inviteId,
          regUserId: userId,
        });
      }

      // ⑦ 세션 → 비밀번호 이력(세션 FK) → JWT
      const sessionId = await nextId(tx, 'TB_USER_SESSION');
      await tx.query(Q.Query_W_Dawon_AUT_SGN_REG_010000_000014, [
        sessionId,
        userId,
        device.deviceTypeCd,
        device.deviceUuid,
        device.deviceNm,
        device.osNm,
        device.appVer,
        refreshTokenHash(refreshToken),
        REFRESH_EXPIRE_DAYS,
        device.pushToken,
        ipEnc,
        userId,
        userId,
      ]);
      const pwdHistId = await nextId(tx, 'TB_USER_PWD_HIST');
      await tx.query(Q.Query_W_Dawon_AUT_SGN_REG_010000_000013, [
        pwdHistId,
        userId,
        pwdHash,
        sessionId,
        device.deviceTypeCd,
        device.deviceNm,
        device.osNm,
        device.appVer,
        ipEnc,
        userId,
        userId,
      ]);

      const accessToken = signAccessToken({ userId, sessionId, userRoleCd: 'USER' });
      return { accessToken, refreshToken, user: { userNm, friendCd }, friendYn, friendOf: friendYn === 'Y' ? { userId, inviterUserId: invite.inviterUserId } : null };
    });
    emitNotices(notices); // 커밋 뒤
    const { friendOf, ...result } = joined;
    if (friendOf) emitToUser(friendOf.inviterUserId, 'friend:accepted', { userId: friendOf.userId }); // 초대한 사람의 친구 목록 (D-64)
    return result;
  } catch (err) {
    if (isDuplicate(err)) {
      throw await msgError(CODE.CONFLICT, 'AUT_E_0018');
    }
    throw err;
  }
}
