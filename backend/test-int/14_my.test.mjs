// 홈·알림함·내 정보 (D-60·D-65·D-34) — npm run test:int 로 실행 (2027-01-02, D-72)
// 웹과 앱이 같은 규칙인지 같은 시험을 두 번 돌립니다(run.mjs APP_TESTS). 앱에서만 다른 것은 APP 으로 나눕니다.
import fs from 'node:fs';
import { STORAGE, call, ck, finish, loginAll, query, sharp, socket, wait } from './lib.mjs';
import { ids, makeRelations } from './fixtures.mjs';

const U = '/api/web/dawon/';
const APP = Boolean(process.env.TEST_APP_OS);
const N = `${U}mbr/ntc/lst/050000`, P = `${U}mbr/prf/upd/040000`, HOME = `${U}hom/plt/lst/010000`, DTL = `${U}hom/plt/dtl/010100`, MY = `${U}hom/myp/dsh/020000`, STF = `${U}hom/stf/dsh/030000`;
const notice = (n, user, type, link, ref, read = 'N', days = 0) =>
  query("INSERT INTO TB_NOTICE_MSG (NOTICE_ID,RCV_USER_ID,NOTICE_TYPE_CD,NOTICE_TITLE,NOTICE_CN,LINK_PGM_ID,REF_ID,READ_YN,REG_USER_ID,MOD_USER_ID,REG_DT) VALUES (?,?,?,?,'시험 내용',?,?,?,'SYSTEM','SYSTEM',DATE_SUB(NOW(),INTERVAL ? DAY))", [`N9000000${String(n).padStart(4, '0')}`, ids[user], type, `시험 알림 ${n}`, link, ref, read, days]);

