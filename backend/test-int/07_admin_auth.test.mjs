// 관리자 인증·사이트 키·약관 (D-66) — npm run test:int 로 실행 (2027-01-01, D-69)
import { H, JSZip, STORAGE, call, cd, ck, day, finish, query, sharp } from './lib.mjs';
import { ids, makeStaff } from './fixtures.mjs';
import { runSiteKeyExpire } from '../src/batch/siteKeyExpireBatch.js';
import { makeTermsFiles } from './terms.mjs';
import fs from 'node:fs';
const PR = STORAGE + 'Provision/';
const A = '/api/web/admin/dawon/',
  SG = A + 'aut/sgn/reg/510000',
  LG = A + 'aut/lgn/dtl/520000',
  PW = A + 'aut/lgn/upd/520100',
  DV = A + 'aut/dev/lst/530000',
  NT = A + 'mbr/ntc/lst/550000',
  SI = A + 'sys/sit/mng/520000',
  SY = A + 'sys/sym/mng/530000',
  TR = A + 'hom/trm/lst/540000',
  LOGIN = '/api/web/dawon/aut/lgn/dtl/020000',
  PUB = '/api/web/dawon/hom/trm/lst/040000';
const RE = '시험을 위한 사유입니다 열 글자';
let error;
await makeStaff();
await makeTermsFiles();
try {
  const login = (i, pw = 'Test1234a', u = 'uuid-t7-000') => call('POST', LOGIN, { email: `t4${i}@example.test`, password: pw, device: { deviceUuid: u + i } });
  const tk = [];
  for (let i = 0; i < 5; i++) tk.push((await login(i)).data.accessToken);
  const ad = tk[4];
  for (const [m, p] of [
    ['GET', SG],
    ['GET', SG + '/releases'],
    ['POST', LG + '/users/search'],
    ['GET', PW],
    ['GET', PW + '/trend'],
    ['POST', DV + '/users/search'],
    ['GET', NT],
    ['GET', SI],
    ['GET', SI + '/logs'],
    ['GET', TR],
  ]) {
    const b = m === 'POST' ? {} : undefined;
    ck(
      '권한 ' + p,
      (await call(m, p, b)).code === '4010' &&
        (await call(m, p, b, tk[0])).code === '4030' &&
        (await call(m, p, b, tk[3])).code === '4030' &&
        (await call(m, p, b, ad)).code === '0000',
      await call(m, p, b, ad),
    );
  }
  // 가입·인증
  const ins = (s, p, o) =>
    query(
      `INSERT INTO TB_AUTH_SMS (SMS_AUTH_ID,MOBILE_HASH,SMS_PURPOSE_CD,CODE_HASH,EXPIRE_DT,TRY_CNT,VERIFY_DT,REQ_IP_HASH,REG_USER_ID,MOD_USER_ID) VALUES (?,'st7x',?,'x',DATE_SUB(NOW(),INTERVAL 1 MINUTE),?,${o.v ? 'NOW()' : 'NULL'},'st7ip','SYSTEM','SYSTEM')`,
      [s, p, o.t ?? 0],
    );
  let r = await call('GET', SG, null, ad);
  const s0 = r.data;
  await ins('SA9999999997', 'JOIN', { v: 1 });
  await ins('SA9999999998', 'JOIN', { t: 5 });
  await ins('SA9999999999', 'RESET_PWD', {});
  r = await call('GET', SG, null, ad);
  const jo = (k) => r.data.byPurpose.find((x) => x.smsPurposeCd === 'JOIN')[k] - s0.byPurpose.find((x) => x.smsPurposeCd === 'JOIN')[k];
  ck(
    '인증 집계',
    r.data.kpi.sendCnt - s0.kpi.sendCnt === 3 &&
      r.data.kpi.verifyCnt - s0.kpi.verifyCnt === 1 &&
      r.data.kpi.failCnt - s0.kpi.failCnt === 2 &&
      jo('failCnt') === 1 &&
      jo('expireCnt') === 0,
    r.data.byPurpose,
  );
  ck('30일 채움', r.data.daily.length === 30 && r.data.daily.at(-1).dt === day(0) && r.data.daily.reduce((n, d) => n + d.smsCnt, 0) === r.data.kpi.sendCnt);
  ck(
    '출처',
    r.data.topIps.some((x) => x.sendCnt === 3 && x.ipMasked === '알 수 없음'),
    r.data.topIps,
  );
  ck(
    '동의율',
    r.data.agreeRates.every((x) => x.agreeRate === null || x.agreeRate <= 100),
    r.data.agreeRates,
  );
  await query('UPDATE TB_USER SET MOBILE_RELEASE_DT=NOW() WHERE USER_ID=?', [ids[1]]);
  r = await call('GET', SG + '/releases', null, ad);
  ck('번호 해제', r.data.list.some((x) => x.userId === ids[1] && x.emailMasked === 't4***@example.test') && !JSON.stringify(r).includes('t41@'), r);
  ck(
    '기간 오류',
    cd(await call('GET', SG + `?fromDt=${day(-91)}&toDt=${day(0)}`, null, ad)) === 'COM_E_0016' &&
      cd(await call('GET', SG + '?fromDt=2026-02-30', null, ad)) === 'COM_E_0003' &&
      cd(await call('GET', SG + `?fromDt=${day(1)}&toDt=${day(0)}`, null, ad)) === 'COM_E_0003',
  );
  // 로그인 이력·잠금
  const lk = { keyword: null, email: 't40@example.test' };
  r = await call('POST', LG + '/users/search', lk, ad);
  ck('이메일 검색', r.data.totalCnt === 1 && r.data.list[0].userId === ids[0] && !JSON.stringify(r).includes('t40@') && !/Hash|Enc/.test(JSON.stringify(r)), r);
  ck('부분 이메일 거부', cd(await call('POST', LG + '/users/search', { email: 't40' }, ad)) === 'COM_E_0003');
  ck('잠기지 않음', cd(await call('PUT', LG + '/unlock', { userId: ids[0], reasonCn: RE }, ad)) === 'AUT_E_0035');
  for (let i = 0; i < 5; i++) await login(0, 'Wrong1234');
  ck('잠김', (await login(0)).success === false);
  r = await call('POST', LG + '/users/search', { lockYn: 'Y' }, ad);
  ck('잠금만', r.data.list.some((x) => x.userId === ids[0] && x.lockUntilDt) && r.data.list.every((x) => x.lockUntilDt), r);
  ck('사유 필수', cd(await call('PUT', LG + '/unlock', { userId: ids[0], reasonCn: '짧음' }, ad)) === 'COM_E_0004');
  ck('없는 회원', cd(await call('PUT', LG + '/unlock', { userId: '999999999999999', reasonCn: RE }, ad)) === 'COM_E_0015');
  {
    const u = await call('PUT', LG + '/unlock', { userId: ids[0], reasonCn: RE }, ad),
      w = (await query('SELECT LOGIN_FAIL_CNT f,LOCK_UNTIL_DT l FROM TB_USER WHERE USER_ID=?', [ids[0]]))[0];
    ck('해제', u.code === '0000' && w.f === 0 && w.l === null, [u, w]);
  }
  let n = await query("SELECT NOTICE_CN c,MOD_USER_ID m FROM TB_NOTICE_MSG WHERE RCV_USER_ID=? AND NOTICE_TITLE LIKE '로그인 잠금%'", [ids[0]]);
  ck('해제 알림', n.length === 1 && n[0].c.includes(RE) && n[0].m === ids[4], n);
  r = await call('GET', LG + '/sessions?userId=' + ids[0], null, ad);
  ck('로그인 이력', r.data.list.length >= 1 && r.data.list[0].sessionStsNm && !('ipEnc' in r.data.list[0]), r);
  // 비밀번호 이력
  await query(
    "INSERT INTO TB_USER_PWD_HIST (PWD_HIST_ID,USER_ID,PWD_CHG_TYPE_CD,PWD_HASH,CHG_DT,REG_USER_ID,MOD_USER_ID) VALUES ('PH9999999999',?,'CHANGE','secrethash',NOW(),'SYSTEM','SYSTEM')",
    [ids[0]],
  );
  r = await call('GET', PW + '?userId=' + ids[0], null, ad);
  ck('비번 이력', r.data.totalCnt === 1 && r.data.list[0].pwdChgTypeCd === 'CHANGE' && !JSON.stringify(r).includes('secrethash'), r);
  ck('유형 조건', (await call('GET', PW + '?pwdChgTypeCd=RESET&userId=' + ids[0], null, ad)).data.totalCnt === 0);
  r = await call('GET', PW + '/trend?userId=' + ids[0], null, ad);
  ck('추이', r.data.days.length === 30 && r.data.days.at(-1).CHANGE === 1 && r.data.types.length === 4, r.data.types);
  // 기기
  r = await call('POST', DV + '/users/search', { email: 't41@example.test' }, ad);
  ck('기기 수', r.data.list[0].activeSessionCnt >= 1, r);
  const se = (await call('GET', DV + '/sessions?userId=' + ids[1], null, ad)).data.list.filter((x) => x.sessionStsCd === 'ACTIVE');
  const me = (await call('GET', DV + '/sessions?userId=' + ids[4], null, ad)).data.list.find((x) => x.currentYn === 'Y');
  ck('내 기기 표시', Boolean(me));
  ck('내 기기 거부', cd(await call('PUT', DV + '/logout', { userId: ids[4], sessionIds: [me.sessionId], reasonCn: RE }, ad)) === 'AUT_E_0026');
  ck('다른 회원 기기 섞임', cd(await call('PUT', DV + '/logout', { userId: ids[0], sessionIds: [se[0].sessionId], reasonCn: RE }, ad)) === 'AUT_E_0025');
  const t1 = tk[1];
  const act = (await call('GET', DV + '/sessions?userId=' + ids[1], null, ad)).data.list.filter((x) => x.sessionStsCd === 'ACTIVE').map((x) => x.sessionId);
  ck('로그인 살아 있음', (await call('GET', '/api/web/dawon/hom/myp/dsh/020000', null, t1)).code === '0000');
  r = await call('PUT', DV + '/logout', { userId: ids[1], sessionIds: act, reasonCn: RE }, ad);
  ck('강제 로그아웃', r.data.revokedCnt === act.length && (await call('GET', '/api/web/dawon/hom/myp/dsh/020000', null, t1)).code === '4010', r);
  ck('이미 끝남', cd(await call('PUT', DV + '/logout', { userId: ids[1], sessionIds: act, reasonCn: RE }, ad)) === 'AUT_E_0025');
  n = await query("SELECT NOTICE_CN c FROM TB_NOTICE_MSG WHERE RCV_USER_ID=? AND NOTICE_TITLE LIKE '관리자가%'", [ids[1]]);
  ck('기기 알림', n.length === 1 && n[0].c.includes(RE));
  const ss = (await query('SELECT SESSION_STS_CD s,END_REASON e,MOD_USER_ID m FROM TB_USER_SESSION WHERE SESSION_ID=?', [act[0]]))[0];
  ck('세션 기록', ss.s === 'REVOKED' && ss.e === '관리자가 로그아웃' && ss.m === ids[4], ss);
  // 알림 현황
  await query(
    "INSERT INTO TB_NOTICE_MSG (NOTICE_ID,RCV_USER_ID,NOTICE_TYPE_CD,NOTICE_TITLE,NOTICE_CN,REG_USER_ID,MOD_USER_ID) VALUES ('N99999999990',?,'FRIEND','홍길동님이 친구 요청을 보냈습니다','비밀내용입니다','900000000000001','900000000000001')",
    [ids[0]],
  );
  r = await call('GET', NT + '?noticeTypeCd=FRIEND&readYn=N', null, ad);
  const nn = r.data.list.find((x) => x.noticeId === 'N99999999990');
  ck('알림 가림', nn?.noticeTitle === '홍*동님이 친구 요청을 보냈습니다' && nn.rcvUserNm.includes('*') && !JSON.stringify(r).includes('비밀내용'), nn);
  ck('알림 집계', r.data.days.length === 7 && r.data.kpi.sendCnt === r.data.days.reduce((a, d) => a + d.readCnt + d.unreadCnt, 0) && r.data.byType.length >= 1, r.data.kpi);
  await query("DELETE FROM TB_NOTICE_MSG WHERE NOTICE_ID='N99999999990'");
  // 사이트
  const S = { siteOwnerCd: 'GONGGAN', siteTypeCd: 'CLOUD', siteNm: '시험사이트 하나', siteUrl: 'https://example.com/login', mgrUserId: ids[3], memoCn: '메모', useYn: 'Y' };
  ck('http 거부', cd(await call('POST', SI, { ...S, siteUrl: 'http://a.com' }, ad)) === 'HOM_E_0005');
  ck('메모 비밀값', cd(await call('POST', SI, { ...S, memoCn: 'password: abc12345!' }, ad)) === 'SYS_E_0011');
  ck('플랫폼 필수', cd(await call('POST', SI, { ...S, siteOwnerCd: 'PLATFORM' }, ad)) === 'COM_E_0001');
  ck('담당 직원 아님', cd(await call('POST', SI, { ...S, mgrUserId: ids[0] }, ad)) === 'COM_E_0003');
  r = await call('POST', SI, S, ad);
  ck('사이트 등록', r.code === '0000', r);
  const site = r.data.siteId;
  let d = (await call('GET', SI + '/detail?siteId=' + site, null, ad)).data;
  ck('낡은 수정', cd(await call('PUT', SI, { ...S, siteId: site, modDt: 'x' }, ad)) === 'COM_E_0005');
  ck('사이트 수정', (await call('PUT', SI, { ...S, siteId: site, modDt: d.site.modDt, siteNm: '시험사이트 둘' }, ad)).code === '0000');
  const SEC = 'SuperSecretValue-98765',
    K = { siteId: site, keyTypeCd: 'API_KEY', keyNm: '시험키 운영', loginId: 'adminUser1', secret: SEC, envVarNm: 'SMS_API_KEY', expireDt: day(6), alertDays: 30 };
  ck('빈 키', cd(await call('POST', SI + '/keys', { siteId: site, keyTypeCd: 'API_KEY', keyNm: 'x' }, ad)) === 'COM_E_0001');
  ck('환경 변수 모양', cd(await call('POST', SI + '/keys', { ...K, envVarNm: 'a=b' }, ad)) === 'COM_E_0003');
  ck('키 이름에 비밀값', cd(await call('POST', SI + '/keys', { ...K, keyNm: 'SMS_API_KEY=abcd1234' }, ad)) === 'SYS_E_0011');
  r = await call('POST', SI + '/keys', K, ad);
  ck('키 등록', r.code === '0000', r);
  const key = r.data.siteKeyId;
  const row = (await query('SELECT * FROM TB_SITE_KEY WHERE SITE_KEY_ID=?', [key]))[0];
  ck('암호문만', !JSON.stringify(row).includes(SEC) && !JSON.stringify(row).includes('adminUser1') && row.SECRET_TAIL === '8765' && row.EXPIRE_DT.endsWith('23:59:59'), row);
  d = await call('GET', SI + '/detail?siteId=' + site, null, ad);
  const k0 = d.data.keys[0];
  ck(
    '상세 원문 없음',
    !JSON.stringify(d).includes(SEC) && !/adminUser1|Enc/.test(JSON.stringify(d)) && k0.secretTail === '8765' && k0.remainDays === 7 && k0.loginIdYn === 'Y',
    k0,
  );
  r = await call('GET', SI + '?keyword=' + encodeURIComponent('시험사이트'), null, ad);
  ck('목록', r.data.totalCnt === 1 && r.data.list[0].keyCnt === 1 && r.data.expire7Cnt >= 1 && r.data.expiring.some((x) => x.siteKeyId === key), r.data);
  const rv = (x = {}) => call('POST', SI + '/keys/reveal', { siteKeyId: key, pwd: 'Test1234a', logTypeCd: 'VIEW', reasonCn: RE, ...x }, ad);
  r = await rv({ pwd: 'Wrong1234' });
  ck('비번 틀림 4000', r.code === '4000' && cd(r) === 'AUT_E_0021' && r.data.remainCnt === 4, r);
  ck('틀려도 로그인 유지', (await call('GET', SI, null, ad)).code === '0000');
  ck('사유 없음', cd(await rv({ reasonCn: '' })) === 'COM_E_0004');
  r = await rv();
  ck('원문 보기', r.data.secret === SEC && r.data.loginId === 'adminUser1' && r.data.revealSec === 30, r);
  r = await rv({ logTypeCd: 'COPY' });
  ck('복사', r.data.secret === SEC);
  const k1 = (await call('GET', SI + '/detail?siteId=' + site, null, ad)).data.keys[0];
  const U = { siteKeyId: key, modDt: k1.modDt, keyNm: '시험키 운영', expireDt: day(6), alertDays: 30, envVarNm: 'SMS_API_KEY' };
  ck('교체 사유 필수', cd(await call('PUT', SI + '/keys', { ...U, secret: 'NewSecretValue-1111' }, ad)) === 'COM_E_0004');
  ck('교체', (await call('PUT', SI + '/keys', { ...U, secret: 'NewSecretValue-1111', reasonCn: RE }, ad)).code === '0000');
  r = await rv();
  ck('교체 뒤 값', r.data.secret === 'NewSecretValue-1111' && r.data.loginId === 'adminUser1', r);
  // 암호문 바꿔치기
  r = await call('POST', SI + '/keys', { ...K, keyNm: '시험키 둘', loginId: '', secret: 'OtherSecretValue-2222', expireDt: '' }, ad);
  const key2 = r.data.siteKeyId;
  await query('UPDATE TB_SITE_KEY A JOIN TB_SITE_KEY B ON B.SITE_KEY_ID=? SET A.SECRET_ENC=B.SECRET_ENC WHERE A.SITE_KEY_ID=?', [key, key2]);
  ck('바꿔치기 거부', cd(await rv({ siteKeyId: key2 })) === 'SYS_E_0013');
  const lg = (await call('GET', SI + '/logs?siteId=' + site, null, ad)).data;
  ck(
    '이력',
    ['CREATE', 'UPDATE', 'VIEW', 'COPY', 'ROTATE'].every((t) => lg.list.some((x) => x.logTypeCd === t)) &&
      lg.list.find((x) => x.logTypeCd === 'VIEW').reasonCn === RE &&
      !JSON.stringify(lg).includes('Secret'),
    lg.list,
  );
  ck('실패한 보기는 이력 없음', lg.list.filter((x) => x.logTypeCd === 'VIEW').length === 2);
  // 배치
  let b1 = await runSiteKeyExpire();
  n = await query("SELECT RCV_USER_ID u,NOTICE_CN c,NOTICE_TITLE t FROM TB_NOTICE_MSG WHERE NOTICE_TITLE LIKE '[사이트 키] 시험키 운영%'");
  ck('만료 예정 알림', n.some((x) => x.u === ids[3]) && n.some((x) => x.u === ids[4]) && n[0].t.includes('7일 안에') && !n[0].c.includes('Secret'), [b1, n]);
  const n1 = n.length;
  await runSiteKeyExpire();
  ck('한 번만', (await query("SELECT COUNT(*) c FROM TB_NOTICE_MSG WHERE NOTICE_TITLE LIKE '[사이트 키] 시험%'"))[0].c == n1);
  await query('UPDATE TB_SITE_KEY SET EXPIRE_DT=DATE_SUB(NOW(),INTERVAL 1 MINUTE) WHERE SITE_KEY_ID=?', [key]);
  await runSiteKeyExpire();
  ck(
    '만료 처리',
    (await query('SELECT KEY_STS_CD s FROM TB_SITE_KEY WHERE SITE_KEY_ID=?', [key]))[0].s === 'EXPIRED' &&
      (await query("SELECT COUNT(*) c FROM TB_NOTICE_MSG WHERE NOTICE_TITLE LIKE '%만료되었습니다' AND NOTICE_TITLE LIKE '[사이트 키] 시험%'"))[0].c == n1,
  );
  d = (await call('GET', SI + '/detail?siteId=' + site, null, ad)).data;
  const ke = d.keys.find((x) => x.siteKeyId === key);
  ck('만료 표시', ke.keyStsNm === '만료');
  await call('PUT', SI + '/keys', { ...U, modDt: ke.modDt, expireDt: day(40) }, ad);
  ck(
    '연장하면 사용',
    (await query('SELECT KEY_STS_CD s,LAST_ALERT_DT l FROM TB_SITE_KEY WHERE SITE_KEY_ID=?', [key])).every((x) => x.s === 'ACTIVE' && x.l === null),
  );
  const k2 = d.keys.find((x) => x.siteKeyId === key2);
  ck(
    '폐기',
    (
      await call(
        'PUT',
        SI + '/keys/delete',
        { siteKeyId: key2, modDt: (await call('GET', SI + '/detail?siteId=' + site, null, ad)).data.keys.find((x) => x.siteKeyId === key2).modDt, reasonCn: RE },
        ad,
      )
    ).code === '0000' && cd(await rv({ siteKeyId: key2 })) === 'SYS_E_0010',
  );
  let last;
  for (let i = 0; i < 8; i++) last = await rv({ pwd: 'Wrong1234' });
  ck('한도 또는 잠금', cd(last) === 'RATE_LIMIT' || cd(last) === 'AUT_E_0022', last);
  await query('UPDATE TB_USER SET LOGIN_FAIL_CNT=0,LOCK_UNTIL_DT=NULL WHERE USER_ID=?', [ids[4]]);
  const sd = (await call('GET', SI + '/detail?siteId=' + site, null, ad)).data.site;
  ck(
    '사이트 삭제',
    (await call('PUT', SI + '/delete', { siteId: site, modDt: sd.modDt, reasonCn: RE }, ad)).code === '0000' &&
      cd(await call('GET', SI + '/detail?siteId=' + site, null, ad)) === 'SYS_E_0009' &&
      (await query("SELECT COUNT(*) c FROM TB_SITE_KEY WHERE SITE_ID=? AND (DEL_YN='N' OR KEY_STS_CD<>'REVOKED')", [site]))[0].c == 0,
  );
  // 약관
  const base = fs.readFileSync(PR + 'MarketingConsent/공간다원_마케팅_정보_수신_동의서_v1.0.docx');
  const doc = async (text) => {
    const z = await JSZip.loadAsync(base);
    z.file(
      'word/document.xml',
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p><w:r><w:t>${text}</w:t></w:r></w:p></w:body></w:document>`,
    );
    return z.generateAsync({ type: 'nodebuffer' });
  };
  const F = (o, buf, nm = 'a.docx') => {
    const f = new FormData();
    Object.entries(o).forEach(([k, v]) => f.append(k, v));
    if (buf) f.append('file', new Blob([buf]), nm);
    return f;
  };
  const M = { termsTypeCd: 'MARKETING', termsVer: '1.1', reasonCn: RE };
  ck('워드 아님', cd(await call('POST', TR, F(M, Buffer.from('hello')), ad)) === 'HOM_E_0016' && cd(await call('POST', TR, F(M), ad)) === 'HOM_E_0016');
  ck('빈 워드', cd(await call('POST', TR, F(M, await doc('')), ad)) === 'HOM_E_0016');
  ck('같은 버전', cd(await call('POST', TR, F({ ...M, termsVer: '1.0' }, base), ad)) === 'HOM_E_0017');
  ck('버전 모양', cd(await call('POST', TR, F({ ...M, termsVer: '../1' }, base), ad)) === 'COM_E_0003');
  r = await call('POST', TR, F(M, await doc('이 문서는 초안입니다')), ad);
  ck('초안 올리기', r.code === '0000' && fs.existsSync(PR + 'MarketingConsent/공간다원_마케팅_정보_수신_동의서_v1.1.docx'), r);
  const t1id = r.data.termsId;
  let v = await call('GET', TR + '/view?termsId=' + t1id, null, ad);
  ck('보기', v.data.html.includes('이 문서는 초안') && v.data.todoWords[0] === '초안' && v.data.firstYn === 'Y' && v.data.minEffectDt === day(0), v);
  const md = async (id) => (await call('GET', TR, null, ad)).data.types.flatMap((t) => t.versions).find((x) => x.termsId === id);
  const pb = async (id, e, x = {}) => call('PUT', TR + '/publish', { termsId: id, modDt: (await md(id)).modDt, effectDt: e, reasonCn: RE, ...x }, ad);
  ck('초안 글자 막음', cd(await pb(t1id, day(0))) === 'HOM_E_0019');
  ck('지난 시행일', cd(await pb(t1id, day(-1))) === 'HOM_E_0020');
  ck('낡은 교체', cd(await call('PUT', TR + '/file', F({ termsId: t1id, modDt: 'x', reasonCn: RE }, await doc('새 글')), ad)) === 'COM_E_0005');
  ck('파일 교체', (await call('PUT', TR + '/file', F({ termsId: t1id, modDt: (await md(t1id)).modDt, reasonCn: RE }, await doc('확정한 동의서')), ad)).code === '0000');
  ck('이전 파일 보관', fs.readdirSync(PR + 'MarketingConsent/Old').length === 1);
  ck('공개 화면에 게시 전', !(await call('GET', PUB)).data.types.find((t) => t.termsTypeCd === 'MARKETING').versions.some((x) => x.termsVer === '1.1' && x.statusCd !== 'DRAFT'));
  r = await pb(t1id, day(0));
  ck('게시', r.code === '0000', r);
  ck('공개 시행 중', (await call('GET', PUB)).data.types.find((t) => t.termsTypeCd === 'MARKETING').versions.find((x) => x.termsVer === '1.1').statusCd === 'CURRENT');
  ck(
    '게시본 교체 금지',
    cd(await call('PUT', TR + '/file', F({ termsId: t1id, modDt: (await md(t1id)).modDt, reasonCn: RE }, await doc('몰래')), ad)) === 'HOM_E_0018' &&
      cd(await pb(t1id, day(30))) === 'HOM_E_0018',
  );
  ck('낮은 버전', cd(await call('POST', TR, F({ ...M, termsVer: '0.9' }, base), ad)) === 'HOM_E_0021');
  fs.writeFileSync(PR + 'MarketingConsent/공간다원_마케팅_정보_수신_동의서_v1.2.docx', base);
  ck('등록 안 된 파일 덮지 않음', cd(await call('POST', TR, F({ ...M, termsVer: '1.2' }, await doc('둘째')), ad)) === 'HOM_E_0023');
  r = await call('POST', TR, F({ ...M, termsVer: '1.10' }, await doc('둘째 판')), ad);
  const t2 = r.data.termsId;
  ck('7일 규칙', cd(await pb(t2, day(6))) === 'HOM_E_0020');
  ck('30일 규칙', cd(await pb(t2, day(29), { majorYn: 'Y' })) === 'HOM_E_0020');
  ck('둘째 게시', (await pb(t2, day(7))).code === '0000' && (await md(t2)).statusCd === 'UPCOMING' && (await md(t1id)).statusCd === 'CURRENT');
  const g = await fetch(H + TR + '/file?termsId=' + t2, { headers: { Authorization: 'Bearer ' + ad } });
  ck('원본 받기', g.status === 200 && g.headers.get('content-disposition').includes('v1.10') && (await fetch(H + TR + '/file?termsId=' + t2)).status === 401);
  const a = await Promise.all([1, 2, 3].map(async () => call('POST', TR, F({ ...M, termsVer: '1.11' }, await doc('동시')), ad)));
  ck('동시 올리기 하나만', a.filter((x) => x.code === '0000').length === 1, a);

  // 공간톡 심볼 (D-31) — 등록과 이미지 교체
  const pic = await sharp({ create: { width: 80, height: 80, channels: 3, background: '#D99B52' } }).png().toBuffer();
  const sym = (o, name) => {
    const f = new FormData();
    Object.entries({ reasonCn: RE, ...o }).forEach(([k, v]) => f.append(k, v));
    f.append('image', new Blob([pic]), name);
    return f;
  };
  const made = await call('POST', SY, sym({ symbolCd: 'INT_TEST', symbolNm: '시험 심볼', symbolTxt: '시험', meaningCn: '시험 뜻', useSituCn: '시험할 때', altTxt: '시험 심볼', toneCd: 'NORMAL', sortOrd: '99', useYn: 'Y' }, '웃는 얼굴.png'), ad);
  const one = async () => (await query("SELECT SYMBOL_ID id, ORG_FILE_NM nm FROM TB_SYMBOL WHERE SYMBOL_CD='INT_TEST'"))[0];
  ck('심볼 등록 — 한글 파일 이름', made.code === '0000' && (await one())?.nm === '웃는 얼굴', [made, await one()]);
  const swap = await call('PUT', SY + '/image', sym({ symbolId: (await one())?.id ?? '' }, '새 그림 (2).png'), ad);
  ck('이미지 교체 — 한글 파일 이름', swap.code === '0000' && (await one())?.nm === '새 그림 (2)', [swap, await one()]);
} catch (e) {
  error = e;
}
await finish(error);
