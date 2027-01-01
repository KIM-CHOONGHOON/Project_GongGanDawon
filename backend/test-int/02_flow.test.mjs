// 처음부터 끝까지 이어지는 흐름 — npm run test:int 로 실행 (2027-01-01, D-69)
// 가입 → 초대로 친구 → 친구 요청 → 그룹 → 대화방 → 일정·증빙 → 신고 → 관리자 처리 → 로그아웃. 자료를 DB에 미리 넣지 않고 API로만 만듭니다.
import { C, H, PW, call, ck, day, finish, query, sharp, socket, wait } from './lib.mjs';
import { makeTermsFiles } from './terms.mjs';

const U = '/api/web/dawon/';
const SG = `${U}aut/sgn/reg/010000`;
const RE = '시험을 위한 사유입니다 열 글자';

/** 회원 가입 — 문자 키가 없으므로 인증번호만 DB에서 정해 줌 */
async function join(no, userNm, more = {}) {
  const mobileNo = `0100000800${no}`;
  const terms = (await call('GET', `${SG}/terms`)).data;
  await call('POST', `${SG}/sms`, { purposeCd: 'JOIN', mobileNo });
  await wait(80);
  const [{ id }] = await query('SELECT SMS_AUTH_ID id FROM TB_AUTH_SMS WHERE MOBILE_HASH=? ORDER BY SMS_AUTH_ID DESC LIMIT 1', [C.mobileHash(mobileNo)]);
  await query('UPDATE TB_AUTH_SMS SET CODE_HASH=?,EXPIRE_DT=DATE_ADD(NOW(),INTERVAL 3 MINUTE) WHERE SMS_AUTH_ID=?', [C.smsCodeHash(id, '123456'), id]);
  const { verifyToken } = (await call('POST', `${SG}/sms/verify`, { smsAuthId: id, code: '123456' })).data;
  const ver = (cd) => terms.terms?.find((t) => t.agreeTypeCd === cd)?.agreeVer ?? terms.terms?.find((t) => t.agreeTypeCd === cd)?.termsVer ?? '1.0';
  const r = await call('POST', SG, {
    verifyToken, mobileNo, userNm, email: `flow${no}@example.test`, password: PW, device: { deviceUuid: `uuid-flow-000${no}` },
    agrees: ['TERMS', 'PRIVACY', 'AGE14'].map((agreeTypeCd) => ({ agreeTypeCd, agreeVer: ver(agreeTypeCd), agreeYn: 'Y' })), ...more,
  });
  const [u] = await query('SELECT USER_ID id FROM TB_USER WHERE EMAIL_HASH=?', [C.emailHash(`flow${no}@example.test`)]);
  return { r, t: r.data?.accessToken, id: u?.id, no };
}

