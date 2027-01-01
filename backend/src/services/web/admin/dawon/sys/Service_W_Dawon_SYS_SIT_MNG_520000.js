// Service_W_Dawon_SYS_SIT_MNG_520000 — 사이트·키 관리 (WEB 관리자 전용, SYS)
// 거래별 MD: docs/Web/Dawon/W_Dawon_SYS_SIT_MNG_520000 (사이트·키 관리).md §3 · 2027-01-01 작성 (D-66)
// 비밀값 원문은 /keys/reveal 응답에만 있습니다. 로그·알림·소켓·오류 문구에 넣지 않습니다.
import { query, withTransactionRetry } from '../../../../../common/db.js';
import { nextId } from '../../../../../common/idGenerator.js';
import { CODE } from '../../../../../common/response.js';
import { msgError } from '../../../../../common/message.js';
import { codeNamer, codesOf } from '../../../../../common/code.js';
import { assertStaff, limitOf } from '../../../../../common/adminInput.js';
import { decryptSiteSecret, encrypt, encryptSiteSecret, ipHash, maskEncrypted, verifyPassword } from '../../../../../common/crypto.js';
import { secretTail } from '../../../../../common/siteKeyRule.js';
import * as Q from '../../../../../queries/web/admin/dawon/sys/Query_W_Dawon_SYS_SIT_MNG_520000.js';

const MAX_PWD_FAIL = 5;
const LOCK_MIN = 10;
export const REVEAL_SEC = 30;
const num = (v) => (v === null || v === undefined ? null : Number(v));

/** 암호화·복호화 설정 오류는 내용 없이 알림 */
async function guard(fn) {
  try {
    return fn();
  } catch (e) {
    console.error('[SITE_KEY] 비밀값을 처리하지 못했습니다:', e.code || e.name);
    throw await msgError(CODE.SERVER_ERROR, 'SYS_E_0013');
  }
}
const enc = (siteKeyId, field, plain) => (plain ? guard(() => encryptSiteSecret(plain, `${siteKeyId}:${field}`)) : null);
const dec = (siteKeyId, field, v) => (v ? guard(() => decryptSiteSecret(v, `${siteKeyId}:${field}`)) : null);

async function addLog(tx, { auth, ip, siteId, siteKeyId = null, logTypeCd, reasonCn = null }) {
  await tx.query(Q.Query_W_Dawon_SYS_SIT_MNG_520000_000011, [
    await nextId(tx, 'TB_SITE_KEY_LOG'), siteKeyId, siteId, logTypeCd, reasonCn, encrypt(String(ip ?? '')), ipHash(ip), auth.userId, auth.userId,
  ]);
}

/** 3.1 사이트 목록 + 만료 건수 + 고를 항목 */
export async function getList({ auth, siteOwnerCd, siteTypeCd, platformNm, keyword, ...paging }) {
  await assertStaff(auth);
  const like = keyword ? `%${keyword}%` : null;
  const p = [siteOwnerCd, siteOwnerCd, siteTypeCd, siteTypeCd, platformNm, platformNm, like, like, like];
  const [rows, [cnt], exp, owners, types, keyTypes, logTypes, staffs, platforms, ownerNm, typeNm] = await Promise.all([
    query(Q.Query_W_Dawon_SYS_SIT_MNG_520000_000001, [...p, ...limitOf(paging)]), query(Q.Query_W_Dawon_SYS_SIT_MNG_520000_000002, p),
    query(Q.Query_W_Dawon_SYS_SIT_MNG_520000_000013, ['30']),
    codesOf('SITE_OWNER'), codesOf('SITE_TYPE'), codesOf('SITE_KEY_TYPE'), codesOf('SITE_LOG_TYPE'),
    query(Q.Query_W_Dawon_SYS_SIT_MNG_520000_000017), query(Q.Query_W_Dawon_SYS_SIT_MNG_520000_000018), codeNamer('SITE_OWNER'), codeNamer('SITE_TYPE'),
  ]);
  const left = exp.filter((k) => k.keyStsCd !== 'EXPIRED');
  return {
    ...paging, totalCnt: Number(cnt.totalCnt),
    expire30Cnt: left.length, expire7Cnt: left.filter((k) => Number(k.remainDays) <= 7).length, expiredCnt: exp.length - left.length,
    expiring: exp.map((k) => ({ ...k, remainDays: num(k.remainDays) })),
    options: { owners, types, keyTypes, logTypes, staffs, platforms: platforms.map((x) => x.platformNm) },
    list: rows.map((r) => ({ ...r, keyCnt: Number(r.keyCnt), siteOwnerNm: ownerNm(r.siteOwnerCd), siteTypeNm: typeNm(r.siteTypeCd), minExpireDt: r.minExpireDt?.slice(0, 10) ?? null })),
  };
}

async function lockSite(tx, siteId, modDt) {
  const [site] = await tx.query(Q.Query_W_Dawon_SYS_SIT_MNG_520000_000016, [siteId]);
  if (!site) throw await msgError(CODE.NOT_FOUND, 'SYS_E_0009');
  if (modDt !== undefined && site.modDt !== modDt) throw await msgError(CODE.CONFLICT, 'COM_E_0005');
  return site;
}

