// 홈페이지와 관리 화면 (D-65) — npm run test:int 로 실행 (2027-01-01, D-69)
import { H, STORAGE, call, cd, ck, finish, query, sharp } from './lib.mjs';
import { R, ids, makeStaff } from './fixtures.mjs';
import fs from 'node:fs';
const A = '/api/web/admin/dawon/hom/',
  PL = A + 'plt/lst/510000',
  VI = A + 'plt/dtl/510100',
  NO = A + 'myp/dsh/520000',
  SM = A + 'stf/dsh/530000',
  HO = '/api/web/dawon/hom/plt/lst/010000',
  DT = '/api/web/dawon/hom/plt/dtl/010100',
  MY = '/api/web/dawon/hom/myp/dsh/020000',
  IM = '/api/common/dawon/platform/';
let error;
await makeStaff();
try {
  const tk = [];
  for (let i = 0; i < 5; i++)
    tk.push(
      (await call('POST', '/api/web/dawon/aut/lgn/dtl/020000', { email: `t4${i}@example.test`, password: 'Test1234a', device: { deviceUuid: 'uuid-t5-000' + i } })).data
        .accessToken,
    );
  const ad = tk[4];
  for (const p of [PL, VI, NO, SM, SM + '/logs'])
    ck(
      '권한 ' + p,
      (await call('GET', p)).code === '4010' &&
        (await call('GET', p, null, tk[0])).code === '4030' &&
        (await call('GET', p, null, tk[3])).code === '4030' &&
        (await call('GET', p, null, ad)).code === '0000',
    );
  // 플랫폼
  const F = {
    platformNm: '시험플랫폼',
    iconNm: 'ti-home',
    summaryCn: '한 줄',
    descCn: '설명\n둘째 줄',
    playStoreUrl: 'https://play.google.com/store/apps/details?id=a.b',
    webUrl: 'https://example.com/',
    dispYn: 'Y',
  };
  for (const [n, x, c] of [
    ['이름 없음', { platformNm: ' ' }, 'COM_E_0001'],
    ['긴 소개', { summaryCn: '가'.repeat(51) }, 'COM_E_0002'],
    ['http', { webUrl: 'http://a.com' }, 'HOM_E_0005'],
    ['js 주소', { webUrl: 'javascript:alert(1)' }, 'HOM_E_0005'],
    ['가짜 play', { playStoreUrl: 'https://play.google.com.evil.com/store/apps/x' }, 'HOM_E_0006'],
    ['아이콘', { iconNm: '<b>' }, 'COM_E_0003'],
  ]) {
    const r = await call('POST', PL, { ...F, ...x }, ad);
    ck(n, cd(r) === c, r);
  }
  let r = await call('POST', PL, F, ad);
  ck('등록', r.data?.restoredYn === 'N' && r.message.includes('5분'), r);
  const id = r.data.platformId;
  let m = r.data.modDt;
  ck('같은 이름', cd(await call('POST', PL, F, ad)) === 'HOM_E_0003');
  r = await call('GET', PL + '?keyword=시험플랫폼', null, ad);
  ck(
    '목록',
    r.data.totalCnt === 1 &&
      r.data.list[0].descCn === '설명\n둘째 줄' &&
      r.data.list[0].modUserNm === '마추가' &&
      !JSON.stringify(r).includes('Storage') &&
      !JSON.stringify(r).includes('SavePath'),
    r,
  );
  const all = (await call('GET', PL + '?size=100', null, ad)).data.list.map((x) => x.platformId);
  ck('맨 뒤에 추가', all.at(-1) === id);
  ck('옛 수정일시', cd(await call('PUT', PL, { ...F, platformId: id, modDt: '2020-01-01 00:00:00' }, ad)) === 'COM_E_0005');
  ck('이름 겹침 수정', cd(await call('PUT', PL, { ...F, platformNm: '공간톡', platformId: id, modDt: m }, ad)) === 'HOM_E_0003');
  r = await call('PUT', PL, { ...F, summaryCn: '고친 소개', playStoreUrl: '', platformId: id, modDt: m }, ad);
  ck('수정', r.code === '0000', r);
  m = r.data.modDt;
  ck('순서 빠짐', cd(await call('PUT', PL + '/sort', { platformIds: all.slice(1) }, ad)) === 'HOM_E_0007');
  ck('순서 중복', cd(await call('PUT', PL + '/sort', { platformIds: [all[0], all[0]] }, ad)) === 'COM_E_0003');
  const re = [id, ...all.slice(0, -1)];
  ck('순서', (await call('PUT', PL + '/sort', { platformIds: re }, ad)).code === '0000');
  ck('공개 홈 순서', (await call('GET', HO)).data.platforms[0].platformId === id);
  await call('PUT', PL + '/sort', { platformIds: all }, ad);
  // 이미지
  const form = (buf, nm, x = {}) => {
    const f = new FormData();
    for (const [k, v] of Object.entries({ platformId: id, modDt: m, kind: 'LOGO', ...x })) f.append(k, v);
    if (buf) f.append('image', new Blob([buf]), nm);
    return f;
  };
  const jpg = await sharp({ create: { width: 800, height: 400, channels: 3, background: '#336699' } })
    .withMetadata({ exif: { IFD0: { Artist: 'secret' } } })
    .jpeg()
    .toBuffer();
  ck('svg 거부', cd(await call('PUT', PL + '/image', form('<svg xmlns="http://www.w3.org/2000/svg" width="99" height="99"/>', 'a.png'), ad)) === 'HOM_E_0008');
  ck('파일 없음', cd(await call('PUT', PL + '/image', form(null), ad)) === 'HOM_E_0008');
  ck('큰 파일', cd(await call('PUT', PL + '/image', form(Buffer.alloc(5 * 1024 * 1024 + 1), 'a.png'), ad)) === 'HOM_E_0008');
  ck('권한 없는 올리기', (await call('PUT', PL + '/image', form(jpg, 'a.jpg'), tk[3])).code === '4030');
  ck('없는 로고', (await fetch(H + IM + id + '/logo')).status === 404);
  r = await call('PUT', PL + '/image', form(jpg, '우리 로고.jpg'), ad);
  ck('로고 올리기', r.code === '0000', r);
  m = r.data.modDt;
  r = await call('PUT', PL + '/image', form(jpg, 'qr.jpg', { kind: 'QR', modDt: m }), ad);
  ck('QR 올리기', r.code === '0000', r);
  m = r.data.modDt;
  const row = (await query('SELECT LOGO_ORG_FILE_NM o,LOGO_FILE_EXT e,LOGO_SAVE_FILE_NM s,QR_SAVE_FILE_NM q FROM TB_HOM_PLATFORM WHERE PLATFORM_ID=?', [id]))[0];
  ck('파일 정보', row.o === '우리 로고' && row.e === 'jpg' && row.s === id + '_LOGO.png' && row.q === id + '_QR.png', row);
  let g = await fetch(H + IM + id + '/logo');
  const b = Buffer.from(await g.arrayBuffer());
  const me = await sharp(b).metadata();
  ck('공개 로고', g.headers.get('content-type') === 'image/png' && g.headers.get('x-content-type-options') === 'nosniff' && me.width === 512 && !me.exif, me);
  ck('QR 공개', (await fetch(H + IM + id + '/qr')).status === 200);
  ck('이상한 종류', (await fetch(H + IM + id + '/x')).status === 404 && (await fetch(H + IM + '..%2F..%2Fa/logo')).status === 404);
  r = (await call('GET', HO)).data.platforms.find((x) => x.platformId === id);
  ck('홈 logoYn', r.logoYn === 'Y' && r.qrYn === 'Y' && r.imgVer > 0 && !('logoSavePath' in r), r);
  ck(
    '미리보기',
    (await fetch(H + PL + `/image?platformId=${id}&kind=LOGO`, { headers: { Authorization: 'Bearer ' + ad } })).status === 200 &&
      (await fetch(H + PL + `/image?platformId=${id}&kind=LOGO`)).status === 401,
  );
  // 상세
  r = await call('GET', DT + '?platformId=' + id);
  ck('상세 공개', r.data.platform.summaryCn === '고친 소개' && r.data.platform.logoYn === 'Y' && r.data.others.length === all.length - 1 && r.data.smsEnabledYn === 'N', r);
  ck('상세 형식', cd(await call('GET', DT + '?platformId=x')) === 'COM_E_0003');
  ck('상세 배열', cd(await call('GET', DT + '?platformId=a&platformId=b')) === 'COM_E_0003');
  // 영상
  const V = { platformId: id, youtube: 'https://youtu.be/dQw4w9WgXcQ', videoTitle: '첫 영상', durationSec: 75 };
  ck('영상 주소', cd(await call('POST', VI, { ...V, youtube: 'https://evil.com/watch?v=dQw4w9WgXcQ' }, ad)) === 'HOM_E_0010');
  ck('길이', cd(await call('POST', VI, { ...V, durationSec: -1 }, ad)) === 'COM_E_0003');
  r = await call('POST', VI, V, ad);
  ck('영상 등록', r.code === '0000', r);
  const v1 = r.data.videoId;
  ck('영상 겹침', cd(await call('POST', VI, { ...V, youtube: 'dQw4w9WgXcQ' }, ad)) === 'HOM_E_0011');
  const v2 = (await call('POST', VI, { ...V, youtube: 'abcdefghijk', videoTitle: '둘째', dispYn: 'N' }, ad)).data.videoId;
  r = await call('GET', VI + '?platformId=' + id, null, ad);
  ck('영상 목록', r.data.videos.length === 2 && r.data.platforms.find((x) => x.platformId === id).videoCnt === 2, r);
  const vm = r.data.videos[0].modDt;
  ck('공개는 노출만', (await call('GET', DT + '?platformId=' + id)).data.videos.length === 1);
  ck(
    '영상 순서',
    (await call('PUT', VI + '/sort', { platformId: id, videoIds: [v2, v1] }, ad)).code === '0000' &&
      (await call('GET', VI + '?platformId=' + id, null, ad)).data.videos[0].videoId === v2,
  );
  ck('영상 수정', (await call('PUT', VI, { videoId: v1, modDt: vm, videoTitle: '고침', durationSec: '', dispYn: 'Y' }, ad)).code === '0000');
  r = (await call('GET', VI + '?platformId=' + id, null, ad)).data.videos.find((x) => x.videoId === v1);
  ck('길이 비움', r.durationSec === null && r.videoTitle === '고침', r);
  ck('영상 삭제', (await call('PUT', VI + '/delete', { videoId: v1, modDt: r.modDt }, ad)).code === '0000');
  r = await call('POST', VI, V, ad);
  ck('영상 복원', r.data.videoId === v1, r);
  ck('없는 영상', cd(await call('PUT', VI + '/delete', { videoId: 'HV9999999999', modDt: 'x' }, ad)) === 'HOM_E_0012');
  // 숨김·삭제
  r = await call('PUT', PL, { ...F, dispYn: 'N', platformId: id, modDt: m }, ad);
  m = r.data.modDt;
  ck('숨기면 상세·이미지 막힘', (await call('GET', DT + '?platformId=' + id)).code === '4040' && (await fetch(H + IM + id + '/logo')).status === 404);
  ck('숨겨도 관리 미리보기', (await fetch(H + PL + `/image?platformId=${id}&kind=QR`, { headers: { Authorization: 'Bearer ' + ad } })).status === 200);
  await query(
    `INSERT INTO TB_PRJ (PRJ_ID,PRJ_CD,PRJ_NM,PRJ_TYPE_CD,PLATFORM_ID,REG_USER_ID,MOD_USER_ID) VALUES ('PJ90000001','test-st6','시험프로젝트','OWN',?,'SYSTEM','SYSTEM')`,
    [id],
  );
  r = await call('PUT', PL + '/delete', { platformId: id, modDt: m }, ad);
  ck('프로젝트 연결 삭제 막힘', cd(r) === 'HOM_E_0004' && r.message.includes('1개'), r);
  await query("DELETE FROM TB_PRJ WHERE PRJ_ID='PJ90000001'");
  r = await call('PUT', PL + '/image/delete', { platformId: id, modDt: m, kind: 'LOGO' }, ad);
  m = r.data.modDt;
  ck('로고 지우기', r.code === '0000' && !fs.existsSync(`${STORAGE}Platform/Logo/${id}/${id}_LOGO.png`) && fs.existsSync(`${STORAGE}Article/QR_Code/${id}_QR.png`), r);
  ck('삭제', (await call('PUT', PL + '/delete', { platformId: id, modDt: m }, ad)).code === '0000');
  ck('다시 삭제', cd(await call('PUT', PL + '/delete', { platformId: id, modDt: m }, ad)) === 'HOM_E_0002');
  r = await call('POST', PL, F, ad);
  ck('복원', r.data.platformId === id && r.data.restoredYn === 'Y' && (await call('GET', DT + '?platformId=' + id)).data.videos.length === 1, r);
  const two = await Promise.all([1, 2].map((n) => call('POST', PL, { ...F, platformNm: '시험플랫폼' + n }, ad)));
  ck('동시 등록', two.every((x) => x.code === '0000') && two[0].data.platformId !== two[1].data.platformId, two);
  // 공지
  const nw = new Date(Date.now() + 9 * 36e5),
    dt = (h) => new Date(nw.getTime() + h * 36e5).toISOString().slice(0, 16);
  const N = { noticeTargetCd: 'ALL', noticeTitle: '[시험] 전체', noticeCn: '<b>내용</b>\n둘째 줄', postStartDt: dt(-1), pinYn: 'N' };
  ck('종료가 앞', cd(await call('POST', NO, { ...N, postEndDt: dt(-2) }, ad)) === 'HOM_E_0014');
  ck('없는 날짜', cd(await call('POST', NO, { ...N, postStartDt: '2027-02-30T10:00' }, ad)) === 'COM_E_0003');
  const n1 = (await call('POST', NO, N, ad)).data.homNoticeId;
  for (const x of [
    { noticeTargetCd: 'MEMBER', noticeTitle: '[시험] 회원', pinYn: 'Y' },
    { noticeTargetCd: 'STAFF', noticeTitle: '[시험] 직원' },
    { noticeTitle: '[시험] 예정', postStartDt: dt(5) },
    { noticeTitle: '[시험] 종료', postStartDt: dt(-5), postEndDt: dt(-2) },
  ])
    await call('POST', NO, { ...N, ...x }, ad);
  r = await call('GET', NO + '?keyword=[시험]', null, ad);
  ck(
    '공지 목록',
    r.data.totalCnt === 5 &&
      r.data.list[0].noticeTitle === '[시험] 회원' &&
      r.data.list.find((x) => x.noticeTitle === '[시험] 예정').postStsNm === '예정' &&
      r.data.targets.length === 3,
    r,
  );
  ck('게시 상태 검색', (await call('GET', NO + '?keyword=[시험]&postStsCd=ENDED', null, ad)).data.totalCnt === 1);
  const titles = async (p, t) =>
    (await call('GET', p, null, t)).data.notices
      .map((x) => x.noticeTitle)
      .filter((x) => x.startsWith('[시험]'))
      .sort()
      .join();
  ck('공개 홈', (await titles(HO)) === '[시험] 전체');
  ck('회원 홈', (await titles(MY, tk[0])) === '[시험] 전체,[시험] 회원');
  ck('직원', (await titles(MY, tk[3])) === '[시험] 전체,[시험] 직원,[시험] 회원');
  ck('홈 내용', (await call('GET', HO)).data.notices.find((x) => x.noticeTitle === '[시험] 전체').noticeCn.includes('둘째'));
  r = (await call('GET', '/api/web/dawon/hom/stf/dsh/030000', null, tk[3])).data.notices;
  ck(
    '직원 홈 내용',
    r.some((x) => x.noticeCn?.includes('내용')),
    r,
  );
  r = (await call('GET', NO + '?keyword=전체', null, ad)).data.list.find((x) => x.homNoticeId === n1);
  ck('공지 수정', (await call('PUT', NO, { ...N, homNoticeId: n1, modDt: r.modDt, noticeTitle: '[시험] 전체2' }, ad)).code === '0000');
  ck('공지 충돌', cd(await call('PUT', NO + '/delete', { homNoticeId: n1, modDt: 'x' }, ad)) === 'COM_E_0005');
  r = (await call('GET', NO + '?keyword=전체2', null, ad)).data.list[0];
  ck('공지 삭제', (await call('PUT', NO + '/delete', { homNoticeId: n1, modDt: r.modDt }, ad)).code === '0000' && (await titles(HO)) === '');
  // 회원 홈 요약
  ck('로그인 필요', (await call('GET', MY)).code === '4010');
  await query(
    `INSERT INTO TB_TASK_ITEM (TASK_ID,ROOM_ID,TASK_TYPE_CD,TASK_TITLE,DUE_DT,ASSIGNEE_USER_ID,REG_USER_ID,MOD_USER_ID) VALUES ('T900000001',?,'WORK','시험',CURDATE()+INTERVAL 10 HOUR,?,?,?)`,
    [R, ids[0], ids[0], ids[0]],
  );
  await query(`INSERT INTO TB_TASK_MBR (TASK_ID,USER_ID,TASK_MBR_ROLE_CD,TASK_STS_CD,REG_USER_ID,MOD_USER_ID) VALUES ('T900000001',?,'ASSIGNEE','DONE','SYSTEM','SYSTEM')`, [
    ids[0],
  ]);
  await query(`INSERT INTO TB_CHAT_MSG (MSG_ID,ROOM_ID,SEND_USER_ID,MSG_TYPE_CD,MSG_CN,REG_USER_ID,MOD_USER_ID) VALUES ('M900000000001',?,?,'TEXT','x','SYSTEM','SYSTEM')`, [
    R,
    ids[1],
  ]);
  await call('POST', '/api/web/dawon/mbr/frd/reg/030100', { roomId: R, targetUserId: ids[0] }, tk[1]);
  r = (await call('GET', MY, null, tk[0])).data;
  ck(
    '요약',
    r.summary.todayTaskCnt === 1 &&
      r.summary.todayDoneCnt === 1 &&
      r.summary.unreadRoomCnt === 1 &&
      r.summary.friendReqCnt === 1 &&
      r.summary.joinReqCnt === 0 &&
      r.user.userNm === '가방장' &&
      r.user.userTypeNm === '일반 회원',
    r.summary,
  );
  ck('보낸 사람은 안 읽음 0', (await call('GET', MY, null, tk[1])).data.summary.unreadRoomCnt === 0);
  ck('플랫폼', r.platforms.length >= all.length && !('logoSavePath' in r.platforms[0]));
  // 문자 현황
  for (const [i, [s, f, ip]] of [
    ['SENT', null, 'a'],
    ['FAILED', 'PROVIDER', 'a'],
    ['BLOCKED', 'LIMIT_IP', 'a'],
    ['BLOCKED', 'BOT', 'b'],
  ].entries())
    await query(
      `INSERT INTO TB_HOM_SMS_LOG (HOM_SMS_LOG_ID,PLATFORM_ID,CHANNEL_CD,MOBILE_HASH,REQ_IP_HASH,AGREE_YN,SEND_STS_CD,FAIL_CD,REG_USER_ID,MOD_USER_ID) VALUES (?,?,'WEB',?,?,'Y',?,?,'SYSTEM','SYSTEM')`,
      ['HS99999999990' + i, id, 'm'.repeat(64), ip.repeat(64), s, f],
    );
  r = (await call('GET', SM + '?platformId=' + id, null, ad)).data;
  ck(
    '집계',
    r.kpi.sentCnt === 1 &&
      r.kpi.failedCnt === 1 &&
      r.kpi.blockedCnt === 2 &&
      r.days.length === 30 &&
      r.days.at(-1).blockedCnt === 2 &&
      r.sources.length === 1 &&
      r.sources[0].ipHashPrefix === 'aaaaaaaa' &&
      r.reasons.length === 3 &&
      !JSON.stringify(r).includes('a'.repeat(9)) &&
      !JSON.stringify(r).includes('mmmm'),
    r,
  );
  r = (await call('GET', SM + '/logs?platformId=' + id + '&sendStsCd=BLOCKED', null, ad)).data;
  ck('목록', r.totalCnt === 2 && r.list[0].sendStsNm && !JSON.stringify(r).includes('mmmm'), r);
  ck('90일', cd(await call('GET', SM + '?fromDt=2026-01-01&toDt=2026-12-31', null, ad)) === 'HOM_E_0015');
  ck('거꾸로', cd(await call('GET', SM + '?fromDt=2026-12-31&toDt=2026-12-01', null, ad)) === 'COM_E_0003');
  ck('플랫폼 문자 수', (await call('GET', PL + '?keyword=시험플랫폼&size=100', null, ad)).data.list.find((x) => x.platformId === id).smsCnt30d === 1);
} catch (e) {
  error = e;
}
await finish(error);
