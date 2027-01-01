// Service_W_Dawon_AUT_DEV_LST_030000 — 로그인 기기 관리 (WEB 일반 사용자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_AUT_DEV_LST_030000 (로그인 기기 관리).md §3 · 2027-01-01 작성 (D-62)
// 자기 Query 파일만 호출합니다. IP 는 마스킹해서만 내려 줍니다. 소켓: 커밋 뒤 auth:logout.
import { query, withTransaction } from '../../../../../common/db.js';
import { CODE } from '../../../../../common/response.js';
import { badInput, msgError } from '../../../../../common/message.js';
import { codeNamer } from '../../../../../common/code.js';
import { maskEncrypted } from '../../../../../common/crypto.js';
import * as Q from '../../../../../queries/web/user/dawon/aut/Query_W_Dawon_AUT_DEV_LST_030000.js';
import { emitSessionLogout } from '../../../../../socket/socketServer.js';

const DEVICE_LIMIT = { PHONE: 2, TABLET: 1, PC: 1 }; // 로그인 화면과 같은 한도 (D-09)

/** 3.1 로그인 기기·비밀번호 이력 */
export async function getDevices({ userId, sessionId }) {
  const [sessions, hists, deviceNm, stsNm, chgNm] = await Promise.all([
    query(Q.Query_W_Dawon_AUT_DEV_LST_030000_000001, [userId]),
    query(Q.Query_W_Dawon_AUT_DEV_LST_030000_000002, [userId]),
    codeNamer('DEVICE_TYPE'),
    codeNamer('SESSION_STS'),
    codeNamer('PWD_CHG_TYPE'),
  ]);
  return {
    sessions: sessions.map(({ lastIpEnc, ...s }) => ({
      ...s,
      deviceTypeNm: deviceNm(s.deviceTypeCd),
      sessionStsNm: stsNm(s.sessionStsCd),
      ipMasked: maskEncrypted(lastIpEnc, 'IP'),
      currentYn: s.sessionId === sessionId ? 'Y' : 'N',
    })),
    limits: Object.entries(DEVICE_LIMIT).map(([cd, limitCnt]) => ({
      deviceTypeCd: cd,
      deviceTypeNm: deviceNm(cd),
      limitCnt,
      useCnt: sessions.filter((s) => s.deviceTypeCd === cd && s.sessionStsCd === 'ACTIVE').length,
    })),
    pwdHists: hists.map(({ chgIpEnc, ...h }) => ({ ...h, pwdChgTypeNm: chgNm(h.pwdChgTypeCd), ipMasked: maskEncrypted(chgIpEnc, 'IP') })),
  };
}

/** 3.2 다른 기기 로그아웃 — 이미 끝난 기기는 건너뜀. 내 기기가 하나도 없으면 4040 */
export async function logoutDevices({ userId, sessionId, sessionIds }) {
  if (sessionIds.includes(sessionId)) throw await badInput('AUT_E_0026');
  const ids = await withTransaction(async (tx) => {
    const rows = await tx.query(Q.Query_W_Dawon_AUT_DEV_LST_030000_000003, [userId, sessionIds.join(',')]);
    if (!rows.length) throw await msgError(CODE.NOT_FOUND, 'AUT_E_0025');
    const targets = rows.map((r) => r.sessionId);
    await tx.query(Q.Query_W_Dawon_AUT_DEV_LST_030000_000004, ['본인이 다른 기기에서 로그아웃', userId, userId, targets.join(',')]);
    return targets;
  });
  emitSessionLogout(ids, 'USER_LOGOUT');
  return { revokedCnt: ids.length };
}