/** 3.2 사이트 상세·키 목록 */
export async function getDetail({ auth, siteId }) {
  await assertStaff(auth);
  const [site] = await query(Q.Query_W_Dawon_SYS_SIT_MNG_520000_000016, [siteId]);
  if (!site) throw await msgError(CODE.NOT_FOUND, 'SYS_E_0009');
  const [keys, typeNm, stsNm] = await Promise.all([query(Q.Query_W_Dawon_SYS_SIT_MNG_520000_000003, [siteId]), codeNamer('SITE_KEY_TYPE'), codeNamer('SITE_KEY_STS')]);
  return { site, keys: keys.map((k) => ({ ...k, remainDays: num(k.remainDays), keyTypeNm: typeNm(k.keyTypeCd), keyStsNm: stsNm(k.keyStsCd) })) };
}

const siteParams = (v) => [v.siteOwnerCd, v.platformNm, v.siteTypeCd, v.siteNm, v.siteUrl, v.mgrUserId, v.memoCn, v.useYn];
async function assertManager(tx, mgrUserId) {
  if (mgrUserId && !(await tx.query(Q.Query_W_Dawon_SYS_SIT_MNG_520000_000017)).some((s) => s.userId === mgrUserId)) throw await msgError(CODE.BAD_REQUEST, 'COM_E_0003', ['담당 직원']);
}

/** 3.3 사이트 등록 */
export async function createSite({ auth, ip, v }) {
  await assertStaff(auth);
  return withTransactionRetry(async (tx) => {
    await assertManager(tx, v.mgrUserId);
    const siteId = await nextId(tx, 'TB_SITE');
    await tx.query(Q.Query_W_Dawon_SYS_SIT_MNG_520000_000004, [siteId, ...siteParams(v), auth.userId, auth.userId]);
    await addLog(tx, { auth, ip, siteId, logTypeCd: 'CREATE' });
    return { siteId };
  });
}

/** 3.4 사이트 수정 */
export async function updateSite({ auth, ip, siteId, modDt, v }) {
  await assertStaff(auth);
  return withTransactionRetry(async (tx) => {
    const cur = await lockSite(tx, siteId, modDt);
    if (v.mgrUserId !== cur.mgrUserId) await assertManager(tx, v.mgrUserId); // 그만둔 담당자를 그대로 두는 것은 허용
    await tx.query(Q.Query_W_Dawon_SYS_SIT_MNG_520000_000005, [...siteParams(v), auth.userId, siteId]);
    await addLog(tx, { auth, ip, siteId, logTypeCd: 'UPDATE' });
    return { siteId };
  });
}

/** 3.5 사이트 삭제 — 키도 함께 폐기 */
export async function removeSite({ auth, ip, siteId, modDt, reasonCn }) {
  await assertStaff(auth);
  return withTransactionRetry(async (tx) => {
    await lockSite(tx, siteId, modDt);
    await tx.query(Q.Query_W_Dawon_SYS_SIT_MNG_520000_000006, [auth.userId, siteId]);
    await tx.query(Q.Query_W_Dawon_SYS_SIT_MNG_520000_000010, [auth.userId, siteId, null, null]);
    await addLog(tx, { auth, ip, siteId, logTypeCd: 'DELETE', reasonCn });
    return { siteId };
  });
}

// 만료일은 그날 끝까지 쓸 수 있는 것으로 봅니다
const expireAt = (day) => (day ? `${day} 23:59:59` : null);
const stsOf = (expireDt) => (expireDt && Date.parse(`${expireDt.replace(' ', 'T')}+09:00`) <= Date.now() ? 'EXPIRED' : 'ACTIVE');

/** 3.6 키 등록 */
export async function createKey({ auth, ip, siteId, keyTypeCd, v }) {
  await assertStaff(auth);
  return withTransactionRetry(async (tx) => {
    await lockSite(tx, siteId);
    const siteKeyId = await nextId(tx, 'TB_SITE_KEY');
    const exp = expireAt(v.expireDt);
    await tx.query(Q.Query_W_Dawon_SYS_SIT_MNG_520000_000007, [
      siteKeyId, siteId, keyTypeCd, v.keyNm, await enc(siteKeyId, 'LOGIN_ID', v.loginId), await enc(siteKeyId, 'SECRET', v.secret), secretTail(keyTypeCd, v.secret),
      v.envVarNm, v.usePlaceCn, v.issueDt, exp, v.alertDays, stsOf(exp), auth.userId, auth.userId,
    ]);
    await addLog(tx, { auth, ip, siteId, siteKeyId, logTypeCd: 'CREATE' });
    return { siteKeyId };
  });
}

async function lockKey(tx, siteKeyId, modDt) {
  const [key] = await tx.query(Q.Query_W_Dawon_SYS_SIT_MNG_520000_000009, [siteKeyId]);
  if (!key) throw await msgError(CODE.NOT_FOUND, 'SYS_E_0010');
  if (modDt !== undefined && key.modDt !== modDt) throw await msgError(CODE.CONFLICT, 'COM_E_0005');
  return key;
}