let error;
let s;
try {
  await makeRelations();
  const tk = await loginAll(5);

  // 1. 공간다원 홈 · 플랫폼 상세 (로그인 없이)
  const [{ id }] = await query("SELECT PLATFORM_ID id FROM TB_HOM_PLATFORM WHERE DISP_YN='Y' AND DEL_YN='N' ORDER BY SORT_ORD LIMIT 1");
  await query("INSERT INTO TB_HOM_VIDEO (VIDEO_ID,PLATFORM_ID,YOUTUBE_VIDEO_ID,VIDEO_TITLE,DURATION_SEC,SORT_ORD,REG_USER_ID,MOD_USER_ID) VALUES ('HV9000000001',?,'abcdefghijk','시험 영상',90,1,'SYSTEM','SYSTEM')", [id]);
  for (const [n, t] of [[1, 'ALL'], [2, 'MEMBER'], [3, 'STAFF']])
    await query("INSERT INTO TB_HOM_NOTICE (HOM_NOTICE_ID,NOTICE_TARGET_CD,NOTICE_TITLE,NOTICE_CN,POST_START_DT,REG_USER_ID,MOD_USER_ID) VALUES (?,?,?,'공지 내용',DATE_SUB(NOW(),INTERVAL 1 HOUR),'SYSTEM','SYSTEM')", [`HN900000000${n}`, t, `공지 ${t}`]);
  let r = await call('GET', HOME);
  ck('홈', r.data.platforms.length >= 4 && r.data.videos.some((v) => v.youtubeVideoId === 'abcdefghijk') && r.data.platforms[0].videoCnt >= 1, [r.data.platforms.length, r.data.videos.length]);
  ck('홈 공지는 전체 대상만', r.data.notices.map((x) => x.noticeTitle).join() === '공지 ALL', r.data.notices);
  ck('저장 위치를 내려 주지 않음', !/SavePath|SaveFileNm|Storage/i.test(JSON.stringify(r)));
  ck('앱은 문자 받기가 없음', APP ? r.data.smsEnabledYn === undefined && (await call('POST', `${HOME}/sms`, { platformId: id, mobile: '01000000000' })).code === '4040' : r.data.smsEnabledYn === 'N', r.data.smsEnabledYn);
  ck('플랫폼ID 확인', (await call('GET', `${HOME}?platformId=x`)).code === '4000' && (await call('GET', DTL)).code === '4000');
  r = await call('GET', `${DTL}?platformId=${id}`);
  ck('플랫폼 상세', r.data.platform.platformId === id && r.data.videos.length >= 1 && r.data.others.length >= 3 && !r.data.others.some((o) => o.platformId === id), r);
  await query("UPDATE TB_HOM_PLATFORM SET DISP_YN='N' WHERE PLATFORM_ID=?", [id]);
  ck('숨긴 플랫폼', (await call('GET', `${DTL}?platformId=${id}`)).code === '4040');

  // 2. 회원 홈 · 직원 전용 홈
  r = await call('GET', MY, null, tk[2]);
  ck('회원 홈', r.data.user.userNm === '다참석' && r.data.summary.unreadRoomCnt === 1 && r.data.summary.joinReqCnt === 1 && r.data.notices.length === 2, r);
  ck('직원은 직원 공지까지', (await call('GET', MY, null, tk[3])).data.notices.length === 3);
  ck('직원 홈은 직원만', (await call('GET', STF, null, tk[0])).code === '4030');
  r = await call('GET', STF, null, tk[3]);
  ck('직원 홈', r.data.sms.days.length === 7 && r.data.members.byType.find((t) => t.userTypeCd === 'STAFF').cnt === 2 && r.data.notices.length === 1, r);
  if (APP) ck('회원 구분 이름', r.data.members.byType.every((t) => t.userTypeNm && t.userTypeNm !== t.userTypeCd), r.data.members);
  ck('기준일 확인', (await call('GET', `${STF}?baseDt=2027-02-30`, null, tk[3])).code === '4000' && (await call('GET', `${STF}?baseDt=2099-01-01`, null, tk[3])).code === '4000');

  // 3. 알림함 — 본인 것만, 최근 90일만
  await query('DELETE FROM TB_NOTICE_MSG');
  for (let i = 1; i <= 23; i += 1) await notice(i, 0, i % 2 ? 'TASK' : 'FRIEND', i % 2 ? 'W_Dawon_TSK_STS_REG_010200' : 'W_Dawon_MBR_FRD_LST_030000', i % 2 ? 'T900000001' : ids[1], i > 20 ? 'N' : 'Y');
  await notice(90, 0, 'TASK', null, null, 'N', 91);
  await notice(91, 1, 'TASK', null, null);
  s = await socket(tk[0]);
  r = await call('GET', N, null, tk[0]);
  ck('알림 첫 쪽', r.data.totalCnt === 23 && r.data.list.length === 20 && r.data.unreadCnt === 3 && r.data.list[0].noticeTitle === '시험 알림 23', r.data);
  ck('일정 번호만 내려 줌', r.data.list[0].taskId === 'T900000001' && r.data.list[1].taskId === null && !JSON.stringify(r).includes(ids[1]) && !JSON.stringify(r).includes('refId'), r.data.list.slice(0, 2));
  ck('둘째 쪽', (await call('GET', `${N}?page=2`, null, tk[0])).data.list.length === 3);
  ck('안 읽음·유형', (await call('GET', `${N}?unreadOnlyYn=Y&noticeTypeCd=TASK`, null, tk[0])).data.totalCnt === 2 && !r.data.types.some((t) => t.dtlCd === 'DLV'));
  ck('남의 알림', (await call('PUT', `${N}/read`, { noticeId: 'N90000000091' }, tk[0])).code === '4040');
  ck('읽음', (await call('PUT', `${N}/read`, { noticeId: 'N90000000023' }, tk[0])).data.unreadCnt === 2 && (await call('PUT', `${N}/read`, { noticeId: 'N90000000023' }, tk[0])).data.unreadCnt === 2);
  await wait(150);
  ck('다른 기기 배지', s.ev.filter((e) => e[0] === 'notice:read').at(-1)?.[1].unreadCnt === 2, s.ev);
  ck('모두 읽음', (await call('PUT', `${N}/read-all`, {}, tk[0])).data.unreadCnt === 0 && (await call('GET', `${N}/count`, null, tk[1])).data.unreadCnt === 1);

  // 4. 내 정보
  const biz = { nickNm: ' 새대화명 ', userBizTypeCd: 'SELLER', bizRegNo: '123-45-67891', ceoNm: '나담당', bizAddr: '서울 시험로 1', bizCondNm: '도매', bizItemNm: '의류' };
  r = await call('GET', P, null, tk[1]);
  ck('이메일·번호는 가려서', r.data.nickNm === '나나' && r.data.emailMasked.includes('*') && !JSON.stringify(r).includes('t41@') && !JSON.stringify(r).includes('01000009101'), r.data);
  if (APP) ck('구분 이름은 공통 코드', r.data.bizTypes.length === 4 && r.data.bizTypes.every((t) => t.dtlNm), r.data.bizTypes);
  r = await call('PUT', P, { ...biz, ceoNm: '', bizItemNm: '' }, tk[1]);
  ck('빠진 칸', r.code === '4000' && /대표자·업종/.test(r.message), r);
  ck('사업자번호 체크 숫자', (await call('PUT', P, { ...biz, bizRegNo: '1234567890' }, tk[1])).code === '4000');
  ck('긴 대화명·제어 문자', (await call('PUT', P, { ...biz, nickNm: '가'.repeat(21) }, tk[1])).code === '4000' && (await call('PUT', P, { ...biz, nickNm: 'a\u202eb' }, tk[1])).code === '4000');
  r = await call('PUT', P, biz, tk[1]);
  ck('저장하면 확인 대기', r.data.waitYn === 'Y' && r.data.bizVerifyStsCd === 'WAIT' && r.data.nickNm === '새대화명' && r.data.bizRegNo === '1234567891', r);
  const sent = await query('SELECT NOTICE_TITLE t, NOTICE_CN c, LINK_PGM_ID l FROM TB_NOTICE_MSG WHERE RCV_USER_ID=?', [ids[4]]);
  ck('직원 관리자에게 알림 (이동 화면은 WEB ID)', sent.length === 1 && sent[0].t === '사업자 정보 확인 요청' && sent[0].c.startsWith('판매점') && sent[0].l === 'W_Dawon_MBR_PRF_UPD_540000', sent);
  await query("UPDATE TB_USER SET BIZ_VERIFY_STS_CD='VERIFIED' WHERE USER_ID=?", [ids[1]]);
  r = await call('PUT', P, { ...biz, nickNm: '나나' }, tk[1]);
  ck('대화명만 바꾸면 확인 상태 유지', r.data.waitYn === 'N' && r.data.bizVerifyStsCd === 'VERIFIED' && r.data.nickNm === '나나', r);

  // 사업자등록증
  const png = await sharp({ create: { width: 30, height: 30, channels: 3, background: '#abc' } }).png().toBuffer();
  const up = (b, name) => { const f = new FormData(); f.append('file', new Blob([b]), APP ? encodeURIComponent(name) : name); return call('POST', `${P}/file`, f, tk[1]); };
  const dir = `${STORAGE}Member/Biz/${ids[1]}`;
  ck('파일이 없을 때', (await call('GET', `${P}/file`, null, tk[1])).code === '4040' && (await call('POST', `${P}/file`, new FormData(), tk[1])).code === '4000');
  ck('사진·PDF 만', (await up(Buffer.from('<svg></svg>'), 'a.png')).code === '4000' && !fs.existsSync(dir));
  ck('10MB 초과', (await up(Buffer.alloc(10 * 1024 * 1024 + 1, 1), 'a.png')).code === '4000');
  r = await up(png, '우리 가게.png');
  ck('올리기', r.data.extract.status === 'SKIPPED' && r.data.bizVerifyStsCd === 'WAIT' && fs.readdirSync(dir).length === 1, r);
  ck('한글 파일 이름', r.data.bizFile.orgNm === '우리 가게', r.data.bizFile);
  r = await call('GET', `${P}/file`, null, tk[1]);
  ck('보기', r.type === 'image/png' && r.buf.equals(png), r.type);
  await up(Buffer.from('%PDF-1.4 시험'), 'b.pdf');
  ck('바꾸면 하나만 남음', fs.readdirSync(dir).join() === `${ids[1]}_BIZ.pdf`, fs.readdirSync(dir));
  r = await call('PUT', P, { nickNm: '', userBizTypeCd: 'NONE', bizRegNo: '1234567891' }, tk[1]);
  ck('없음으로 바꾸면 사업자 정보와 파일을 지움', r.data.nickNm === null && r.data.bizRegNo === null && r.data.bizFile === null && r.data.bizVerifyStsCd === null && fs.readdirSync(dir).length === 0, r);
} catch (e) { error = e; }
s?.close();
await finish(error);
