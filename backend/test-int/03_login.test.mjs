// 비밀번호·기기·기록 삭제 (D-62) — npm run test:int 로 실행 (2027-01-01, D-69)
import { C, H, PW, ck, finish, io, pool, query, withTransaction } from './lib.mjs';
import { runAuthCleanup } from '../src/batch/authCleanupBatch.js';
let ip = 1;
const call = async (m, p, b, { t, cookie } = {}) => {
  const r = await fetch(H + p, {
    method: m,
    headers: {
      'Content-Type': 'application/json',
      'X-Forwarded-For': `10.9.${ip >> 8}.${ip++ & 255}`,
      ...(t ? { Authorization: 'Bearer ' + t } : {}),
      ...(cookie ? { Cookie: cookie } : {}),
    },
    body: b ? JSON.stringify(b) : undefined,
  });
  const j = await r.json();
  j.cookie = r.headers.get('set-cookie')?.split(';')[0];
  return j;
};
const U = '/api/web/dawon/aut/lgn/upd/020100',
  D = '/api/web/dawon/aut/dev/lst/030000',
  L = '/api/web/dawon/aut/lgn/dtl/020000';
const ids = ['900000000000001', '900000000000002'],
  mails = ['t3a@example.test', 't3b@example.test'],
  mob = ['01000009001', '01000009002', '01000009003'];
const mkUser = async (i) => {
  const h = await C.hashPassword(PW);
  await query(
    `INSERT INTO TB_USER (USER_ID,EMAIL_ENC,EMAIL_HASH,MOBILE_ENC,MOBILE_HASH,PWD_HASH,USER_NM,FRIEND_CD,REG_USER_ID,MOD_USER_ID) VALUES (?,?,?,?,?,?,?,?,'SYSTEM','SYSTEM')`,
    [ids[i], C.encrypt(mails[i]), C.emailHash(mails[i]), C.encrypt(mob[i]), C.mobileHash(mob[i]), h, '시험' + i, 'TST3000' + i],
  );
  await query(
    `INSERT INTO TB_USER_PWD_HIST (PWD_HIST_ID,USER_ID,PWD_CHG_TYPE_CD,PWD_HASH,CHG_DT,REG_USER_ID,MOD_USER_ID) VALUES (?,?,'JOIN',?,DATE_SUB(NOW(),INTERVAL 1 DAY),'SYSTEM','SYSTEM')`,
    ['PH800000000' + i, ids[i], h],
  );
};
let error;
const login = (i, uuid, pw = PW, x = {}) => call('POST', L, { email: mails[i], password: pw, device: { deviceUuid: uuid, deviceNm: '시험 ' + uuid, osNm: 'Windows' }, ...x });
const setCode = async (id) => {
  await new Promise((r) => setTimeout(r, 80));
  await query('UPDATE TB_AUTH_SMS SET CODE_HASH=?,EXPIRE_DT=DATE_ADD(NOW(),INTERVAL 3 MINUTE) WHERE SMS_AUTH_ID=?', [C.smsCodeHash(id, '123456'), id]);
};
const last = async (m) => (await query('SELECT SMS_AUTH_ID id FROM TB_AUTH_SMS WHERE MOBILE_HASH=? ORDER BY SMS_AUTH_ID DESC LIMIT 1', [C.mobileHash(m)]))[0].id;
const age = (m) => query('UPDATE TB_AUTH_SMS SET REG_DT=DATE_SUB(REG_DT,INTERVAL 2 MINUTE) WHERE MOBILE_HASH=?', [C.mobileHash(m)]);
const token = async (p, m, o) => {
  await age(m);
  const r = await call('POST', U + '/sms', { purposeCd: p, mobileNo: m }, o);
  const id = r.data?.smsAuthId && /^SA/.test(r.data.smsAuthId) ? r.data.smsAuthId : await last(m);
  await setCode(id);
  return (await call('POST', U + '/sms/verify', { purposeCd: p, smsAuthId: id, code: '123456' })).data.verifyToken;
};
const sock = (t) =>
  new Promise((res, rej) => {
    const s = io(H, { path: '/api/socket.io', transports: ['websocket'], auth: { token: t, channel: 'WEB' }, reconnection: false });
    s.ev = [];
    s.onAny((e, p) => s.ev.push([e, p]));
    s.on('disconnect', () => s.ev.push(['gone']));
    s.on('connect', () => res(s));
    s.on('connect_error', rej);
  });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