/** 3.7 키 수정·교체 — 새 비밀값이 있으면 교체. 이전 값은 남기지 않음. 로그인 ID 는 새로 적은 때만 바꿈 */
export async function updateKey({ auth, ip, siteKeyId, modDt, v, reasonCn }) {
  await assertStaff(auth);
  return withTransactionRetry(async (tx) => {
    const cur = await lockKey(tx, siteKeyId, modDt);
    const exp = expireAt(v.expireDt);
    const rotated = Boolean(v.secret);
    await tx.query(Q.Query_W_Dawon_SYS_SIT_MNG_520000_000008, [
      v.keyNm, v.loginId ? await enc(siteKeyId, 'LOGIN_ID', v.loginId) : cur.loginIdEnc,
      rotated ? await enc(siteKeyId, 'SECRET', v.secret) : cur.secretEnc, rotated ? secretTail(cur.keyTypeCd, v.secret) : cur.secretTail,
      v.envVarNm, v.usePlaceCn, v.issueDt, exp, exp, v.alertDays, stsOf(exp), rotated ? 'Y' : 'N', auth.userId, siteKeyId,
    ]);
    await addLog(tx, { auth, ip, siteId: cur.siteId, siteKeyId, logTypeCd: rotated ? 'ROTATE' : 'UPDATE', reasonCn });
    return { siteKeyId };
  });
}

/** 3.8 키 폐기 */
export async function removeKey({ auth, ip, siteKeyId, modDt, reasonCn }) {
  await assertStaff(auth);
  return withTransactionRetry(async (tx) => {
    const cur = await lockKey(tx, siteKeyId, modDt);
    await tx.query(Q.Query_W_Dawon_SYS_SIT_MNG_520000_000010, [auth.userId, cur.siteId, siteKeyId, siteKeyId]);
    await addLog(tx, { auth, ip, siteId: cur.siteId, siteKeyId, logTypeCd: 'DELETE', reasonCn });
    return { siteKeyId };
  });
}

/** 본인 비밀번호 확인 — 틀린 횟수는 커밋해야 하므로 오류를 돌려주고 커밋 뒤에 던짐. 4010 은 로그인 만료로 처리되므로 쓰지 않음 */
async function checkPassword(tx, userId, pwd) {
  const locked = (min) => msgError(CODE.FORBIDDEN, 'AUT_E_0022', [min], { lockRemainMin: min });
  const [user] = await tx.query(Q.Query_W_Dawon_SYS_SIT_MNG_520000_000014, [userId]);
  if (Number(user.lockRemainSec) > 0) return locked(Math.ceil(Number(user.lockRemainSec) / 60));
  if (await verifyPassword(pwd, user.pwdHash)) return null;
  await tx.query(Q.Query_W_Dawon_SYS_SIT_MNG_520000_000015, [userId, userId]);
  const remainCnt = MAX_PWD_FAIL - Number(user.loginFailCnt) - 1;
  return remainCnt > 0 ? msgError(CODE.BAD_REQUEST, 'AUT_E_0021', [remainCnt], { remainCnt }) : locked(LOCK_MIN);
}

/** 3.9 원문 보기·복사 — 이력이 저장된 뒤에만 원문을 돌려줌 */
export async function reveal({ auth, ip, siteKeyId, pwd, logTypeCd, reasonCn }) {
  await assertStaff(auth);
  const r = await withTransactionRetry(async (tx) => {
    const error = await checkPassword(tx, auth.userId, pwd);
    if (error) return { error };
    const key = await lockKey(tx, siteKeyId);
    if (!key.secretEnc && !key.loginIdEnc) throw await msgError(CODE.NOT_FOUND, 'SYS_E_0014');
    const data = { loginId: await dec(siteKeyId, 'LOGIN_ID', key.loginIdEnc), secret: await dec(siteKeyId, 'SECRET', key.secretEnc), revealSec: REVEAL_SEC };
    await addLog(tx, { auth, ip, siteId: key.siteId, siteKeyId, logTypeCd, reasonCn });
    return { data };
  });
  if (r.error) throw r.error;
  return r.data;
}

/** 3.10 이력 */
export async function getLogs({ auth, siteId, siteKeyId, logTypeCd, fromDt, toDt, ...paging }) {
  await assertStaff(auth);
  const [rows, typeNm] = await Promise.all([
    query(Q.Query_W_Dawon_SYS_SIT_MNG_520000_000012, [siteId, siteId, siteKeyId, siteKeyId, logTypeCd, logTypeCd, fromDt, toDt, ...limitOf(paging)]),
    codeNamer('SITE_LOG_TYPE'),
  ]);
  return { ...paging, totalCnt: Number(rows[0]?.totalCnt ?? 0), list: rows.map(({ ipEnc, totalCnt, ...r }) => ({ ...r, logTypeNm: typeNm(r.logTypeCd), ipMasked: maskEncrypted(ipEnc, 'IP') })) };
}