let error;
const socks = [];
try {
  await makeTermsFiles();
  // 1. 가입 — 첫 회원번호와 암호화 저장
  const a = await join(1, '흐름가');
  ck('첫 회원 가입', a.r.code === '0000' && a.id === '000000000000001', a.r);
  const [row] = await query('SELECT * FROM TB_USER WHERE USER_ID=?', [a.id]);
  ck('이메일·번호·비밀번호 원문이 DB에 없음', !/flow1@|01000008001|Test1234a/.test(JSON.stringify(row)));
  ck('같은 이메일 중복', (await call('POST', `${SG}/check`, { email: 'flow1@example.test' })).data.availableYn !== 'Y');

  // 2. 초대 코드로 가입하면 바로 친구
  const inv = await call('POST', `${U}mbr/inv/reg/020000`, { inviteTypeCd: 'FRIEND' }, a.t);
  const b = await join(2, '흐름나', { inviteCd: inv.data?.inviteCd });
  ck('초대로 친구', b.r.data?.friendYn === 'Y', [inv, b.r]);

  // 3. 친구 찾기 → 요청 → 수락
  const c = await join(3, '흐름다');
  const found = await call('POST', `${U}mbr/frd/reg/030100/search`, { searchTypeCd: 'EMAIL', searchValue: 'flow3@example.test' }, a.t);
  await call('POST', `${U}mbr/frd/reg/030100`, { findToken: found.data.user.findToken }, a.t);
  ck('받은 요청 1건', (await call('GET', `${U}mbr/frd/lst/030000/count`, null, c.t)).data.receivedCnt === 1);
  ck('친구 수락', (await call('PUT', `${U}mbr/frd/lst/030000`, { friendUserId: a.id, actionCd: 'ACCEPT' }, c.t)).code === '0000');

  // 4. 그룹 만들기 → 둘 다 수락
  const grp = await call('POST', `${U}mbr/grp/reg/010100`, { grpNm: '흐름모임', grpTypeCd: 'CLUB', members: [{ userId: b.id }, { userId: c.id }] }, a.t);
  ck('그룹 가입 요청 2건', grp.data?.addedCnt === 2, grp);
  for (const u of [b, c]) ck(`그룹 수락 ${u.no}`, (await call('PUT', `${U}mbr/inv/lst/020100`, { refTypeCd: 'GROUP', refId: grp.data.grpId, actionCd: 'ACCEPT' }, u.t)).code === '0000');

  // 5. 그룹 대화방 → 실시간 대화
  for (const u of [a, b, c]) socks.push(await socket(u.t));
  const room = await call('POST', `${U}cht/rom/reg/010100`, { grpId: grp.data.grpId, roomNm: '흐름방' }, a.t);
  const { roomId } = room.data;
  await wait(150);
  ck('대화방이 열렸다고 알림', socks[1].ev.some((e) => e[0] === 'room:created') && socks[2].ev.some((e) => e[0] === 'room:created'), socks[1].ev);
  for (const s of socks) await s.emitWithAck('room:join', { roomId });
  const sent = await socks[0].emitWithAck('message:send', { roomId, msgCn: '안녕하세요', clientMsgKey: 'k1' });
  await wait(150);
  ck('실시간으로 받음', sent.ok && socks[1].ev.some((e) => e[0] === 'message:new' && e[1].msgCn === '안녕하세요'), sent);
  ck('다시 열어도 보임', (await call('GET', `${U}cht/rom/dtl/020000?roomId=${roomId}`, null, c.t)).data.messages.some((m) => m.msgCn === '안녕하세요'));

  // 6. 일정 → 완료와 증빙
  const task = await call('POST', `${U}tsk/shr/reg/010000`, { roomId, taskTypeCd: 'WORK', taskTitle: '흐름 업무', dueDt: `${day(1)} 18:00`, members: [{ userId: b.id, taskMbrRoleCd: 'ASSIGNEE' }] }, a.t);
  const { taskId } = task.data;
  ck('담당자에게 알림', (await call('GET', `${U}mbr/ntc/lst/050000/count`, null, b.t)).data.unreadCnt >= 1);
  const form = new FormData();
  form.append('afterStsCd', 'DONE');
  form.append('files', new Blob([await sharp({ create: { width: 40, height: 40, channels: 3, background: '#336699' } }).png().toBuffer()]), '증빙.png');
  ck('완료와 증빙', (await call('POST', `${U}tsk/sts/reg/010200?taskId=${taskId}`, form, b.t)).code === '0000');
  const detail = (await call('GET', `${U}tsk/sts/reg/010200?taskId=${taskId}`, null, a.t)).data;
  const fileId = /C\d{11}/.exec(JSON.stringify(detail))[0];
  ck('참여자는 증빙을 봄', (await call('GET', `${U}tsk/sts/reg/010200/file?fileId=${fileId}`, null, c.t)).type === 'image/jpeg');
  ck('달력에도 보임', JSON.stringify((await call('GET', `${U}tsk/cal/lst/040000?viewCd=MONTH&baseDt=${day(1)}`, null, b.t)).data).includes(taskId));

  // 7. 대화방 밖 회원은 아무것도 못 봄
  const d = await join(4, '흐름라');
  for (const [nm, p] of [['대화방', `cht/rom/dtl/020000?roomId=${roomId}`], ['일정', `tsk/sts/reg/010200?taskId=${taskId}`], ['증빙', `tsk/sts/reg/010200/file?fileId=${fileId}`], ['팀', `tsk/tem/reg/030000?roomId=${roomId}`], ['그룹', `mbr/grp/lst/010000/members?grpId=${grp.data.grpId}`]]) {
    const r = await call('GET', U + p, null, d.t);
    ck(`남의 ${nm} 못 봄`, ['4030', '4040'].includes(r.code), r);
  }

  // 8. 신고 → 직원 관리자 처리 → 신고한 회원에게 결과
  await query("UPDATE TB_USER SET USER_TYPE_CD='STAFF',USER_ROLE_CD='ADMIN' WHERE USER_ID=?", [d.id]);
  await call('POST', `${U}mbr/frd/lst/030000/report`, { friendUserId: c.id, reportReasonCd: 'SPAM', reportCn: '광고' }, a.t);
  const F = '/api/web/admin/dawon/mbr/frd/lst/530000';
  const rep = (await call('GET', `${F}/reports?reportStsCd=RECEIVED`, null, d.t)).data.list[0];
  ck('권한이 바뀌면 바로 적용', rep?.targetUserId === c.id, rep);
  ck('신고 처리', (await call('PUT', `${F}/report`, { reportId: rep.reportId, reportStsCd: 'REVIEWED', reasonCn: RE }, d.t)).code === '0000');
  await wait(150);
  ck('신고한 회원에게 결과', socks[0].ev.some((e) => e[0] === 'notice:new' && e[1].noticeTitle.includes('신고')));
  ck('신고당한 회원은 모름', !JSON.stringify(socks[2].ev).includes('신고'));

  // 9. 로그아웃하면 그 로그인은 끝
  ck('로그아웃', (await call('POST', `${U}aut/lgn/dtl/020000/logout`, {}, b.t)).code === '0000');
  ck('로그아웃 뒤 막힘', (await call('GET', `${U}hom/myp/dsh/020000`, null, b.t)).code === '4010');
  ck('문자 발송 없음', !(await query("SELECT COUNT(*) c FROM TB_HOM_SMS_LOG WHERE SEND_STS_CD='SENT'"))[0].c && H.startsWith('http://127.0.0.1'));
} catch (e) { error = e; } finally { socks.forEach((s) => s.close()); }
await finish(error);
