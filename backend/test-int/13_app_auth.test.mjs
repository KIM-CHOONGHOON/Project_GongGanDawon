// 앱 가입·로그인·비밀번호·기기·약관 (D-72) — npm run test:int 로 실행 (2027-01-01)
// 안드로이드와 iOS 를 같은 내용으로 시험합니다. 아직 만들지 않은 앱은 건너뜁니다.
import fs from 'node:fs';
import { C, H, PW, ck, finish, io, query } from './lib.mjs';
import { makeTermsFiles } from './terms.mjs';

let ip = 1, n = 0;
const call = async (method, url, body, token) => {
  const r = await fetch(H + url, { method, headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': `10.13.${ip >> 8}.${ip++ & 255}`, ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: body ? JSON.stringify(body) : undefined });
  return { ...(await r.json()), setCookie: r.headers.get('set-cookie') };
};
const code = async (mobileNo) => {
  const [{ id }] = await query('SELECT SMS_AUTH_ID id FROM TB_AUTH_SMS WHERE MOBILE_HASH=? ORDER BY SMS_AUTH_ID DESC LIMIT 1', [C.mobileHash(mobileNo)]);
  await new Promise((r) => setTimeout(r, 80));
  await query('UPDATE TB_AUTH_SMS SET CODE_HASH=?,EXPIRE_DT=DATE_ADD(NOW(),INTERVAL 3 MINUTE) WHERE SMS_AUTH_ID=?', [C.smsCodeHash(id, '123456'), id]);
  return id;
};
const dev = (uuid, deviceTypeCd = 'PHONE') => ({ deviceTypeCd, deviceUuid: uuid, deviceNm: `시험 ${uuid}`, osNm: 'OS 15', appVer: '1.0.0' });

let error;
try {
  await makeTermsFiles();
  for (const os of ['android', 'ios']) {
    const ch = os === 'android' ? 'A' : 'I';
    if (!fs.existsSync(new URL(`../../App/Dawon/${os}/router/aut/Route_${ch}_Dawon_AUT_LGN_DTL_020000.js`, import.meta.url))) continue;
    const t = (name, ok, v) => ck(`[${os}] ${name}`, ok, v);
    const B = `/api/${os}/dawon/aut`, S = `${B}/sgn/reg/010000`, L = `${B}/lgn/dtl/020000`, U = `${B}/lgn/upd/020100`, D = `${B}/dev/lst/030000`;
    n += 1;
    const mobileNo = `0100001300${n}`, email = `app${n}@example.test`;

    // 가입
    const terms = (await call('GET', `${S}/terms`)).data;
    t('약관 버전', terms.joinOpenYn === 'Y' && terms.terms.length === 3, terms);
    t('약관 본문', (await call('GET', `${S}/terms/view?agreeTypeCd=TERMS`)).data.html.length > 10);
    t('이메일 쓸 수 있음', (await call('POST', `${S}/check`, { email })).data.availableYn === 'Y');
    await call('POST', `${S}/sms`, { purposeCd: 'JOIN', mobileNo });
    const { verifyToken } = (await call('POST', `${S}/sms/verify`, { smsAuthId: await code(mobileNo), code: '123456' })).data;
    const agrees = [...terms.terms.map((x) => ({ ...x, agreeYn: x.agreeTypeCd === 'MARKETING' ? 'N' : 'Y' })), { agreeTypeCd: 'AGE14', agreeVer: '1.0', agreeYn: 'Y' }];
    const form = { verifyToken, email, password: PW, userNm: '앱시험', mobileNo, agrees };
    t('PC 기기는 앱에서 거절', (await call('POST', S, { ...form, device: dev('uuid-app-pc', 'PC') })).code === '4000');
    const joined = await call('POST', S, { ...form, device: dev(`uuid-${os}-1`) });
    t('가입하면 바로 로그인', joined.code === '0000' && joined.data.accessToken && joined.data.refreshToken && !joined.setCookie, joined);

    // 로그인
    const login = (uuid, x = {}, type) => call('POST', L, { email, password: PW, device: dev(uuid, type), ...x });
    const wrong = await login(`uuid-${os}-1`, { password: 'Wrong1234' });
    t('비밀번호가 틀림', wrong.code === '4010' && wrong.data.detailCd === 'LOGIN_FAILED', wrong);
    let me = await login(`uuid-${os}-1`);
    t('로그인 — 토큰은 본문으로, 쿠키 없음', me.code === '0000' && me.data.refreshToken && !me.setCookie, me);
    t('이 앱 화면만 허용 목록에 있음', me.data.pgmAuth.length > 20 && me.data.pgmAuth.every((p) => p.startsWith(`${ch}_`)) && !me.data.pgmAuth.some((p) => p.includes('_STF_')), me.data.pgmAuth);
    t('같은 기기는 한도를 차지하지 않음', (await login(`uuid-${os}-2`)).code === '0000');
    const over = await login(`uuid-${os}-3`);
    t('휴대전화는 2대까지', over.code === '4090' && over.data.deviceLimit.limitCnt === 2 && over.data.deviceLimit.sessions.length === 2, over);
    t('태블릿은 따로 1대', (await login(`uuid-${os}-t`, {}, 'TABLET')).code === '0000');
    const second = over.data.deviceLimit.sessions.find((s) => s.deviceNm.endsWith('-2')).sessionId;
    const third = await login(`uuid-${os}-3`, { revokeSessionId: second });
    t('고른 기기를 로그아웃하고 로그인', third.code === '0000', third);

    // 토큰 갱신
    const r1 = await call('POST', `${L}/refresh`, { refreshToken: me.data.refreshToken });
    t('토큰 갱신', r1.code === '0000' && r1.data.refreshToken !== me.data.refreshToken, r1);
    const r2 = await call('POST', `${L}/refresh`, { refreshToken: me.data.refreshToken });
    t('응답을 못 받고 바로 다시 보내면 다시 발급', r2.code === '0000', r2);
    await query("UPDATE TB_USER_SESSION SET LAST_USE_DT=DATE_SUB(NOW(),INTERVAL 10 MINUTE) WHERE DEVICE_UUID=? AND SESSION_STS_CD='ACTIVE'", [`uuid-${os}-1`]);
    const r3 = await call('POST', `${L}/refresh`, { refreshToken: r1.data.refreshToken });
    t('오래된 토큰을 다시 쓰면 로그아웃', r3.code === '4010' && r3.data.detailCd === 'REFRESH_REUSED', r3);
    t('그 뒤에는 새 토큰도 못 씀', (await call('POST', `${L}/refresh`, { refreshToken: r2.data.refreshToken })).code === '4010');
    t('토큰이 없으면 4010', (await call('POST', `${L}/refresh`, {})).code === '4010');

    // 소켓
    const sock = await new Promise((res, rej) => {
      const s = io(H, { path: '/api/socket.io', transports: ['websocket'], auth: { token: third.data.accessToken, channel: os.toUpperCase() }, reconnection: false });
      s.on('connect', () => res(s)); s.on('connect_error', rej);
    });
    const kicked = new Promise((res) => { sock.on('auth:logout', () => res(true)); setTimeout(() => res(false), 3000); });

    // 기기 관리
    me = await login(`uuid-${os}-1`);
    const list = (await call('GET', D, null, me.data.accessToken)).data;
    t('기기 목록', list.sessions.filter((s) => s.sessionStsCd === 'ACTIVE').length === 3 && list.sessions.filter((s) => s.currentYn === 'Y').length === 1 && !JSON.stringify(list).includes('Enc'), list);
    const other = list.sessions.find((s) => s.deviceNm.endsWith('-3') && s.sessionStsCd === 'ACTIVE').sessionId;
    t('다른 기기 로그아웃', (await call('PUT', `${D}/logout`, { sessionIds: [other] }, me.data.accessToken)).data.revokedCnt === 1);
    t('그 기기에 바로 전달', await kicked);
    sock.close();

    // 이메일 찾기·재설정·변경
    const verify = async (purposeCd, no, token) => {
      await query('UPDATE TB_AUTH_SMS SET REG_DT=DATE_SUB(REG_DT,INTERVAL 2 MINUTE) WHERE MOBILE_HASH=?', [C.mobileHash(no)]);
      await call('POST', `${U}/sms`, { purposeCd, mobileNo: no }, token);
      return (await call('POST', `${U}/sms/verify`, { purposeCd, smsAuthId: await code(no), code: '123456' })).data.verifyToken;
    };
    const found = await call('POST', `${U}/find-email`, { verifyToken: await verify('FIND_EMAIL', mobileNo) });
    t('이메일 찾기', found.code === '0000' && JSON.stringify(found.data).includes('@'), found);
    t('번호 변경 문자는 로그인 필요', (await call('POST', `${U}/sms`, { purposeCd: 'CHANGE_MOBILE', mobileNo })).code === '4010');
    t('비밀번호 변경', (await call('PUT', U, { currentPassword: PW, newPassword: 'Next1234b' }, me.data.accessToken)).code === '0000');
    const moved = `0100001310${n}`;
    const changed = await call('PUT', `${U}/mobile`, { verifyToken: await verify('CHANGE_MOBILE', moved, me.data.accessToken), mobileNo: moved, currentPassword: 'Next1234b' }, me.data.accessToken);
    t('휴대전화 변경', changed.code === '0000', changed);
    const reset = await call('PUT', `${U}/reset`, { verifyToken: await verify('RESET_PWD', moved), email, newPassword: 'Reset1234c', device: dev(`uuid-${os}-1`) });
    t('비밀번호 재설정', reset.code === '0000', reset);
    t('재설정하면 모든 기기 로그아웃', (await call('GET', D, null, me.data.accessToken)).code === '4010');
    const hist = await query("SELECT DEVICE_TYPE_CD d FROM TB_USER_PWD_HIST H JOIN TB_USER U ON U.USER_ID=H.USER_ID WHERE U.EMAIL_HASH=? AND PWD_CHG_TYPE_CD='RESET'", [C.emailHash(email)]);
    t('이력에 휴대전화로 남음', hist[0]?.d === 'PHONE', hist);
    me = await login(`uuid-${os}-1`, { password: 'Reset1234c' });
    t('로그아웃', (await call('POST', `${L}/logout`, {}, me.data.accessToken)).code === '0000' && (await call('GET', D, null, me.data.accessToken)).code === '4010');

    // 약관 조회
    const T = `/api/${os}/dawon/hom/trm/lst/040000`;
    const tl = (await call('GET', T)).data;
    t('약관 목록과 본문', tl.types.length === 4 && (await call('GET', `${T}/view?termsTypeCd=TERMS&termsVer=${tl.types[0].versions[0].termsVer}`)).data.html.length > 10, tl);
  }
  ck('시험한 앱이 있음', n > 0);
} catch (e) { error = e; }
await finish(error);