try {
  await mkUser(0);
  await mkUser(1);
  // 발송
  let a = await call('POST', U + '/sms', { purposeCd: 'FIND_EMAIL', mobileNo: mob[0] }),
    b = await call('POST', U + '/sms', { purposeCd: 'FIND_EMAIL', mobileNo: mob[2] });
  ck('같은 응답', a.code === '0000' && b.code === '0000' && JSON.stringify(Object.keys(a.data)) === JSON.stringify(Object.keys(b.data)), [a, b]);
  b = await call('POST', U + '/sms', { purposeCd: 'FIND_EMAIL', mobileNo: mob[2] });
  ck('재발송 대기', b.data.detailCd === 'AUT_E_0009' && b.data.waitSec > 0, b);
  b = await call('POST', U + '/sms', { purposeCd: 'CHANGE_MOBILE', mobileNo: mob[2] });
  ck('변경 발송은 로그인', b.code === '4010', b);
  b = await call('POST', U + '/sms', { purposeCd: 'JOIN', mobileNo: mob[2] });
  ck('용도', b.code === '4000', b);
  // 확인·찾기
  await setCode(a.data.smsAuthId);
  b = await call('POST', U + '/sms/verify', { purposeCd: 'FIND_EMAIL', smsAuthId: a.data.smsAuthId, code: '000000' });
  ck('틀린 번호', b.data.remainCnt === 4, b);
  b = await call('POST', U + '/sms/verify', { purposeCd: 'RESET_PWD', smsAuthId: a.data.smsAuthId, code: '123456' });
  ck('용도 섞기', b.data.detailCd === 'AUT_E_0012', b);
  b = await call('POST', U + '/sms/verify', { purposeCd: 'FIND_EMAIL', smsAuthId: a.data.smsAuthId, code: '123456' });
  const ft = b.data.verifyToken;
  b = await call('PUT', U + '/reset', { verifyToken: ft, email: mails[0], newPassword: 'Zzzz1234' });
  ck('찾기 토큰으로 재설정 불가', b.data.detailCd === 'AUT_E_0016', b);
  b = await call('POST', U + '/find-email', { verifyToken: ft });
  ck('이메일 찾기', b.data.emailMasked === 't3***@example.test', b);
  b = await call('POST', U + '/find-email', { verifyToken: ft });
  ck('토큰 1회', b.data.detailCd === 'AUT_E_0016', b);
  // 로그인 2대 (PC 1대 한도라 두 번째는 세션을 직접 휴대전화로 바꿈)
  const s1 = await login(0, 'uuid-aaaa-1');
  await query("UPDATE TB_USER_SESSION SET DEVICE_TYPE_CD='PHONE' WHERE USER_ID=?", [ids[0]]);
  const s2 = await login(0, 'uuid-bbbb-2');
  ck('로그인', s1.data.accessToken && s2.data.accessToken, [s1, s2]);
  const t1 = s1.data.accessToken,
    t2 = s2.data.accessToken;
  const k1 = await sock(t1),
    k2 = await sock(t2);
  // 기기 목록
  let d = await call('GET', D, null, { t: t2 });
  ck(
    '목록',
    d.data.sessions.length === 2 &&
      d.data.sessions.filter((s) => s.currentYn === 'Y').length === 1 &&
      d.data.sessions.every((s) => /^10\.9\.\*\.\*$/.test(s.ipMasked) && !s.lastIpEnc) &&
      !JSON.stringify(d).includes('argon') &&
      d.data.limits.length === 3,
    d,
  );
  const cur = d.data.sessions.find((s) => s.currentYn === 'Y').sessionId,
    oth = d.data.sessions.find((s) => s.currentYn === 'N').sessionId;
  ck('현재 기기 불가', (await call('PUT', D + '/logout', { sessionIds: [cur, oth] }, { t: t2 })).data.detailCd === 'AUT_E_0026');
  const o1 = await login(1, 'uuid-cccc-3');
  ck('남의 기기 불가', (await call('PUT', D + '/logout', { sessionIds: [cur] }, { t: o1.data.accessToken })).code === '4040');
  ck('형식', (await call('PUT', D + '/logout', { sessionIds: ['x'] }, { t: t2 })).data.detailCd === 'AUT_E_0025');
  // 비밀번호 변경
  b = await call('PUT', U, { currentPassword: 'wrong', newPassword: 'Newpass12' }, { t: t2 });
  ck('현재 비번 틀림', b.code === '4000' && b.data.remainCnt === 4 && b.message.includes('4회'), b);
  ck('약한 비번', (await call('PUT', U, { currentPassword: PW, newPassword: 'short' }, { t: t2 })).data.detailCd === 'AUT_E_0007');
  ck('이메일과 같은 비번', (await call('PUT', U, { currentPassword: PW, newPassword: mails[0] }, { t: t2 })).data.detailCd === 'AUT_E_0007');
  ck('같은 비번', (await call('PUT', U, { currentPassword: PW, newPassword: PW }, { t: t2 })).data.detailCd === 'AUT_E_0023');
  b = await call('PUT', U, { currentPassword: PW, newPassword: 'Newpass12' }, { t: t2 });
  ck('변경', b.data.revokedCnt === 1, b);
  await wait(200);
  ck('다른 기기 즉시 로그아웃', k1.ev.some((e) => e[0] === 'auth:logout' && e[1].reasonCd === 'PWD_CHANGED') && k1.ev.some((e) => e[0] === 'gone'), k1.ev);
  ck('이 기기 유지+알림', k2.connected && k2.ev.some((e) => e[0] === 'notice:new') && !k2.ev.some((e) => e[0] === 'auth:logout'), k2.ev);
  ck('끝난 기기 API 차단', (await call('GET', D, null, { t: t1 })).code === '4010');
  ck('갱신 차단', (await call('POST', L + '/refresh', {}, { cookie: s1.cookie })).code === '4010');
  ck('이 기기 갱신', (await call('POST', L + '/refresh', {}, { cookie: s2.cookie })).code === '0000');
  for (const [c, n] of [
    ['Newpass12', 'Third1234'],
    ['Third1234', 'Fourth1234'],
  ])
    ck('연속 변경', (await call('PUT', U, { currentPassword: c, newPassword: n }, { t: t2 })).code === '0000');
  ck('3개 전 비번 거부', (await call('PUT', U, { currentPassword: 'Fourth1234', newPassword: 'Newpass12' }, { t: t2 })).data.detailCd === 'AUT_E_0023');
  ck('4개 전 비번 허용', (await call('PUT', U, { currentPassword: 'Fourth1234', newPassword: PW }, { t: t2 })).code === '0000');
  // 잠금
  for (let i = 0; i < 4; i++) await call('PUT', U, { currentPassword: 'x', newPassword: 'Newpass12' }, { t: t2 });
  b = await call('PUT', U, { currentPassword: 'x', newPassword: 'Newpass12' }, { t: t2 });
  ck('5번째 잠금', b.data.detailCd === 'AUT_E_0022' && b.data.lockRemainMin === 10, b);
  ck('잠금 중 맞아도 거부', (await call('PUT', U, { currentPassword: PW, newPassword: 'Newpass12' }, { t: t2 })).code === '4030');
  b = await login(0, 'uuid-dddd-4');
  ck('로그인도 잠김', b.data.detailCd === 'LOGIN_LOCKED' && /\d+분/.test(b.message), b);
  // 재설정
  let rt = await token('RESET_PWD', mob[0]);
  b = await call('PUT', U + '/reset', { verifyToken: rt, email: mails[1], newPassword: 'Reset1234' });
  ck('이메일 불일치', b.code === '4040' && b.data.detailCd === 'AUT_E_0024', b);
  b = await call('PUT', U + '/reset', { verifyToken: rt, email: 'T3A@example.test', newPassword: 'Reset1234', device: { deviceNm: '재설정 PC' } });
  ck('고쳐서 재설정', b.code === '0000', b);
  await wait(200);
  ck(
    '모두 로그아웃',
    k2.ev.some((e) => e[0] === 'auth:logout'),
    k2.ev,
  );
  b = await login(0, 'uuid-dddd-4', 'Reset1234');
  ck('잠금 풀리고 로그인', b.code === '0000', b);
  const t3 = b.data.accessToken;
  d = await call('GET', D, null, { t: t3 });
  ck('이력', d.data.pwdHists[0].deviceNm === '재설정 PC' && d.data.pwdHists.length === 6 && d.data.sessions.some((s) => s.sessionStsCd === 'REVOKED'), d.data.pwdHists);
  // 기기 한도 밀어내기 실시간
  const k3 = await sock(t3);
  b = await login(0, 'uuid-eeee-5', 'Reset1234');
  ck('한도', b.data.deviceLimit?.sessions.length === 1 && b.data.detailCd === 'DEVICE_LIMIT', b);
  b = await login(0, 'uuid-eeee-5', 'Reset1234', { revokeSessionId: b.data.deviceLimit.sessions[0].sessionId });
  await wait(200);
  ck('밀린 기기 즉시 로그아웃', b.code === '0000' && k3.ev.some((e) => e[0] === 'auth:logout' && e[1].reasonCd === 'DEVICE_LIMIT'), k3.ev);
  const t4 = b.data.accessToken;
  // 기기 로그아웃
  await query("UPDATE TB_USER_SESSION SET DEVICE_TYPE_CD='PHONE' WHERE USER_ID=? AND SESSION_STS_CD='ACTIVE'", [ids[0]]);
  const s5 = await login(0, 'uuid-ffff-6', 'Reset1234');
  const k4 = await sock(t4);
  d = await call('GET', D, null, { t: s5.data.accessToken });
  b = await call('PUT', D + '/logout', { sessionIds: [d.data.sessions.find((s) => s.sessionStsCd === 'ACTIVE' && s.currentYn === 'N').sessionId] }, { t: s5.data.accessToken });
  await wait(200);
  ck('기기 로그아웃', b.data.revokedCnt === 1 && k4.ev.some((e) => e[0] === 'auth:logout' && e[1].reasonCd === 'USER_LOGOUT'), b);
  // 휴대전화 변경
  const t5 = s5.data.accessToken,
    k5 = await sock(t5),
    ko = await sock(o1.data.accessToken);
  b = await call('POST', U + '/sms', { purposeCd: 'CHANGE_MOBILE', mobileNo: mob[1] }, { t: t5 });
  ck('발송 실패 안내', b.data.detailCd === 'AUT_E_0011', b);
  let mt = await token('CHANGE_MOBILE', mob[1], { t: t5 });
  ck('비번 필요', (await call('PUT', U + '/mobile', { verifyToken: mt, mobileNo: mob[1], currentPassword: 'x' }, { t: t5 })).data.detailCd === 'AUT_E_0021');
  ck('다른 번호 거부', (await call('PUT', U + '/mobile', { verifyToken: mt, mobileNo: mob[2], currentPassword: 'Reset1234' }, { t: t5 })).data.detailCd === 'AUT_E_0016');
  b = await call('PUT', U + '/mobile', { verifyToken: mt, mobileNo: mob[1], currentPassword: 'Reset1234' }, { t: t5 });
  await wait(200);
  ck('번호 변경', b.data.mobileMasked === '010-****-9002', b);
  const us = await query('SELECT USER_ID u,MOBILE_HASH h,MOBILE_RELEASE_DT r FROM TB_USER WHERE USER_ID IN (?,?) ORDER BY 1', ids);
  ck('번호 이동', us[0].h === C.mobileHash(mob[1]) && us[1].h === null && us[1].r, us);
  ck('알림 둘 다', k5.ev.some((e) => e[0] === 'notice:new') && ko.ev.some((e) => e[0] === 'notice:new'));
  b = await call('POST', L + '/refresh', {}, { cookie: o1.cookie });
  ck('재인증 표시', b.data.mobileVerifyRequiredYn === 'Y', b);
  const cn = await query('SELECT NOTICE_TITLE t,NOTICE_CN c FROM TB_NOTICE_MSG WHERE RCV_USER_ID IN (?,?)', ids);
  ck(
    '알림 문구',
    cn.every((n) => !/\{\d\}|못했습니다\.$/.test(n.c) && !/0100000/.test(n.c)),
    cn,
  );
  // 동시: 서로의 번호로 바꾸기 (mob[0] 은 비어 있음) — 같은 번호를 둘이 동시에
  await age(mob[2]);
  const x1 = await token('CHANGE_MOBILE', mob[2], { t: t5 });
  const x2 = await token('CHANGE_MOBILE', mob[2], { t: o1.data.accessToken });
  const rr = await Promise.all([
    call('PUT', U + '/mobile', { verifyToken: x1, mobileNo: mob[2], currentPassword: 'Reset1234' }, { t: t5 }),
    call('PUT', U + '/mobile', { verifyToken: x2, mobileNo: mob[2], currentPassword: PW }, { t: b.data.accessToken }),
  ]);
  const ow = await query('SELECT COUNT(*) n FROM TB_USER WHERE MOBILE_HASH=?', [C.mobileHash(mob[2])]);
  ck('동시 인증 주인 하나', Number(ow[0].n) === 1 && rr.every((r) => ['0000', '4090'].includes(r.code)), rr);
  // 기록 삭제
  const mine = () => query('SELECT SESSION_ID id FROM TB_USER_SESSION WHERE USER_ID=? ORDER BY 1', [ids[0]]);
  const ss = await mine();
  await query("UPDATE TB_USER_SESSION SET END_DT=DATE_SUB(NOW(),INTERVAL 366 DAY),SESSION_STS_CD='LOGOUT' WHERE SESSION_ID=?", [ss[0].id]);
  await query("UPDATE TB_USER_SESSION SET END_DT=DATE_SUB(NOW(),INTERVAL 360 DAY),SESSION_STS_CD='LOGOUT' WHERE SESSION_ID=?", [ss[1].id]);
  await query("UPDATE TB_USER_SESSION SET SESSION_STS_CD='ACTIVE',END_DT=NULL,REFRESH_EXPIRE_DT=DATE_SUB(NOW(),INTERVAL 1 DAY) WHERE SESSION_ID=?", [ss[2].id]);
  const ph = await query('SELECT PWD_HIST_ID id FROM TB_USER_PWD_HIST WHERE USER_ID=? ORDER BY 1', [ids[0]]);
  await query('UPDATE TB_USER_PWD_HIST SET SESSION_ID=? WHERE PWD_HIST_ID=?', [ss[0].id, ph[0].id]);
  await query('UPDATE TB_USER_PWD_HIST SET CHG_DT=DATE_SUB(NOW(),INTERVAL 13 MONTH) WHERE PWD_HIST_ID=?', [ph[1].id]);
  await query('UPDATE TB_USER_PWD_HIST SET CHG_DT=DATE_SUB(NOW(),INTERVAL 37 MONTH) WHERE PWD_HIST_ID=?', [ph[2].id]);
  const nn = await query('SELECT NOTICE_ID id FROM TB_NOTICE_MSG WHERE RCV_USER_ID=? ORDER BY 1', [ids[0]]);
  await query('UPDATE TB_NOTICE_MSG SET REG_DT=DATE_SUB(NOW(),INTERVAL 366 DAY) WHERE NOTICE_ID=?', [nn[0].id]);
  await query('UPDATE TB_NOTICE_MSG SET REG_DT=DATE_SUB(NOW(),INTERVAL 360 DAY) WHERE NOTICE_ID=?', [nn[1].id]);
  const sm = await query('SELECT SMS_AUTH_ID id FROM TB_AUTH_SMS WHERE MOBILE_HASH=? ORDER BY 1', [C.mobileHash(mob[0])]);
  await query('UPDATE TB_AUTH_SMS SET REG_DT=DATE_SUB(NOW(),INTERVAL 91 DAY) WHERE SMS_AUTH_ID=?', [sm[0].id]);
  await query(
    "INSERT INTO TB_HOM_SMS_LOG (HOM_SMS_LOG_ID,PLATFORM_ID,CHANNEL_CD,MOBILE_HASH,REQ_IP_HASH,AGREE_YN,SEND_STS_CD,REG_USER_ID,REG_DT,MOD_USER_ID) SELECT 'HS800000000001',MIN(PLATFORM_ID),'WEB','x','x','Y','BLOCKED','SYSTEM',DATE_SUB(NOW(),INTERVAL 366 DAY),'SYSTEM' FROM TB_HOM_PLATFORM",
  );
  const [r1, r2] = await Promise.all([runAuthCleanup(), runAuthCleanup()]);
  const r = r1 ?? r2;
  ck('동시 실행은 하나만', (r1 === null) !== (r2 === null), [r1, r2]);
  ck('삭제 건수', Object.values(r).join() === '1,1,1,1,1,1,1,1' || Object.values(r).join() === '1,1,1,2,1,1,1,1', r);
  const s9 = await query('SELECT SESSION_ID id,SESSION_STS_CD s FROM TB_USER_SESSION WHERE USER_ID=?', [ids[0]]);
  ck('세션', !s9.some((s) => s.id === ss[0].id) && s9.some((s) => s.id === ss[1].id) && s9.find((s) => s.id === ss[2].id).s === 'EXPIRED', s9);
  const p9 = await query('SELECT PWD_HIST_ID id,PWD_HASH h,SESSION_ID s FROM TB_USER_PWD_HIST WHERE USER_ID=?', [ids[0]]);
  ck('이력', !p9.find((p) => p.id === ph[0].id).s && p9.find((p) => p.id === ph[1].id).h === null && !p9.some((p) => p.id === ph[2].id), p9);
  const again = await runAuthCleanup();
  ck(
    '다시 실행 0건',
    Object.values(again).every((n) => n === 0),
    again,
  );
  [k1, k2, k3, k4, k5, ko].forEach((k) => k.close());
} catch (e) {
  error = e;
}
await finish(error);
