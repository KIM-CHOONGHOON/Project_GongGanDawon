// 친구·그룹·초대 (D-64) — npm run test:int 로 실행 (2027-01-01, D-69)
import { C, H, PW, call, cd, ck, finish, io, nextId, query, wait, withTransaction } from './lib.mjs';
import { R, ids, makeMembers } from './fixtures.mjs';
const F = '/api/web/dawon/mbr/frd/lst/030000',
  S = '/api/web/dawon/mbr/frd/reg/030100',
  G = '/api/web/dawon/mbr/grp/lst/010000',
  N = '/api/web/dawon/mbr/grp/reg/010100',
  I = '/api/web/dawon/mbr/inv/reg/020000',
  X = '/api/web/dawon/mbr/inv/lst/020100',
  J = '/api/web/dawon/aut/sgn/reg/010000',
  D = '/api/web/dawon/cht/rom/dtl/020000',
  O = '/api/web/dawon/cht/rom/reg/010100';
let error;
await makeMembers();
try {
  const k = [],
    tk = [];
  for (let i = 0; i < 5; i++) {
    const r = await call('POST', '/api/web/dawon/aut/lgn/dtl/020000', { email: `t4${i}@example.test`, password: PW, device: { deviceUuid: 'uuid-t5-000' + i } });
    tk.push(r.data.accessToken);
  }
  for (const t of tk)
    k.push(
      await new Promise((res, rej) => {
        const s = io(H, { path: '/api/socket.io', transports: ['websocket'], auth: { token: t, channel: 'WEB' }, reconnection: false });
        s.ev = [];
        s.onAny((e, p) => s.ev.push([e, p]));
        s.on('connect', () => res(s));
        s.on('connect_error', rej);
      }),
    );
  const has = (i, e) => k[i].ev.some((x) => x[0] === e);
  const reset = () => k.forEach((s) => (s.ev.length = 0));
  const find = (t, v, i) => call('POST', S + '/search', { searchTypeCd: t, searchValue: v }, tk[i]);
  const act = (a, to, i) => call('PUT', F, { friendUserId: ids[to], actionCd: a }, tk[i]);
  const tab = async (t, i) => (await call('GET', F + '?tabCd=' + t, null, tk[i])).data;
  const rows = () => query('SELECT USER_ID u,FRIEND_USER_ID f,FRIEND_STS_CD s,DEL_YN d FROM TB_USER_FRIEND');
  // 찾기
  let r = await find('PHONE', '010-0000-9102', 0);
  ck('번호로 찾기·이름 가림', r.data.user.dispNm === '다*석' && r.data.user.relationCd === 'NONE' && !JSON.stringify(r).includes(ids[2]), r);
  const tok = r.data.user.findToken;
  ck('이메일', (await find('EMAIL', 'T41@example.test ', 0)).data.user.dispNm === '나나');
  ck('코드 소문자', (await find('CODE', 'tst40003', 0)).data.user.dispNm === '라*부');
  ck('본인', cd(await find('CODE', 'TST40000', 0)) === 'MBR_E_0003');
  ck('없음', cd(await find('CODE', 'ZZZZZZZZ', 0)) === 'MBR_E_0002');
  ck('형식', cd(await find('PHONE', '123', 0)) === 'COM_E_0003');
  await call('PUT', S + '/me', { phoneSearchYn: 'N' }, tk[3]);
  ck('찾기 끔', cd(await find('PHONE', '01000009103', 0)) === 'MBR_E_0002');
  ck('내 코드', (await call('GET', S + '/me', null, tk[3])).data.phoneSearchYn === 'N');
  // 회원번호만으로는 요청 불가
  ck('번호 열거 차단', cd(await call('POST', S, { targetUserId: ids[3], roomId: R }, tk[0])) === 'MBR_E_0014');
  ck('번호만', (await call('POST', S, { targetUserId: ids[3] }, tk[0])).code === '4000');
  ck('남의 토큰', cd(await call('POST', S, { findToken: tok }, tk[1])) === 'MBR_E_0004');
  ck('고친 토큰', cd(await call('POST', S, { findToken: tok.slice(0, -6) + 'AAAAAA' }, tk[0])) === 'MBR_E_0004');
  ck('외부인이 방 회원에게', cd(await call('POST', S, { targetUserId: ids[0], roomId: R }, tk[3])) === 'MBR_E_0014');
  // 요청·수락
  r = await call('POST', S, { findToken: tok, reqMsg: '안녕하세요' }, tk[0]);
  await wait(150);
  ck('요청', r.data.friendStsCd === 'REQUESTED' && has(2, 'friend:requested') && has(2, 'notice:new') && !has(1, 'notice:new'), r);
  ck('또 요청', cd(await call('POST', S, { findToken: tok }, tk[0])) === 'MBR_E_0009');
  r = await tab('RECEIVED', 2);
  ck('받은 요청', r.list[0].dispNm === '가방장' && r.list[0].reqMsg === '안녕하세요' && r.receivedCnt === 1, r);
  ck('보낸 요청은 이름 가림', (await tab('SENT', 0)).list[0].dispNm === '다*석');
  ck('보낸 쪽이 수락', cd(await act('ACCEPT', 2, 0)) === 'MBR_E_0011');
  reset();
  r = await act('ACCEPT', 0, 2);
  await wait(150);
  ck('수락', r.code === '0000' && has(0, 'friend:accepted') && has(2, 'friend:accepted') && has(0, 'notice:new'), r);
  ck('친구 이름', (await tab('FRIEND', 0)).list[0].dispNm === '다참석');
  r = await call('PUT', F + '/setting', { friendUserId: ids[2], friendNickNm: '다람쥐', favoriteYn: 'Y' }, tk[0]);
  ck('별명', (await tab('FRIEND', 0)).list[0].dispNm === '다람쥐' && (await tab('FRIEND', 2)).list[0].dispNm === '가방장');
  ck('친구 아님 설정', cd(await call('PUT', F + '/setting', { friendUserId: ids[3] }, tk[0])) === 'MBR_E_0011');
  // 대화
  r = await call('POST', O, { userIds: [ids[2]] }, tk[0]);
  ck('1:1 열기', r.data.roomTypeCd === 'DIRECT', r);
  const dm = r.data.roomId;
  ck('친구 아닌 대화', cd(await call('POST', O, { userIds: [ids[3]] }, tk[0])) === 'NOT_FRIEND');
  const lock = async (i) => (await call('GET', D + '?roomId=' + dm, null, tk[i])).data.room.lockReasonCd;
  ck('보낼 수 있음', (await lock(0)) === null);
  // 차단
  reset();
  ck('차단', (await act('BLOCK', 0, 2)).code === '0000');
  await wait(150);
  ck('차단은 알리지 않음', !k[0].ev.length, k[0].ev);
  ck('차단당한 쪽 문구', (await lock(0)) === 'NOT_FRIEND');
  ck('차단한 쪽 문구', (await lock(2)) === 'BLOCKED');
  ck('차단당한 쪽 목록 그대로', (await tab('FRIEND', 0)).list.length === 1);
  ck('차단 목록', (await tab('BLOCKED', 2)).list[0].dispNm === '가방장');
  await k[0].emitWithAck('room:join', { roomId: dm });
  r = await k[0].emitWithAck('message:send', { roomId: dm, msgCn: 'x', clientMsgKey: 'a' });
  ck('차단 뒤 발신 거부', r.reason === 'NOT_FRIEND', r);
  ck('차단당한 쪽이 친구 삭제', (await act('DELETE', 2, 0)).code === '0000');
  ck(
    '상대 차단은 남음',
    (await rows()).some((x) => x.u === ids[2] && x.s === 'BLOCKED' && x.d === 'N'),
  );
  ck('차단한 회원은 못 찾음', cd(await find('CODE', 'TST40002', 0)) === 'MBR_E_0002');
  reset();
  r = await call('POST', S, { targetUserId: ids[2], roomId: R }, tk[0]);
  await wait(150);
  ck('조용한 요청', r.data.friendStsCd === 'REQUESTED' && !k[2].ev.length, [r, k[2].ev]);
  ck('차단 유지', (await rows()).some((x) => x.u === ids[2] && x.s === 'BLOCKED' && x.d === 'N') && (await tab('SENT', 0)).list.length === 1);
  ck('내가 차단한 회원에 요청', cd(await call('POST', S, { targetUserId: ids[0], roomId: R }, tk[2])) === 'MBR_E_0010');
  ck('차단 해제', (await act('UNBLOCK', 0, 2)).code === '0000');
  ck(
    '해제하면 처음으로',
    (await rows()).every((x) => x.d === 'Y'),
    await rows(),
  );
  // 서로 차단
  const beF = async (a, b) => {
    await call('POST', S, { targetUserId: ids[b], roomId: R }, tk[a]);
    return act('ACCEPT', a, b);
  };
  await beF(0, 1);
  await act('BLOCK', 1, 0);
  await act('BLOCK', 0, 1);
  await act('UNBLOCK', 1, 0);
  ck(
    '서로 차단 — 상대 것은 유지',
    (await rows()).some((x) => x.u === ids[1] && x.f === ids[0] && x.s === 'BLOCKED' && x.d === 'N'),
  );
  await act('UNBLOCK', 0, 1);
  // 거절
  await call('POST', S, { targetUserId: ids[1], roomId: R }, tk[2]);
  await act('REJECT', 2, 1);
  ck('거절은 모름', (await tab('SENT', 2)).list.length === 1);
  await act('CANCEL', 1, 2);
  reset();
  r = await call('POST', S, { targetUserId: ids[1], roomId: R }, tk[2]);
  await wait(150);
  ck('거절 30일 — 취소 뒤 재요청은 조용히', r.data.friendStsCd === 'REQUESTED' && !k[1].ev.length && (await tab('RECEIVED', 1)).list.length === 0, r);
  await act('CANCEL', 1, 2);
  await query('UPDATE TB_USER_FRIEND SET MOD_DT=NOW()-INTERVAL 31 DAY WHERE USER_ID=? AND FRIEND_USER_ID=?', [ids[1], ids[2]]);
  r = await call('POST', S, { targetUserId: ids[1], roomId: R }, tk[2]);
  ck('30일 뒤', (await tab('RECEIVED', 1)).list.length === 1);
  // 취소 뒤 24시간 안 재요청 알림 없음
  await act('CANCEL', 1, 2);
  reset();
  await call('POST', S, { targetUserId: ids[1], roomId: R }, tk[2]);
  await wait(150);
  ck('재요청 알림 한 번만', has(1, 'friend:requested') && !has(1, 'notice:new'), k[1].ev);
  // 서로 동시에 요청
  await act('CANCEL', 1, 2);
  await query('DELETE FROM TB_USER_FRIEND WHERE USER_ID IN (?,?)', [ids[1], ids[2]]);
  const two = await Promise.all([call('POST', S, { targetUserId: ids[1], roomId: R }, tk[2]), call('POST', S, { targetUserId: ids[2], roomId: R }, tk[1])]);
  ck(
    '동시에 요청하면 친구',
    two
      .map((x) => x.data.friendStsCd)
      .sort()
      .join() === 'ACCEPTED,REQUESTED' && (await tab('FRIEND', 1)).list.length === 1,
    two,
  );
  // 제한
  await query('UPDATE TB_USER SET FRIEND_REQ_LIMIT_DT=NOW()+INTERVAL 1 DAY WHERE USER_ID=?', [ids[0]]);
  ck('관리자 제한', cd(await call('POST', S, { targetUserId: ids[1], roomId: R }, tk[0])) === 'MBR_E_0005');
  await query('UPDATE TB_USER SET FRIEND_REQ_LIMIT_DT=NULL WHERE USER_ID=?', [ids[0]]);
  // 신고
  const rep = (to, i) => call('POST', F + '/report', { friendUserId: ids[to], reportReasonCd: 'ABUSE', reportCn: '내용' }, tk[i]);
  ck('신고', (await rep(2, 1)).code === '0000');
  ck('24시간', cd(await rep(2, 1)) === 'MBR_E_0012');
  ck('관계 없는 회원', cd(await rep(3, 1)) === 'MBR_E_0011');
  ck('사유', cd(await call('POST', F + '/report', { friendUserId: ids[2], reportReasonCd: 'XX' }, tk[1])) === 'COM_E_0003');
  // 그룹
  r = await call('GET', N, null, tk[1]);
  ck('그룹 화면 정보', r.data.types.length === 3 && r.data.friends.length === 1, r);
  r = await call('POST', N + '/search', { keyword: 't43@example.test' }, tk[1]);
  const gt = r.data.user.findToken;
  ck('그룹 찾기', r.data.user.dispNm === '라*부');
  ck('친구용 토큰은 안 됨', cd(await call('POST', N, { grpNm: 'g', grpTypeCd: 'CLUB', members: [{ findToken: tok }] }, tk[0])) === 'MBR_E_0004');
  ck('회원번호 추가 차단', cd(await call('POST', N, { grpNm: 'g', grpTypeCd: 'CLUB', members: [{ userId: ids[4] }] }, tk[1])) === 'MBR_E_0023');
  reset();
  r = await call('POST', N, { grpNm: "등산 '모임'", grpTypeCd: 'CLUB', grpDesc: '토요일', members: [{ userId: ids[2], mbrAliasNm: '총무' }, { findToken: gt }] }, tk[1]);
  ck('그룹 만들기', r.data.addedCnt === 2, r);
  const g = r.data.grpId;
  await wait(150);
  ck('가입 요청 알림', has(2, 'notice:new') && has(3, 'notice:new') && !has(1, 'notice:new'));
  ck('수락 전에는 안 보임', (await call('GET', G, null, tk[2])).data.groups.length === 0 && cd(await call('GET', G + '/members?grpId=' + g, null, tk[2])) === 'MBR_E_0015');
  ck('배지', (await call('GET', F + '/count', null, tk[2])).data.groupCnt === 1);
  r = await call('GET', G + '/members?grpId=' + g, null, tk[1]);
  ck(
    '대기 회원 이름 가림',
    r.data.members.length === 3 && r.data.members.find((m) => m.userId === ids[3]).dispNm === '라*부' && r.data.members.find((m) => m.userId === ids[2]).relationCd === 'FRIEND',
    r,
  );
  const dec = (i, a) => call('PUT', X, { refTypeCd: 'GROUP', refId: g, actionCd: a }, tk[i]);
  await dec(2, 'ACCEPT');
  await dec(3, 'REJECT');
  r = await call('GET', G + '/members?grpId=' + g, null, tk[2]);
  ck('수락 뒤', r.data.members.length === 2 && r.data.myRoleCd === 'MEMBER' && r.data.members.find((m) => m.userId === ids[2]).mbrAliasNm === '총무', r);
  r = await call('POST', N + '/members', { grpId: g, members: [{ findToken: gt }, { userId: ids[2] }] }, tk[1]);
  ck('거절·이미 회원은 건너뜀', r.data.addedCnt === 0 && r.data.skippedCnt === 2, r);
  ck('일반 회원은 추가 불가', cd(await call('POST', N + '/members', { grpId: g, members: [{ userId: ids[1] }] }, tk[2])) === 'MBR_E_0016');
  ck('외부인', cd(await call('GET', N + '?grpId=' + g, null, tk[0])) === 'MBR_E_0015');
  ck(
    '이름 수정',
    (await call('PUT', N, { grpId: g, grpNm: '새 이름', grpTypeCd: 'COMPANY' }, tk[1])).code === '0000' && (await call('GET', G, null, tk[2])).data.groups[0].grpNm === '새 이름',
  );
  ck('유형 오류', cd(await call('PUT', N, { grpId: g, grpNm: '새 이름', grpTypeCd: 'X' }, tk[1])) === 'COM_E_0003');
  ck('회원은 그룹방 불가', cd(await call('POST', O, { grpId: g }, tk[2])) === 'MBR_E_0016');
  ck('그룹방', (await call('POST', O, { grpId: g }, tk[1])).data.roomTypeCd === 'GROUP');
  ck('같은 그룹 친구 요청', cd(await call('POST', S, { targetUserId: ids[1], grpId: g }, tk[2])) === 'MBR_E_0008');
  ck('그룹장 나가기 불가', cd(await call('PUT', G + '/leave', { grpId: g }, tk[1])) === 'MBR_E_0018');
  ck('일반 회원 역할 변경 불가', cd(await call('PUT', G + '/role', { grpId: g, userId: ids[1], grpRoleCd: 'MEMBER' }, tk[2])) === 'MBR_E_0017');
  reset();
  ck('그룹장 넘기기', (await call('PUT', G + '/role', { grpId: g, userId: ids[2], grpRoleCd: 'OWNER' }, tk[1])).code === '0000');
  await wait(150);
  ck(
    '넘긴 뒤',
    (await call('GET', G, null, tk[1])).data.groups[0].myRoleCd === 'ADMIN' &&
      (await call('GET', G, null, tk[2])).data.groups[0].myRoleCd === 'OWNER' &&
      has(2, 'group:changed') &&
      has(2, 'notice:new'),
  );
  ck('관리자는 그룹장 제외 불가', cd(await call('PUT', G + '/member/remove', { grpId: g, userId: ids[2] }, tk[1])) === 'MBR_E_0017');
  ck('나가기', (await call('PUT', G + '/leave', { grpId: g }, tk[1])).code === '0000' && (await call('GET', G, null, tk[1])).data.groups.length === 0);
  r = await call('POST', N + '/members', { grpId: g, members: [{ userId: ids[1] }] }, tk[2]);
  ck('다시 초대', r.data.addedCnt === 1, r);
  ck(
    '요청 취소',
    (await call('PUT', G + '/member/remove', { grpId: g, userId: ids[1] }, tk[2])).code === '0000' && (await call('GET', X + '?tabCd=PENDING', null, tk[1])).data.list.length === 0,
  );
  // 초대
  r = await call('POST', I, { inviteTypeCd: 'FRIEND' }, tk[1]);
  ck('친구 초대', /^[A-Z2-9]{8}$/.test(r.data.inviteCd) && r.data.shareText.includes('나나님'), r);
  const fi = r.data;
  ck('그룹 초대 권한', cd(await call('POST', I, { inviteTypeCd: 'GROUP', refId: g }, tk[1])) === 'MBR_E_0016');
  const gi = (await call('POST', I, { inviteTypeCd: 'GROUP', refId: g }, tk[2])).data;
  ck('거래처 초대 없음', cd(await call('POST', I, { inviteTypeCd: 'PARTNER', refId: g }, tk[2])) === 'COM_E_0003');
  ck('초대 확인', (await call('GET', J + '/invite?inviteCd=' + gi.inviteCd)).data.grpNm === '새 이름');
  const terms = (await call('GET', J + '/terms')).data.terms;
  const vt = async (mo) => {
    const t = C.newVerifyToken();
    await withTransaction(async (tx) => {
      const id = await nextId(tx, 'TB_AUTH_SMS');
      await tx.query(
        "INSERT INTO TB_AUTH_SMS (SMS_AUTH_ID,MOBILE_HASH,SMS_PURPOSE_CD,CODE_HASH,EXPIRE_DT,REQ_IP_ENC,REQ_IP_HASH,VERIFY_DT,VERIFY_TOKEN_HASH,REG_USER_ID,MOD_USER_ID) VALUES (?,?,'JOIN',?,NOW()+INTERVAL 3 MINUTE,?,?,NOW(),?,'ZZTEST','ZZTEST')",
        [id, C.mobileHash(mo), C.smsCodeHash(id, '123456'), C.encrypt('x'), C.ipHash('zz'), C.verifyTokenHash(t)],
      );
    });
    return t;
  };
  const join = async (n, cdv) =>
    call('POST', J, {
      verifyToken: await vt('0100000911' + n),
      email: `j${n}@example.test`,
      password: PW,
      userNm: '새회원' + n,
      mobileNo: '0100000911' + n,
      inviteCd: cdv,
      agrees: ['TERMS', 'PRIVACY', 'AGE14'].map((c) => ({ agreeTypeCd: c, agreeYn: 'Y', agreeVer: terms.find((t) => t.agreeTypeCd === c)?.agreeVer })),
      device: { deviceUuid: 'uuid-j-000' + n },
    });
  reset();
  r = await join(1, fi.inviteCd);
  await wait(200);
  ck('친구 초대 가입', r.data?.friendYn === 'Y' && has(1, 'friend:accepted') && !JSON.stringify(r).includes('friendOf'), r);
  ck('초대 한 번만', (await call('GET', J + '/invite?inviteCd=' + fi.inviteCd)).code === '4040');
  r = await join(2, gi.inviteCd);
  const jt = r.data?.accessToken;
  const jx = await call('GET', X + '?tabCd=PENDING', null, jt);
  ck('그룹 초대 가입 → 받은 초대', jx.data?.list?.[0]?.refNm === '새 이름' && jx.data.list[0].reqUserNm === '다참석', [r, jx]);
  ck(
    '수락하면 회원',
    (await call('PUT', X, { refTypeCd: 'GROUP', refId: g, actionCd: 'ACCEPT' }, jt)).code === '0000' && (await call('GET', G, null, jt)).data.groups.length === 1,
  );
  r = await call('GET', I, null, tk[1]);
  ck('초대 목록', r.data.list[0].inviteStsCd === 'JOINED' && r.data.list[0].joinDispNm === '새회원1' && r.data.list[0].inviteCd === null && r.data.leftCnt === 29, r);
  const c = (await call('POST', I, { inviteTypeCd: 'FRIEND' }, tk[1])).data;
  ck('남의 초대 취소', cd(await call('PUT', I + '/cancel', { inviteId: c.inviteId }, tk[2])) === 'MBR_E_0022');
  ck('취소', (await call('PUT', I + '/cancel', { inviteId: c.inviteId }, tk[1])).code === '0000' && (await call('GET', J + '/invite?inviteCd=' + c.inviteCd)).code === '4040');
  const many = await Promise.all(
    Array(31)
      .fill(0)
      .map(() => call('POST', I, { inviteTypeCd: 'FRIEND' }, tk[0])),
  );
  ck('하루 30건 (동시)', many.filter((x) => x.code === '0000').length === 30 && many.filter((x) => cd(x) === 'MBR_E_0021').length === 1, many.map((x) => x.code + cd(x)).join());
  // 그룹 삭제
  reset();
  ck('그룹 삭제', (await call('PUT', G + '/delete', { grpId: g }, tk[2])).code === '0000' && (await call('GET', G, null, tk[2])).data.groups.length === 0);
  // 대화방 참여자 관계
  r = await call('GET', D + '?roomId=' + R, null, tk[1]);
  ck(
    '참여자 관계',
    r.data.members.find((m) => m.userId === ids[2]).relationCd === 'FRIEND' &&
      r.data.members.find((m) => m.userId === ids[0]).relationCd === 'NONE' &&
      r.data.members.find((m) => m.userId === ids[1]).relationCd === 'ME',
    r.data.members,
  );
  ck('로그인 전', (await call('GET', F)).code === '4010');
  // 회원별 한도
  let lim = 0;
  for (let i = 0; i < 22; i++) if (cd(await find('CODE', 'ZZZZZZZZ', 4)) === 'RATE_LIMIT') lim++;
  ck('찾기 분당 20회', lim === 2, lim);
  ck('다른 회원은 영향 없음', cd(await find('CODE', 'ZZZZZZZZ', 3)) === 'MBR_E_0002');
  k.forEach((s) => s.close());
} catch (e) {
  error = e;
}
await finish(error);
