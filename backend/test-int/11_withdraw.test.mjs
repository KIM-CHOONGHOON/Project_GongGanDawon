// 회원 탈퇴와 관리자 대신 처리 (D-70) — npm run test:int 로 실행
// 탈퇴한 뒤 DB의 모든 글자 칸과 저장 폴더를 뒤져 개인정보가 남지 않았는지 확인합니다. 새 표를 만들어도 자동으로 함께 확인합니다.
import fs from 'node:fs';
import { C, H, PW, STORAGE, call, cd, ck, day, finish, login, loginAll, query, sharp, socket, wait } from './lib.mjs';
import { R, ids, makeStaff } from './fixtures.mjs';

const U = '/api/web/dawon/';
const W = `${U}mbr/prf/del/040100`;
const A = '/api/web/admin/dawon/mbr/prf/del/540100';
const RE = '전화로 본인 확인을 마친 탈퇴 요청입니다';
const NAMES = ['나담당', '나나', '방별명', '그룹별칭', '내친구별명'];
const count = async (sql, p = []) => Number(Object.values((await query(sql, p))[0])[0]);

/** 모든 표의 글자 칸에서 찾기 → ['표.칸', …]. 회원이 직접 쓴 대화(TEXT)는 뺌 */
async function findEverywhere(words) {
  const cols = await query("SELECT TABLE_NAME t, COLUMN_NAME c FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND DATA_TYPE IN ('char','varchar','text','mediumtext','longtext')");
  const hits = [];
  for (const { t, c } of cols) {
    const n = await count(`SELECT COUNT(*) FROM \`${t}\` WHERE (${words.map(() => `\`${c}\` LIKE ?`).join(' OR ')})${t === 'TB_CHAT_MSG' ? " AND MSG_TYPE_CD <> 'TEXT'" : ''}`, words.map((w) => `%${w}%`));
    if (n) hits.push(`${t}.${c}`);
  }
  return hits;
}

let error;
const socks = [];
try {
  await makeStaff();
  const tk = await loginAll(5);
  const me = ids[1];
  for (let i = 0; i < 3; i += 1) socks.push(await socket(tk[i]));

  // 1. 탈퇴할 회원의 자료를 API 로 골고루 만듦
  await query("INSERT INTO TB_USER_FRIEND (USER_ID,FRIEND_USER_ID,FRIEND_STS_CD,FRIEND_SRC_CD,FRIEND_NICK_NM,REQ_DT,ACCEPT_DT,REG_USER_ID,MOD_USER_ID) VALUES (?,?,'ACCEPTED','CODE','내친구별명',NOW(),NOW(),?,?),(?,?,'ACCEPTED','CODE',NULL,NOW(),NOW(),?,?)", [ids[0], me, me, me, me, ids[0], me, me]);
  const dm = await call('POST', `${U}cht/rom/reg/010100`, { userIds: [ids[0]] }, tk[1]);
  const grp = await call('POST', `${U}mbr/grp/reg/010100`, { grpNm: '탈퇴모임', grpTypeCd: 'CLUB', members: [{ userId: ids[0] }] }, tk[1]);
  const { grpId } = grp.data;
  await call('PUT', `${U}mbr/inv/lst/020100`, { refTypeCd: 'GROUP', refId: grpId, actionCd: 'ACCEPT' }, tk[0]);
  const solo = await call('POST', `${U}mbr/grp/reg/010100`, { grpNm: '혼자모임', grpTypeCd: 'CLUB', members: [] }, tk[1]);
  await query("UPDATE TB_MEMBER_GROUP SET MBR_ALIAS_NM='그룹별칭' WHERE USER_ID=?", [me]);
  const own = await call('POST', `${U}cht/rom/reg/010100`, { grpId, roomNm: '탈퇴자가 만든 방' }, tk[1]);
  const task = await call('POST', `${U}tsk/shr/reg/010000`, { roomId: R, taskTypeCd: 'WORK', taskTitle: '함께하는 업무', dueDt: `${day(1)} 18:00`, members: [{ userId: me, taskMbrRoleCd: 'ASSIGNEE' }, { userId: ids[2], taskMbrRoleCd: 'ASSIGNEE' }] }, tk[1]);
  const { taskId } = task.data;
  const form = () => { const f = new FormData(); f.append('afterStsCd', 'DONE'); return f; };
  await call('POST', `${U}tsk/sts/reg/010200?taskId=${taskId}`, form(), tk[2]);
  await call('PUT', `${U}tsk/shr/reg/010000`, { taskId, taskTypeCd: 'WORK', taskTitle: '함께하는 업무 2', dueDt: `${day(2)} 18:00`, members: [{ userId: me, taskMbrRoleCd: 'ASSIGNEE' }, { userId: ids[2], taskMbrRoleCd: 'ASSIGNEE' }] }, tk[1]);
  await call('PUT', `${U}cht/rom/dtl/020000/nick`, { roomId: R, roomNickNm: '방별명' }, tk[1]);
  for (const s of socks) await s.emitWithAck('room:join', { roomId: R });
  await socks[1].emitWithAck('message:send', { roomId: R, msgCn: '제가 남긴 말입니다', clientMsgKey: 'w1' });
  await call('POST', `${U}mbr/inv/reg/020000`, { inviteTypeCd: 'FRIEND' }, tk[1]);
  const f = new FormData();
  f.append('file', new Blob([await sharp({ create: { width: 30, height: 30, channels: 3, background: '#abc' } }).png().toBuffer()]), '나담당_등록증.png');
  await call('POST', `${U}mbr/prf/upd/040000/file`, f, tk[1]);
  const biz = await call('PUT', `${U}mbr/prf/upd/040000`, { nickNm: '나나', userBizTypeCd: 'SELLER', bizRegNo: '1234567891', ceoNm: '나담당', bizAddr: '서울 나담당로 1', bizCondNm: '도매', bizItemNm: '의류' }, tk[1]);
  const files = () => (fs.existsSync(`${STORAGE}Member/Biz/${me}`) ? fs.readdirSync(`${STORAGE}Member/Biz/${me}`) : []);
  ck('시험 자료 준비', [dm, grp, solo, own, task, biz].every((r) => r.code === '0000') && files().length === 1, [dm, grp, solo, own, task, biz, files()]);
  const before = await findEverywhere(NAMES);
  ck('탈퇴 전에는 이름이 여러 곳에 있음', ['TB_USER.USER_NM', 'TB_USER.NICK_NM', 'TB_USER.CEO_NM', 'TB_CHAT_MSG.MSG_CN', 'TB_NOTICE_MSG.NOTICE_CN', 'TB_USER_FRIEND.FRIEND_NICK_NM', 'TB_CHAT_ROOM_MBR.ROOM_NICK_NM', 'TB_MEMBER_GROUP.MBR_ALIAS_NM'].every((x) => before.includes(x)), before);

  // 2. 막히는 조건
  const info = (await call('GET', W, null, tk[1])).data;
  ck('탈퇴 전 확인', info.canYn === 'N' && info.groups.length === 1 && info.groups[0].grpNm === '탈퇴모임' && info.groups[0].otherCnt === 1 && info.roomCnt === 3 && info.friendCnt === 1 && info.reasons.length === 5, info);
  ck('확인을 누르지 않음', cd(await call('POST', W, { password: PW }, tk[1])) === 'MBR_E_0033');
  ck('없는 탈퇴 이유', cd(await call('POST', W, { password: PW, confirmYn: 'Y', reasonCd: 'X' }, tk[1])) === 'COM_E_0003');
  ck('그룹장은 막힘', cd(await call('POST', W, { password: PW, confirmYn: 'Y' }, tk[1])) === 'MBR_E_0032');
  ck('직원은 막힘', (await call('GET', W, null, tk[4])).data.staffYn === 'Y' && cd(await call('POST', W, { password: PW, confirmYn: 'Y' }, tk[4])) === 'MBR_E_0031');
  await call('PUT', `${U}mbr/grp/lst/010000/role`, { grpId, userId: ids[0], grpRoleCd: 'OWNER' }, tk[1]);
  ck('그룹장을 넘기면 가능', (await call('GET', W, null, tk[1])).data.canYn === 'Y');
  const wrong = await call('POST', W, { password: 'Wrong1234', confirmYn: 'Y' }, tk[1]);
  ck('비밀번호가 틀리면 횟수를 셈', wrong.code === '4000' && wrong.data.remainCnt === 4 && (await count('SELECT LOGIN_FAIL_CNT FROM TB_USER WHERE USER_ID=?', [me])) === 1, wrong);
  ck('막힌 동안 아무것도 지우지 않음', (await count("SELECT COUNT(*) FROM TB_USER WHERE USER_ID=? AND DEL_YN='N' AND USER_NM='나담당'", [me])) === 1 && files().length === 1);

  // 3. 탈퇴
  socks.forEach((s) => { s.ev.length = 0; });
  const raw = await fetch(H + W, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${tk[1]}` }, body: JSON.stringify({ password: PW, confirmYn: 'Y', reasonCd: 'PRIVACY' }) });
  const out = await raw.json();
  await wait(250);
  ck('탈퇴', out.code === '0000' && out.message.includes('탈퇴가 끝났습니다'), out);
  ck('로그인 쿠키를 지움', /dw_rt=;/.test(raw.headers.get('set-cookie') ?? ''));
  const after = await findEverywhere(NAMES);
  ck('이름·별명이 DB 어디에도 없음', after.length === 0, after);
  const [u] = await query('SELECT * FROM TB_USER WHERE USER_ID=?', [me]);
  const filled = Object.entries(u).filter(([k, v]) => v !== null && v !== '' && !['USER_ID', 'EMAIL_HASH', 'USER_NM', 'REG_DT', 'MOD_DT', 'WITHDRAW_DT', 'WITHDRAW_REASON_CD'].includes(k)).map(([k, v]) => `${k}=${v}`).sort();
  ck('회원 행에 뜻 있는 값이 없음', filled.join() === ['DEL_YN=Y', 'ENC_KEY_VER=1', 'LOGIN_FAIL_CNT=0', `MOD_USER_ID=${me}`, 'PHONE_SEARCH_YN=N', 'REG_USER_ID=SYSTEM', 'USER_BIZ_TYPE_CD=NONE', 'USER_ROLE_CD=USER', 'USER_STS_CD=INACTIVE', 'USER_TYPE_CD=GENERAL'].join(), filled);
  ck('이메일·번호로 찾을 수 없음', u.USER_NM === '탈퇴한 회원' && u.EMAIL_HASH !== C.emailHash('t41@example.test') && u.WITHDRAW_REASON_CD === 'PRIVACY' && u.WITHDRAW_PROC_CN === null);
  ck('이메일 해시가 다른 표에도 없음', (await findEverywhere([C.emailHash('t41@example.test'), 'FRIEND_CD_NONE'])).length === 0);
  ck('사업자등록증 파일 삭제', files().length === 0);
  ck('친구·알림·개인 권한·비밀번호 암호값 삭제', (await count('SELECT (SELECT COUNT(*) FROM TB_USER_FRIEND WHERE USER_ID=? OR FRIEND_USER_ID=?)+(SELECT COUNT(*) FROM TB_NOTICE_MSG WHERE RCV_USER_ID=?)+(SELECT COUNT(*) FROM TB_USER_PGM_AUTH WHERE USER_ID=?)+(SELECT COUNT(*) FROM TB_USER_PWD_HIST WHERE USER_ID=? AND PWD_HASH IS NOT NULL)', [me, me, me, me, me])) === 0);
  ck('초대·로그인 종료', (await count("SELECT (SELECT COUNT(*) FROM TB_USER_INVITE WHERE INVITER_USER_ID=? AND INVITE_STS_CD='ISSUED')+(SELECT COUNT(*) FROM TB_USER_SESSION WHERE USER_ID=? AND SESSION_STS_CD='ACTIVE')", [me, me])) === 0 && (await count("SELECT COUNT(*) FROM TB_USER_SESSION WHERE USER_ID=? AND END_REASON='회원 탈퇴'", [me])) === 1);

  // 4. 남은 사람들
  ck('탈퇴한 화면은 바로 로그아웃', socks[1].ev.some((e) => e[0] === 'auth:logout') && !socks[1].connected, socks[1].ev);
  ck('남은 사람에게 실시간 안내', ['message:new', 'room:member-left', 'room:updated', 'friend:removed', 'group:changed'].every((n) => socks[0].ev.some((e) => e[0] === n)), socks[0].ev.map((e) => e[0]));
  ck('남은 담당자가 끝냈으면 업무도 완료', socks[2].ev.some((e) => e[0] === 'task:changed') && (await count("SELECT COUNT(*) FROM TB_TASK_ITEM WHERE TASK_ID=? AND TASK_STS_CD='DONE'", [taskId])) === 1);
  const room = await call('GET', `${U}cht/rom/dtl/020000?roomId=${R}`, null, tk[0]);
  ck('대화방 열림', room.code === '0000', room);
  const said = room.data.messages.find((m) => m.msgCn === '제가 남긴 말입니다');
  ck('대화는 남고 이름만 바뀜', said?.sendDispNm === '탈퇴한 회원' && room.data.messages.some((m) => m.msgCn === '탈퇴한 회원이 대화방에서 나갔습니다.'), room.data.messages);
  const list = await call('GET', `${U}cht/rom/lst/010000`, null, tk[0]);
  const direct = list.data.rooms.find((x) => x.roomId === dm.data.roomId);
  ck('1:1 대화방도 열림', /탈퇴한 회원/.test(JSON.stringify(direct)) && (await call('GET', `${U}cht/rom/dtl/020000?roomId=${dm.data.roomId}`, null, tk[0])).code === '0000', direct);
  const no = await socks[0].emitWithAck('message:send', { roomId: dm.data.roomId, msgCn: 'x', clientMsgKey: 'w2' });
  ck('탈퇴한 회원에게는 보낼 수 없음', no.ok === false, no);
  ck('만든 대화방의 방장을 이어받음', (await count("SELECT COUNT(*) FROM TB_CHAT_ROOM_MBR WHERE ROOM_ID=? AND USER_ID=? AND ROOM_ROLE_CD='OWNER'", [own.data.roomId, ids[0]])) === 1);
  const detail = await call('GET', `${U}tsk/sts/reg/010200?taskId=${taskId}`, null, tk[2]);
  ck('일정 상세가 열림', detail.code === '0000' && JSON.stringify(detail.data).includes('탈퇴한 회원'), detail);
  const members = await call('GET', `${U}mbr/grp/lst/010000/members?grpId=${grpId}`, null, tk[0]);
  ck('그룹 회원 목록에서 빠짐', members.code === '0000' && !JSON.stringify(members.data).includes(me), members);
  ck('혼자인 그룹은 삭제', (await count("SELECT COUNT(*) FROM TB_MEMBER_GROUP WHERE GRP_ID=? AND DEL_YN='N'", [solo.data.grpId])) === 0);

  // 5. 로그인·다시 가입
  ck('이전 토큰 막힘', (await call('GET', `${U}hom/myp/dsh/020000`, null, tk[1])).code === '4010');
  ck('로그인 막힘', (await login(1)).code === '4010');
  ck('같은 이메일을 다시 쓸 수 있음', (await call('POST', `${U}aut/sgn/reg/010000/check`, { email: 't41@example.test' })).data.availableYn === 'Y');
  ck('친구 찾기에 나오지 않음', (await call('POST', `${U}mbr/frd/reg/030100/search`, { searchTypeCd: 'CODE', searchValue: 'TST40001' }, tk[0])).code !== '0000');

  // 6. 관리자 대신 처리 — 회원 0 은 탈퇴모임의 그룹장(회원 2 를 넣어 둠)
  await query("INSERT INTO TB_MEMBER_GROUP (GRP_ID,USER_ID,GRP_NM,GRP_TYPE_CD,GRP_ROLE_CD,JOIN_STS_CD,ACCEPT_DT,REG_USER_ID,MOD_USER_ID) VALUES (?,?,'탈퇴모임','CLUB','MEMBER','ACCEPTED',NOW(),'SYSTEM','SYSTEM')", [grpId, ids[2]]);
  const found = (await call('POST', `${A}/users/search`, { email: 't40@example.test' }, tk[4])).data;
  ck('회원 찾기', found.totalCnt === 1 && found.list[0].userId === ids[0] && found.list[0].emailMasked.includes('***') && found.list[0].mobileMasked.includes('****') && !JSON.stringify(found).includes('Enc'), found);
  ck('탈퇴한 회원은 찾지 않음', !(await call('POST', `${A}/users/search`, {}, tk[4])).data.list.some((x) => x.userId === me));
  ck('확인', (await call('GET', `${A}/check?userId=${ids[0]}`, null, tk[4])).data.groups[0].grpNm === '탈퇴모임');
  const body = { userId: ids[0], password: PW, confirmYn: 'Y', reasonCn: RE };
  ck('사유·확인·비밀번호 필수', cd(await call('PUT', A, { ...body, reasonCn: '짧음' }, tk[4])) === 'COM_E_0004' && cd(await call('PUT', A, { ...body, confirmYn: 'N' }, tk[4])) === 'MBR_E_0033' && cd(await call('PUT', A, { ...body, password: '' }, tk[4])) === 'COM_E_0001');
  ck('관리자 비밀번호가 틀림', cd(await call('PUT', A, { ...body, password: 'Wrong1234' }, tk[4])) === 'AUT_E_0021');
  ck('직원·본인은 처리 불가', cd(await call('PUT', A, { ...body, userId: ids[3] }, tk[4])) === 'MBR_E_0031' && cd(await call('PUT', A, { ...body, userId: ids[4] }, tk[4])) === 'MBR_E_0031');
  ck('이미 탈퇴한 회원', (await call('PUT', A, { ...body, userId: me }, tk[4])).code === '4040' && (await call('GET', `${A}/check?userId=${me}`, null, tk[4])).code === '4040');
  socks[2].ev.length = 0;
  ck('대신 처리', (await call('PUT', A, body, tk[4])).code === '0000');
  await wait(200);
  ck('그룹을 넘기고 새 그룹장에게 알림', (await count("SELECT COUNT(*) FROM TB_MEMBER_GROUP WHERE GRP_ID=? AND USER_ID=? AND GRP_ROLE_CD='OWNER'", [grpId, ids[2]])) === 1 && socks[2].ev.some((e) => e[0] === 'notice:new' && e[1].noticeTitle.includes('그룹장')), socks[2].ev);
  ck('사유와 처리자 기록', (await count('SELECT COUNT(*) FROM TB_USER WHERE USER_ID=? AND WITHDRAW_PROC_CN=? AND MOD_USER_ID=?', [ids[0], RE, ids[4]])) === 1);
  const left = await findEverywhere(['가방장']);
  ck('대신 처리도 이름이 남지 않음', left.length === 0, left);

  // 7. 현황
  const st = (await call('GET', `${A}/stats`, null, tk[4])).data;
  ck('통계', st.kpi.selfCnt === 1 && st.kpi.adminCnt === 1 && st.days.length === 30 && st.reasons.find((x) => x.reasonNm.includes('개인정보')).cnt === 1, st.kpi);
  const log = (await call('GET', A, null, tk[4])).data;
  ck('탈퇴 기록', log.totalCnt === 2 && log.list[0].procCn === RE && log.list[0].procUserNm === '마추가' && log.list[1].adminYn === 'N' && !JSON.stringify(log).includes('90000000000000'), log);
  for (const p of ['cht/rom/lst/510000', `cht/rom/dtl/520000?roomId=${R}`, 'tsk/sts/reg/510200', 'tsk/sts/dsh/520000', 'mbr/grp/lst/510000', 'mbr/grp/lst/510000/users', 'mbr/inv/reg/520000', 'mbr/frd/lst/530000/reports', 'mbr/ntc/lst/550000']) {
    const r = await call('GET', `/api/web/admin/dawon/${p}`, null, tk[4]);
    ck(`관리자 화면 정상 ${p}`, r.code === '0000', r);
  }

  // 8. 동시에 두 번 눌러도 한 번만
  const two = await Promise.all([1, 2].map(() => call('POST', W, { password: PW, confirmYn: 'Y' }, tk[2])));
  ck('두 번 눌러도 오류 없이 한 번만', two.filter((r) => r.code === '0000').length === 1 && !two.some((r) => r.code === '5000'), two);
  ck('마지막 회원이 나가면 대화방 종료', (await count("SELECT COUNT(*) FROM TB_CHAT_ROOM WHERE ROOM_ID=? AND DEL_YN='Y'", [R])) === 1);
} catch (e) { error = e; } finally { socks.forEach((s) => s.close()); }
await finish(error);
