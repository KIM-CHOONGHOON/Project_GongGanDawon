// 일정·업무·증빙 (D-63) — npm run test:int 로 실행 (2027-01-01, D-69)
import { C, H, PW, STORAGE as root, call, cd, ck, finish, io, query, sharp, wait } from './lib.mjs';
import { R, R2, ids, makeTaskRooms } from './fixtures.mjs';
import fs from 'node:fs';
import { runFileExpire } from '../src/batch/fileExpireBatch.js';
const S = '/api/web/dawon/tsk/shr/reg/010000',
  T = '/api/web/dawon/tsk/sts/reg/010200',
  E = '/api/web/dawon/tsk/tem/reg/030000',
  K = '/api/web/dawon/tsk/cal/lst/040000',
  D = '/api/web/dawon/tsk/sts/dsh/020000',
  Ch = '/api/web/dawon/cht/rom/dtl/020000';
let error;
await makeTaskRooms();
try {
  const tk = [];
  for (let i = 0; i < 4; i++) {
    const r = await call('POST', '/api/web/dawon/aut/lgn/dtl/020000', { email: `t4${i}@example.test`, password: PW, device: { deviceUuid: 'uuid-t4-000' + i } });
    tk.push(r.data.accessToken);
  }
  const soc = (t) =>
    new Promise((res, rej) => {
      const s = io(H, { path: '/api/socket.io', transports: ['websocket'], auth: { token: t, channel: 'WEB' }, reconnection: false });
      s.ev = [];
      s.onAny((e, p) => s.ev.push([e, p]));
      s.on('connect', () => res(s));
      s.on('connect_error', rej);
    });
  const k = [];
  for (const t of tk) k.push(await soc(t));
  const M = (...a) => a.map(([i, r]) => ({ userId: ids[i], taskMbrRoleCd: r === 'A' ? 'ASSIGNEE' : 'ATTENDEE' }));
  const base = {
    taskTypeCd: 'WORK',
    taskTitle: '재고 확인',
    taskCn: '첫 줄\n둘째 줄',
    dueDt: '2027-01-10 18:00',
    startDt: '2027-01-10 09:00',
    members: M([0, 'A'], [1, 'A'], [2, 'T']),
  };
  // 팀
  let r = await call(
    'POST',
    E,
    {
      roomId: R,
      teamNm: '배치팀',
      members: [
        { userId: ids[1], teamRoleCd: 'LEADER' },
        { userId: ids[2], teamRoleCd: 'MEMBER' },
      ],
    },
    tk[1],
  );
  ck('팀은 방장만', cd(r) === 'TSK_E_0015', r);
  const two = await Promise.all(
    [1, 2].map(() =>
      call(
        'POST',
        E,
        {
          roomId: R,
          teamNm: '배치팀',
          members: [
            { userId: ids[1], teamRoleCd: 'LEADER' },
            { userId: ids[2], teamRoleCd: 'MEMBER' },
          ],
        },
        tk[0],
      ),
    ),
  );
  ck('동시 같은 이름 하나만', two.filter((x) => x.code === '0000').length === 1 && two.some((x) => cd(x) === 'TSK_E_0016'), two);
  const team = two.find((x) => x.code === '0000').data.teamId;
  ck('팀장 없음', cd(await call('POST', E, { roomId: R, teamNm: 'B', members: [{ userId: ids[1], teamRoleCd: 'MEMBER' }] }, tk[0])) === 'TSK_E_0017');
  ck('외부인 팀원', cd(await call('POST', E, { roomId: R, teamNm: 'B', members: [{ userId: ids[3], teamRoleCd: 'LEADER' }] }, tk[0])) === 'TSK_E_0007');
  ck('1:1 방 팀 불가', cd(await call('POST', E, { roomId: R2, teamNm: 'B', members: [{ userId: ids[1], teamRoleCd: 'LEADER' }] }, tk[0])) === 'TSK_E_0018');
  r = await call('GET', E + '?roomId=' + R, null, tk[2]);
  ck('팀 조회', r.data.canEditYn === 'N' && r.data.teams[0].members[0].dispNm === '나담당' && r.data.roomMembers.length === 0, r);
  ck('외부인 팀 조회', (await call('GET', E + '?roomId=' + R, null, tk[3])).code === '4030');
  // 등록
  r = await call('GET', S + '?roomId=' + R, null, tk[0]);
  ck('등록 정보', r.data.members.length === 3 && r.data.teams[0].userIds.length === 2 && r.data.taskTypes.length === 3, r);
  ck('외부인 등록', cd(await call('POST', S, { roomId: R, ...base }, tk[3])) === 'TSK_E_0001');
  ck('담당자 없음', cd(await call('POST', S, { roomId: R, ...base, members: M([0, 'T']) }, tk[0])) === 'TSK_E_0006');
  ck('방 밖 담당자', cd(await call('POST', S, { roomId: R, ...base, members: M([3, 'A']) }, tk[0])) === 'TSK_E_0007');
  ck('마감이 먼저', cd(await call('POST', S, { roomId: R, ...base, startDt: '2027-01-11 09:00' }, tk[0])) === 'TSK_E_0005');
  ck('없는 날짜', cd(await call('POST', S, { roomId: R, ...base, dueDt: '2027-02-30 09:00' }, tk[0])) === 'COM_E_0003');
  ck('제목 없음', cd(await call('POST', S, { roomId: R, ...base, taskTitle: ' ' }, tk[0])) === 'COM_E_0001');
  ck('없는 팀', cd(await call('POST', S, { roomId: R, ...base, teamId: 'TM99999999' }, tk[0])) === 'TSK_E_0008');
  ck('친구 아닌 1:1', cd(await call('POST', S, { roomId: R2, ...base, members: M([0, 'A']) }, tk[0])) === 'TSK_E_0004');
  await k[1].emitWithAck('room:join', { roomId: R });
  k.forEach((s) => (s.ev.length = 0));
  r = await call('POST', S, { roomId: R, ...base, teamId: team }, tk[0]);
  ck('등록', r.data.memberCnt === 3, r);
  const id = r.data.taskId;
  await wait(250);
  ck(
    '실시간 카드·알림',
    k[1].ev.some((e) => e[0] === 'message:new' && e[1].task?.taskTitle === '재고 확인') &&
      k[1].ev.some((e) => e[0] === 'notice:new') &&
      k[2].ev.some((e) => e[0] === 'task:changed' && e[1].action === 'CREATED' && e[1].summary.pendingCnt === 1) &&
      !k[0].ev.some((e) => e[0] === 'notice:new') &&
      !k[3].ev.length,
    k.map((s) => s.ev),
  );
  const nt = await query('SELECT NOTICE_CN c,REF_ID f FROM TB_NOTICE_MSG WHERE RCV_USER_ID=?', [ids[1]]);
  ck('알림 글', nt[0].c === '시험 대화방 · 재고 확인 · 2027-01-10 18:00' && nt[0].f === id, nt);
  r = await call('GET', '/api/web/dawon/mbr/ntc/lst/050000', null, tk[1]);
  ck('알림에서 일정 번호', r.data.list[0].taskId === id && !('refId' in r.data.list[0]), r.data);
  // 상세·확인
  r = await call('GET', T + '?taskId=' + id, null, tk[1]);
  ck(
    '상세',
    r.data.myRow.confirmStsCd === 'WAIT' && r.data.canEditYn === 'N' && r.data.members.length === 3 && r.data.task.teamNm === '배치팀' && !JSON.stringify(r).includes('regUserId'),
    r,
  );
  ck('외부인 상세', cd(await call('GET', T + '?taskId=' + id, null, tk[3])) === 'TSK_E_0001');
  r = await call('PUT', T + '/confirm', { taskId: id, confirmStsCd: 'DECLINE' }, tk[2]);
  await wait(150);
  ck('불참 알림은 등록자에게', k[0].ev.filter((e) => e[0] === 'notice:new').length === 1, k[0].ev);
  ck('외부인 응답', (await call('PUT', T + '/confirm', { taskId: id, confirmStsCd: 'ACCEPT' }, tk[3])).code === '4030');
  // 상태
  const fd = (o, files = []) => {
    const f = new FormData();
    Object.entries(o).forEach(([a, b]) => f.append(a, b));
    files.forEach(([n, b]) => f.append('files', new Blob([b]), n));
    return f;
  };
  const P = (o, t, files) => call('POST', T + '?taskId=' + id, fd(o, files), tk[t]);
  ck('사유 필요', cd(await P({ afterStsCd: 'DELAYED', changedDueDt: '2027-01-12 18:00' }, 1)) === 'TSK_E_0011');
  ck('미완료 상세', cd(await P({ afterStsCd: 'INCOMPLETE', reasonCd: 'ETC' }, 1)) === 'TSK_E_0012');
  ck('예정일이 이름', cd(await P({ afterStsCd: 'DELAYED', reasonCd: 'ETC', changedDueDt: '2027-01-09 18:00' }, 1)) === 'TSK_E_0013');
  ck('이미 진행', cd(await P({ afterStsCd: 'PENDING' }, 1)) === 'TSK_E_0014');
  const png = await sharp({ create: { width: 2500, height: 900, channels: 3, background: '#10B981' } })
    .png()
    .toBuffer();
  const evDir = root + 'Task/Evidence/' + new Date(Date.now() + 324e5).toISOString().slice(0, 7).replace('-', '');
  const cnt = () => (fs.existsSync(evDir) ? fs.readdirSync(evDir).length : 0);
  const c0 = cnt();
  ck('외부인 업로드', (await P({ afterStsCd: 'DONE' }, 3, [['a.png', png]])).code === '4030' && cnt() === c0);
  ck(
    '나쁜 파일은 모두 거절',
    cd(
      await P({ afterStsCd: 'DONE' }, 1, [
        ['a.png', png],
        ['b.pdf', Buffer.from('MZxxxxxxxxxxxxxxxx')],
      ]),
    ) === 'COM_E_0010' && cnt() === c0,
  );
  ck('11개 거절', cd(await P({ afterStsCd: 'DONE' }, 1, Array(11).fill(['a.txt', Buffer.from('x')]))) === 'COM_E_0009');
  ck('20MB 초과', cd(await P({ afterStsCd: 'DONE' }, 1, [['a.txt', Buffer.alloc(20 * 1024 * 1024 + 1, 65)]])) === 'COM_E_0009');
  ck(
    '되돌리면 파일도 지움',
    cd(await P({ afterStsCd: 'DELAYED', reasonCd: 'ETC', changedDueDt: '2027-01-09 18:00' }, 1, [['a.png', png]])) === 'TSK_E_0013' && cnt() === c0,
    cnt(),
  );
  k.forEach((s) => (s.ev.length = 0));
  // 앱(React Native)은 파일 이름을 퍼센트 글자로 바꿔 보냅니다
  const nm = (n) => (process.env.TEST_APP_OS ? encodeURIComponent(n) : n);
  r = await P({ afterStsCd: 'DELAYED', reasonCd: 'ETC', reasonCn: '자재 늦음', changedDueDt: '2027-01-12 18:00' }, 1, [
    [nm('현장 (1).png'), png],
    [nm('보고서.txt'), Buffer.from('내용')],
  ]);
  ck('지연+증빙', r.data.taskStsCd === 'DELAYED' && cnt() === c0 + 2, r);
  await wait(200);
  ck(
    '실시간 상태',
    k[2].ev.some((e) => e[0] === 'task:changed' && e[1].task.taskStsCd === 'DELAYED' && e[1].summary.delayedCnt === 1) &&
      k[1].ev.some((e) => e[0] === 'message:new' && e[1].msgCn.includes("'재고 확인' 일정을 지연")),
    k[1].ev,
  );
  r = await call('GET', T + '?taskId=' + id, null, tk[2]);
  const fl = r.data.logs[0].files;
  ck(
    '이력',
    r.data.logs[0].reasonCn === '자재 늦음' &&
      fl.length === 2 &&
      fl.some((f) => f.orgFileNm === '보고서.txt') &&
      fl.every((f) => f.leftDays === 15 && f.fileStsCd === 'ACTIVE') &&
      r.data.task.changedDueDt === '2027-01-12 18:00:00',
    r.data.logs,
  );
  const img = fl.find((f) => f.fileTypeCd === 'IMAGE'),
    doc = fl.find((f) => f.fileTypeCd === 'DOC');
  let g = await call('GET', T + '/file?fileId=' + img.fileId, null, tk[2]);
  ck('사진 받기', g.type === 'image/jpeg' && (await sharp(g.buf).metadata()).width === 2048 && decodeURIComponent(g.cd).includes('현장 (1).jpg'), [g.type, g.cd]);
  g = await call('GET', T + '/file?thumbYn=Y&fileId=' + img.fileId, null, tk[2]);
  ck('미리보기', (await sharp(g.buf).metadata()).width === 320);
  g = await call('GET', T + '/file?fileId=' + doc.fileId, null, tk[0]);
  ck('문서 받기', g.buf.toString() === '내용' && g.cd.startsWith('attachment'));
  ck('외부인 파일', cd(await call('GET', T + '/file?fileId=' + img.fileId, null, tk[3])) === 'COM_E_0014');
  r = await P({ afterStsCd: 'DONE' }, 1);
  ck('한 명만 완료면 대기', r.data.taskStsCd === 'PENDING', r);
  ck('지연 예정일 지움', (await query('SELECT CHANGED_DUE_DT c FROM TB_TASK_ITEM WHERE TASK_ID=?', [id]))[0].c === null);
  r = await P({ afterStsCd: 'DONE' }, 0);
  ck('모두 완료', r.data.taskStsCd === 'DONE', r);
  r = await P({ afterStsCd: 'PENDING' }, 0);
  ck('다시 진행', r.data.taskStsCd === 'PENDING', r);
  const both = await Promise.all([P({ afterStsCd: 'DONE' }, 0), P({ afterStsCd: 'INCOMPLETE', reasonCd: 'ETC', reasonCn: '못 함' }, 1)]);
  ck('동시 변경', both.every((x) => x.code === '0000') && (await query('SELECT TASK_STS_CD s FROM TB_TASK_ITEM WHERE TASK_ID=?', [id]))[0].s === 'INCOMPLETE', both);
  // 확인 응답이 상태를 지우지 않음
  await call('PUT', T + '/confirm', { taskId: id, confirmStsCd: 'DECLINE' }, tk[1]);
  ck('응답해도 사유 유지', (await query('SELECT STS_REASON_CN c,TASK_STS_CD s FROM TB_TASK_MBR WHERE TASK_ID=? AND USER_ID=?', [id, ids[1]]))[0].c === '못 함');
  // 달력·현황·할 일
  r = await call('GET', K + '?baseDt=2027-01-15', null, tk[2]);
  ck('내 모든 일정', r.data.tasks.length === 1 && r.data.tasks[0].roomNm === '시험 대화방' && r.data.tasks[0].mbrCnt === 3 && r.data.rooms.length === 1, r.data);
  r = await call('GET', K + '?viewCd=DAY&baseDt=2027-01-11&roomId=' + R, null, tk[2]);
  ck('다른 날엔 없음', r.data.tasks.length === 0, r.data);
  r = await call('GET', K + `?viewCd=WEEK&baseDt=2027-01-11&roomId=${R}&teamId=${team}&taskStsCd=INCOMPLETE,DONE`, null, tk[2]);
  ck('필터', r.data.tasks.length === 1, r.data);
  ck('외부인 달력', (await call('GET', K + '?roomId=' + R, null, tk[3])).code === '4030');
  r = await call('GET', K + '?baseDt=2027-01-15', null, tk[3]);
  ck('외부인 내 일정 0', r.data.tasks.length === 0);
  r = await call('GET', D + '?roomId=' + R, null, tk[2]);
  ck(
    '현황',
    r.data.summary.incompleteCnt === 1 &&
      r.data.byMember.length === 3 &&
      r.data.alertTasks[0].reasonCn === '못 함' &&
      r.data.confirmPending[0].declineCnt === 2 &&
      r.data.roomNm === '시험 대화방',
    r.data,
  );
  ck('외부인 현황', (await call('GET', D + '?roomId=' + R, null, tk[3])).code === '4030');
  r = await call('GET', Ch + '/tasks?roomId=' + R, null, tk[2]);
  ck('할 일 탭', r.data.tasks[0].assigneeNms === '가방장, 나담당' && r.data.tasks[0].teamNm === '배치팀', r);
  r = await call('GET', Ch + '?roomId=' + R, null, tk[2]);
  ck(
    '카드',
    r.data.messages.some((m) => m.task?.taskId === id && m.task.cancelYn === 'N'),
    r.data.messages,
  );
  // 수정
  ck('남은 수정 불가', cd(await call('PUT', S, { taskId: id, ...base }, tk[1])) === 'TSK_E_0009');
  ck('남은 수정 화면 불가', cd(await call('GET', S + '?taskId=' + id, null, tk[1])) === 'TSK_E_0009');
  r = await call('PUT', S, { taskId: id, ...base, taskTitle: '재고 확인 2', allDayYn: 'Y', startDt: '2027-01-20', dueDt: '2027-01-21', members: M([0, 'A'], [2, 'A']) }, tk[0]);
  const row = (await query('SELECT * FROM TB_TASK_ITEM WHERE TASK_ID=?', [id]))[0];
  ck('수정', r.code === '0000' && row.DUE_DT === '2027-01-21 23:59:59' && row.TEAM_ID === null && row.TASK_STS_CD === 'PENDING', row);
  ck(
    '응답 초기화·제외',
    JSON.stringify(await query('SELECT CONFIRM_STS_CD c,DEL_YN d FROM TB_TASK_MBR WHERE TASK_ID=? ORDER BY USER_ID', [id])) ===
      JSON.stringify([
        { c: 'ACCEPT', d: 'N' },
        { c: 'DECLINE', d: 'Y' },
        { c: 'WAIT', d: 'N' },
      ]),
    await query('SELECT USER_ID,CONFIRM_STS_CD c,DEL_YN d FROM TB_TASK_MBR WHERE TASK_ID=? ORDER BY USER_ID', [id]),
  );
  ck('빠진 사람은 상태 못 바꿈', cd(await P({ afterStsCd: 'DONE' }, 1)) === 'TSK_E_0010');
  // 나가기
  await P({ afterStsCd: 'DONE' }, 0);
  ck('아직 대기', (await query('SELECT TASK_STS_CD s FROM TB_TASK_ITEM WHERE TASK_ID=?', [id]))[0].s === 'PENDING');
  k[1].ev.length = 0;
  await call('PUT', Ch + '/leave', { roomId: R }, tk[2]);
  await wait(150);
  ck(
    '나가면 다시 계산',
    (await query('SELECT TASK_STS_CD s FROM TB_TASK_ITEM WHERE TASK_ID=?', [id]))[0].s === 'DONE' && k[1].ev.some((e) => e[0] === 'task:changed' && e[1].summary.doneCnt === 1),
    k[1].ev,
  );
  ck('나간 사람 차단', (await call('GET', T + '?taskId=' + id, null, tk[2])).code === '4030' && (await call('GET', T + '/file?fileId=' + img.fileId, null, tk[2])).code === '4040');
  r = await call('GET', S + '?taskId=' + id, null, tk[0]);
  ck('나간 사람은 수정 화면에서 빠짐', r.data.task.members.length === 1, r);
  // 만료
  await query('UPDATE TB_COMM_FILE SET EXPIRE_DT=DATE_SUB(NOW(),INTERVAL 1 MINUTE) WHERE FILE_ID=?', [img.fileId]);
  ck('만료 즉시 차단', cd(await call('GET', T + '/file?fileId=' + img.fileId, null, tk[0])) === 'COM_E_0013');
  const key = (await query('SELECT SAVE_KEY k FROM TB_COMM_FILE WHERE FILE_ID=?', [img.fileId]))[0].k;
  ck('파일 있음', fs.existsSync(root + key));
  r = await runFileExpire();
  ck('배치 삭제', r.purgedCnt === 1 && !fs.existsSync(root + key) && cnt() === c0 + 1, r);
  ck('다시 실행 0', (await runFileExpire()).purgedCnt === 0);
  r = await call('GET', T + '?taskId=' + id, null, tk[0]);
  ck(
    '이름은 남음',
    r.data.logs.some((l) => l.files.some((f) => f.fileStsCd === 'EXPIRED' && f.orgFileNm === '현장 (1).png')),
    r.data.logs,
  );
  // 팀 삭제·취소
  r = await call('POST', S, { roomId: R, ...base, teamId: team, members: M([1, 'A']) }, tk[1]);
  const id2 = r.data.taskId;
  ck(
    '팀 삭제',
    (await call('PUT', E + '/delete', { roomId: R, teamId: team }, tk[0])).code === '0000' &&
      (await query('SELECT TEAM_ID t FROM TB_TASK_ITEM WHERE TASK_ID=?', [id2]))[0].t === null,
  );
  ck('방장도 남의 일정 취소 불가', cd(await call('PUT', S + '/cancel', { taskId: id2 }, tk[0])) === 'TSK_E_0009');
  ck('취소', (await call('PUT', S + '/cancel', { taskId: id2 }, tk[1])).code === '0000');
  ck('취소 뒤 조회', cd(await call('GET', T + '?taskId=' + id2, null, tk[1])) === 'TSK_E_0002');
  r = await call('GET', Ch + '?roomId=' + R, null, tk[0]);
  ck('취소 카드', r.data.messages.some((m) => m.task?.taskId === id2 && m.task.cancelYn === 'Y') && r.data.summary.pendingCnt === 0, r.data.summary);
  // 친구가 되면 1:1 가능, 종료된 방
  for (const [x, y] of [
    [0, 1],
    [1, 0],
  ])
    await query(
      `INSERT INTO TB_USER_FRIEND (USER_ID,FRIEND_USER_ID,FRIEND_STS_CD,FRIEND_SRC_CD,REQ_DT,REG_USER_ID,MOD_USER_ID) VALUES (?,?,'ACCEPTED','CODE',NOW(),'SYSTEM','SYSTEM')`,
      [ids[x], ids[y]],
    );
  r = await call('POST', S, { roomId: R2, ...base, taskTypeCd: 'APPOINTMENT', placeNm: '시청', members: M([0, 'A'], [1, 'T']) }, tk[0]);
  ck('친구 1:1 등록', r.code === '0000', r);
  const id3 = r.data.taskId;
  ck('친구 1:1 상태', (await call('POST', T + '?taskId=' + id3, fd({ afterStsCd: 'DONE' }), tk[1])).code === '0000');
  ck('1:1 이름', (await call('GET', S + '?roomId=' + R2, null, tk[0])).data.roomNm === '나담당');
  await query("UPDATE TB_CHAT_ROOM SET DEL_YN='Y' WHERE ROOM_ID=?", [R]);
  ck(
    '종료된 방 쓰기 차단',
    cd(await call('POST', S, { roomId: R, ...base, members: M([0, 'A']) }, tk[0])) === 'TSK_E_0003' && cd(await P({ afterStsCd: 'PENDING' }, 0)) === 'TSK_E_0003',
  );
  r = await call('GET', T + '?taskId=' + id, null, tk[0]);
  ck('종료된 방 보기', r.data.myRow === null && r.data.lockText.includes('종료'), r);
  k.forEach((s) => s.close());
} catch (e) {
  error = e;
}
await finish(error);
