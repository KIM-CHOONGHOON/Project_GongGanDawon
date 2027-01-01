// 관리자 대화방·일정 (D-67) — npm run test:int 로 실행 (2027-01-01, D-69)
import { H, call, cd, ck, day, finish, io, query, sharp, wait as W } from './lib.mjs';
import { G, G2, G3, R, R2, R3, ids, makeRooms } from './fixtures.mjs';
const A = '/api/web/admin/dawon/',
  CL = A + 'cht/rom/lst/510000',
  CR = A + 'cht/rom/reg/510100',
  CD = A + 'cht/rom/dtl/520000',
  SH = A + 'tsk/shr/reg/510000',
  ST = A + 'tsk/sts/reg/510200',
  DS = A + 'tsk/sts/dsh/520000',
  TE = A + 'tsk/tem/reg/530000',
  CA = A + 'tsk/cal/lst/540000',
  U = '/api/web/dawon/',
  RE = '시험을 위한 사유입니다 열 글자';
let error;
await makeRooms();
const socks = [];
try {
  const tk = [];
  for (let i = 0; i < 5; i++)
    tk.push((await call('POST', U + 'aut/lgn/dtl/020000', { email: `t4${i}@example.test`, password: 'Test1234a', device: { deviceUuid: 'uuid-t8-000' + i } })).data.accessToken);
  const ad = tk[4];
  const ev = [[], [], []];
  for (let i = 0; i < 3; i++) {
    const s = io(H, { path: '/api/socket.io', auth: { token: tk[i], channel: 'WEB' }, transports: ['websocket'] });
    s.onAny((e, p) => ev[i].push([e, p]));
    socks.push(s);
    await new Promise((r, j) => {
      s.on('connect', r);
      s.on('connect_error', j);
    });
    await s.emitWithAck('room:join', { roomId: R });
  }
  const got = (i, e) => ev[i].filter((x) => x[0] === e).map((x) => x[1]);
  const reset = () => ev.forEach((x) => (x.length = 0));
  for (const p of [
    CL,
    CL + '/members?roomId=' + R,
    CR + '/groups',
    CD + '?roomId=' + R,
    SH + '/rooms?keyword=' + encodeURIComponent('시험'),
    SH + '/members?roomId=' + R,
    ST,
    DS,
    DS + '/alerts',
    TE,
    CA,
  ]) {
    const r = await call('GET', p, null, ad);
    ck(
      '권한 ' + p,
      r.code === '0000' && (await call('GET', p)).code === '4010' && (await call('GET', p, null, tk[0])).code === '4030' && (await call('GET', p, null, tk[3])).code === '4030',
      r,
    );
    ck('본문 없음 ' + p, !JSON.stringify(r).includes('비밀대화'));
  }
  // 목록
  let r = await call('GET', CL + '?keyword=' + encodeURIComponent('시험'), null, ad);
  ck(
    '방 검색',
    r.data.totalCnt === 2 &&
      r.data.rooms.find((x) => x.roomId === R).mbrCnt === 3 &&
      r.data.rooms.find((x) => x.roomId === R).msgCnt === 1 &&
      r.data.rooms.find((x) => x.roomId === R).dormantYn === 'N',
    r,
  );
  r = await call('GET', CL + '?roomTypeCd=DIRECT&keyword=' + encodeURIComponent('나담당'), null, ad);
  ck('1:1 이름', r.data.rooms[0]?.roomNm === '가방장 ↔ 나담당' && r.data.rooms[0].dormantYn === 'N', r);
  for (const s of ['MSG_CNT', 'REG_DT']) ck('정렬 ' + s, (await call('GET', CL + '?sort=' + s, null, ad)).code === '0000');
  ck(
    '종료 목록',
    (await call('GET', CL + '?roomSts=CLOSED', null, ad)).data.rooms.every((x) => x.delYn === 'Y'),
  );
  // 일괄 개설
  r = await call('GET', CR + '/groups?keyword=' + encodeURIComponent('시험'), null, ad);
  ck('그룹', r.data.totalCnt === 3 && r.data.groups.find((x) => x.grpId === G).mbrCnt === 2 && r.data.groups.find((x) => x.grpId === G3).ownerUserNm === null, r);
  ck('50개 초과', cd(await call('POST', CR, { grpIds: Array.from({ length: 51 }, (_, i) => 'G' + String(i).padStart(9, '0')) }, ad)) === 'CHT_E_0005');
  reset();
  r = await call('POST', CR, { grpIds: [G, G2, G3], firstMsgCn: '공지합니다' }, ad);
  const res = r.data.results,
    rid = res[0].roomId;
  ck('개설 결과', res[0].result === 'CREATED' && res[0].roomNm === '시험모임 공지방' && res[0].mbrCnt === 2 && res[1].result === 'SKIPPED' && res[2].result === 'SKIPPED', res);
  const ms = await query('SELECT USER_ID u,ROOM_ROLE_CD r FROM TB_CHAT_ROOM_MBR WHERE ROOM_ID=? ORDER BY USER_ID', [rid]);
  ck('참여자', ms.length === 2 && ms[0].r === 'OWNER' && ms[0].u === ids[0], ms);
  await W(150);
  ck('room:created', got(0, 'room:created').length === 1 && got(1, 'room:created').length === 1 && !got(2, 'room:created').length);
  ck('회원 입장', (await call('GET', U + 'cht/rom/dtl/020000?roomId=' + rid, null, tk[1])).data.messages[0].msgCn === '공지합니다');
  // 배정
  const due = day(2) + ' 18:00',
    I = { roomId: R, taskTypeCd: 'WORK', taskTitle: '시험 업무', taskCn: '내용', dueDt: due, assigneeUserIds: [ids[0], ids[1]] };
  ck('1:1 배정 거부', cd(await call('POST', SH, { ...I, roomId: R2 }, ad)) === 'TSK_E_0019' && cd(await call('GET', SH + '/members?roomId=' + R2, null, ad)) === 'TSK_E_0019');
  ck('방 밖 사람', cd(await call('POST', SH, { ...I, assigneeUserIds: [ids[0], ids[3]] }, ad)) === 'TSK_E_0007');
  ck('지난 마감', cd(await call('POST', SH, { ...I, dueDt: day(-1) + ' 10:00' }, ad)) === 'TSK_E_0021');
  ck('시작>마감', cd(await call('POST', SH, { ...I, startDt: day(3) + ' 10:00' }, ad)) === 'TSK_E_0005');
  ck('담당자 없음', cd(await call('POST', SH, { ...I, assigneeUserIds: [] }, ad)) === 'TSK_E_0020');
  ck('실패 뒤 0건', (await query('SELECT COUNT(*) c FROM TB_TASK_ITEM WHERE ROOM_ID=?', [R]))[0].c == 0);
  ck('검색 1자', (await call('GET', SH + '/rooms?keyword=x', null, ad)).code === '4000');
  reset();
  r = await call('POST', SH, I, ad);
  const ts = r.data.tasks;
  ck('배정 2건', ts?.length === 2, r);
  await W(200);
  ck(
    '카드 발신',
    got(2, 'message:new').length === 2 &&
      got(2, 'message:new')[0].sendDispNm === '공간다원 관리자' &&
      got(2, 'message:new')[0].adminYn === 'Y' &&
      got(2, 'task:changed').length === 1 &&
      got(2, 'task:changed')[0].summary.pendingCnt === 2,
    ev[2],
  );
  ck('알림 담당자만', got(0, 'notice:new').length === 1 && got(1, 'notice:new').length === 1 && !got(2, 'notice:new').length);
  r = await call('GET', U + 'cht/rom/dtl/020000?roomId=' + R, null, tk[2]);
  const cards = r.data.messages.filter((x) => x.msgTypeCd === 'TASK');
  ck(
    '대화방 관리자 표시',
    cards.length === 2 &&
      cards.every((x) => x.sendDispNm === '공간다원 관리자' && x.adminYn === 'Y') &&
      r.data.messages.find((x) => x.msgTypeCd === 'TEXT').adminYn === 'N' &&
      !JSON.stringify(r).includes('마추가'),
    cards,
  );
  ck('방장이 취소 가능', (await call('GET', U + 'tsk/sts/reg/010200?taskId=' + ts[0].taskId, null, tk[0])).data.canEditYn === 'Y');
  // 팀
  r = await call(
    'POST',
    U + 'tsk/tem/reg/030000',
    {
      roomId: R,
      teamNm: '시험팀',
      members: [
        { userId: ids[1], teamRoleCd: 'LEADER' },
        { userId: ids[2], teamRoleCd: 'MEMBER' },
      ],
    },
    tk[0],
  );
  const team = r.data.teamId;
  ck('팀 만들기', Boolean(team), r);
  r = await call('GET', SH + '/members?roomId=' + R, null, ad);
  ck('팀·후보', r.data.teams[0].teamId === team && r.data.members.length === 3);
  r = await call('POST', SH, { ...I, teamId: team, allDayYn: 'Y', dueDt: day(1), assigneeUserIds: [ids[2]] }, ad);
  const t3 = r.data.tasks[0].taskId;
  ck('종일 팀 배정', (await query('SELECT DUE_DT d,TEAM_ID t FROM TB_TASK_ITEM WHERE TASK_ID=?', [t3]))[0].d.endsWith('23:59:59'));
  // 상태·증빙
  const png = await sharp({ create: { width: 60, height: 40, channels: 3, background: '#336699' } })
    .png()
    .toBuffer();
  const F = new FormData();
  F.append('afterStsCd', 'DONE');
  F.append('files', new Blob([png]), '증빙.png');
  F.append('files', new Blob(['메모']), '메모.txt');
  r = await call('POST', U + 'tsk/sts/reg/010200?taskId=' + ts[0].taskId, F, tk[0]);
  ck('회원 완료', r.code === '0000', r);
  const F2 = new FormData();
  F2.append('afterStsCd', 'INCOMPLETE');
  F2.append('reasonCd', 'ETC');
  F2.append('reasonCn', '못 했습니다');
  r = await call('POST', U + 'tsk/sts/reg/010200?taskId=' + ts[1].taskId, F2, tk[1]);
  ck('회원 미완료', r.code === '0000', r);
  r = await call('GET', ST + `?roomId=${R}`, null, ad);
  ck('업무 목록', r.data.totalCnt === 3 && r.data.tasks.find((x) => x.taskId === ts[0].taskId).fileCnt === 2, r);
  ck('담당자 조건', (await call('GET', ST + `?roomId=${R}&assigneeKeyword=` + encodeURIComponent('나담당'), null, ad)).data.totalCnt === 1);
  r = await call('GET', ST + '/detail?taskId=' + ts[0].taskId, null, ad);
  const fs0 = r.data.logs[0].files;
  ck('상세', fs0.length === 2 && r.data.task.regUserNm === '마추가' && r.data.members[0].taskStsCd === 'DONE' && !JSON.stringify(r).includes('saveKey'), r);
  const g = await fetch(H + ST + '/file?fileId=' + fs0[0].fileId, { headers: { Authorization: 'Bearer ' + ad } });
  ck('파일 열기', g.status === 200 && g.headers.get('content-type') === 'image/jpeg' && (await fetch(H + ST + '/file?fileId=' + fs0[0].fileId)).status === 401);
  ck('다른 업무 파일', cd(await call('PUT', ST + '/file-delete', { taskId: ts[1].taskId, fileIds: [fs0[0].fileId], reasonCn: RE }, ad)) === 'TSK_E_0022');
  reset();
  r = await call('PUT', ST + '/file-delete', { taskId: ts[0].taskId, fileIds: [fs0[0].fileId], reasonCn: RE }, ad);
  ck('파일 삭제', r.data.deletedCnt === 1, r);
  await W(150);
  ck('삭제 발신', got(1, 'task:changed')[0]?.task.taskId === ts[0].taskId && got(0, 'notice:new').length === 1 && got(1, 'message:new')[0].msgCn.includes('증빙 파일 1개'), ev[1]);
  ck(
    '지운 파일 못 엶',
    cd(await call('GET', ST + '/file?fileId=' + fs0[0].fileId, null, ad)) === 'COM_E_0014' &&
      cd(await call('GET', U + 'tsk/sts/reg/010200/file?fileId=' + fs0[0].fileId, null, tk[0])) === 'COM_E_0014',
  );
  ck('두 번 삭제', cd(await call('PUT', ST + '/file-delete', { taskId: ts[0].taskId, fileIds: [fs0[0].fileId], reasonCn: RE }, ad)) === 'TSK_E_0022');
  // 현황
  r = await call('GET', DS + `?fromDt=${day(0)}&toDt=${day(5)}`, null, ad);
  ck(
    '현황',
    r.data.summary.totalCnt >= 3 &&
      r.data.topRooms.some((x) => x.roomId === R && x.incompleteCnt === 1) &&
      r.data.topAssignees.some((x) => x.userId === ids[1]) &&
      r.data.dailyTrend.length === 30 &&
      r.data.dailyTrend.at(-1).doneCnt >= 1 &&
      r.data.reasons.some((x) => x.incompleteCnt >= 1),
    r.data,
  );
  r = await call('GET', DS + `/alerts?fromDt=${day(0)}&toDt=${day(5)}`, null, ad);
  ck(
    '주의 목록',
    r.data.tasks.some((x) => x.taskId === ts[1].taskId && x.reasonCn === '못 했습니다' && x.elapsedDays === 0),
    r,
  );
  ck('1년 초과', cd(await call('GET', DS + `?fromDt=${day(-400)}&toDt=${day(0)}`, null, ad)) === 'COM_E_0016');
  r = await call('GET', CA + '?keyword=' + encodeURIComponent('시험팀'), null, ad);
  ck('팀 일정', r.data.list[0]?.taskCnt === 1 && r.data.list[0].mbrCnt === 1 && r.data.list[0].confirmRate === 0, r);
  ck('팀 일정 상세', (await call('GET', CA + '/tasks?teamId=' + team, null, ad)).data.list[0].taskId === t3);
  ck('31일 초과', cd(await call('GET', CA + `?fromDt=${day(0)}&toDt=${day(40)}`, null, ad)) === 'COM_E_0016');
  // 팀 정리
  r = await call('GET', TE + '?keyword=' + encodeURIComponent('시험팀'), null, ad);
  ck('팀 목록', r.data.list[0].leaderUserNm === '나담당' && r.data.list[0].mbrCnt === 2 && r.data.list[0].taskCnt === 1, r);
  ck('팀원', (await call('GET', TE + '/members?teamId=' + team, null, ad)).data.list.length === 2);
  reset();
  r = await call('PUT', TE + '/delete', { teamId: team, reasonCn: RE }, ad);
  await W(150);
  ck(
    '팀 정리',
    r.code === '0000' &&
      (await query('SELECT TEAM_ID t FROM TB_TASK_ITEM WHERE TASK_ID=?', [t3]))[0].t === null &&
      got(1, 'team:updated').length === 1 &&
      got(0, 'notice:new').length === 1 &&
      !got(1, 'notice:new').length,
    r,
  );
  ck('두 번 정리', cd(await call('PUT', TE + '/delete', { teamId: team, reasonCn: RE }, ad)) === 'TSK_E_0008');
  // 운영
  r = await call('GET', CD + '?roomId=' + R, null, ad);
  ck(
    '운영 정보',
    r.data.members.length === 3 &&
      r.data.dailyMsgCnt.length === 30 &&
      r.data.taskSummary.incompleteCnt === 1 &&
      r.data.room.canKickYn === 'Y' &&
      !JSON.stringify(r).includes('비밀대화'),
    r,
  );
  ck('1:1 퇴장 거부', cd(await call('PUT', CD + '/member-leave', { roomId: R2, userIds: [ids[0]], reasonCn: RE }, ad)) === 'CHT_E_0003');
  ck('없는 사람', cd(await call('PUT', CD + '/member-leave', { roomId: R, userIds: [ids[3]], reasonCn: RE }, ad)) === 'CHT_E_0004');
  ck('사유 필수', cd(await call('PUT', CD + '/member-leave', { roomId: R, userIds: [ids[0]] }, ad)) === 'COM_E_0004');
  reset();
  r = await call('PUT', CD + '/member-leave', { roomId: R, userIds: [ids[0]], reasonCn: RE }, ad);
  ck('방장 퇴장', r.data.leftCnt === 1 && r.data.closedYn === 'N', r);
  await W(200);
  ck(
    '방장 승계',
    (await query("SELECT USER_ID u FROM TB_CHAT_ROOM_MBR WHERE ROOM_ID=? AND ROOM_ROLE_CD='OWNER' AND LEAVE_YN='N'", [R])).map((x) => x.u).join() === ids[2] &&
      got(1, 'room:member-left')[0]?.newOwnerUserId === ids[2],
    ev[1],
  );
  ck('나간 사람 알림', got(0, 'room:member-left').length >= 1 && got(0, 'notice:new').length === 1);
  ck('나간 사람 못 봄', cd(await call('GET', U + 'cht/rom/dtl/020000?roomId=' + R, null, tk[0])) === 'LEFT');
  ck('안내 글', got(1, 'message:new')[0].msgCn.includes('새 방장은 다참석님'), got(1, 'message:new'));
  // 업무 재계산: 둘이 맡은 일정에서 미완료한 사람을 내보냄
  await query(
    "INSERT INTO TB_TASK_ITEM (TASK_ID,ROOM_ID,TASK_TYPE_CD,TASK_TITLE,DUE_DT,ASSIGNEE_USER_ID,TASK_STS_CD,REG_USER_ID,MOD_USER_ID) VALUES ('T900000009',?,'WORK','둘이','2099-01-01',?,'INCOMPLETE',?,?)",
    [R, ids[1], ids[2], ids[2]],
  );
  for (const [u, s] of [
    [1, 'INCOMPLETE'],
    [2, 'DONE'],
  ])
    await query("INSERT INTO TB_TASK_MBR (TASK_ID,USER_ID,TASK_MBR_ROLE_CD,TASK_STS_CD,REG_USER_ID,MOD_USER_ID) VALUES ('T900000009',?,'ASSIGNEE',?,'SYSTEM','SYSTEM')", [
      ids[u],
      s,
    ]);
  reset();
  await call('PUT', CD + '/member-leave', { roomId: R, userIds: [ids[1]], reasonCn: RE, noticeInRoomYn: 'N' }, ad);
  await W(200);
  ck(
    '상태 재계산',
    (await query("SELECT TASK_STS_CD s FROM TB_TASK_ITEM WHERE TASK_ID='T900000009'"))[0].s === 'DONE' && got(2, 'task:changed').length === 1 && !got(2, 'message:new').length,
    ev[2],
  );
  r = await call('PUT', CD + '/member-leave', { roomId: R, userIds: [ids[2]], reasonCn: RE }, ad);
  ck('마지막 사람이면 종료', r.data.closedYn === 'Y' && (await call('GET', CD + '?roomId=' + R, null, ad)).data.room.delYn === 'Y', r);
  ck('종료된 방 퇴장', cd(await call('PUT', CD + '/member-leave', { roomId: R, userIds: [ids[2]], reasonCn: RE }, ad)) === 'CHT_E_0002');
  ck('종료된 방 배정', cd(await call('POST', SH, { ...I }, ad)) === 'CHT_E_0001' || cd(await call('POST', SH, { ...I }, ad)) === 'CHT_E_0002');
  reset();
  const two = await Promise.all([1, 2].map(() => call('PUT', CD + '/close', { roomId: R3, reasonCn: RE }, ad)));
  ck('동시 종료 하나만', two.filter((x) => x.code === '0000').length === 1 && two.some((x) => cd(x) === 'CHT_E_0002'), two);
  await W(200);
  ck('종료 발신', got(2, 'room:closed').length >= 1 && got(2, 'notice:new').length === 1, ev[2]);
  ck(
    '종료 뒤 발신 거부',
    (await call('POST', U + 'tsk/shr/reg/010000', { roomId: R3, taskTypeCd: 'WORK', taskTitle: 'x', dueDt: due, members: [{ userId: ids[2], taskMbrRoleCd: 'ASSIGNEE' }] }, tk[2]))
      .success === false,
  );
} catch (e) {
  error = e;
} finally {
  socks.forEach((s) => s.close());
}
await finish(error);
