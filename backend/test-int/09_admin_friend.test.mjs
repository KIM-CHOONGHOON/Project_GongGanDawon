// 관리자 초대·친구·신고 (D-68) — npm run test:int 로 실행 (2027-01-01, D-69)
import { H, call, cd, ck, finish, io, query, wait as W } from './lib.mjs';
import { G, G2, G3, ids, makeRelations } from './fixtures.mjs';
const A = '/api/web/admin/dawon/mbr/',
  IR = A + 'inv/reg/520000',
  IL = A + 'inv/lst/520100',
  FL = A + 'frd/lst/530000',
  FR = A + 'frd/reg/530100',
  U = '/api/web/dawon/',
  RE = '시험을 위한 사유입니다 열 글자';
let error;
await makeRelations();
const socks = [];
try {
  const tk = [];
  for (let i = 0; i < 5; i++)
    tk.push((await call('POST', U + 'aut/lgn/dtl/020000', { email: `t4${i}@example.test`, password: 'Test1234a', device: { deviceUuid: 'uuid-t9-000' + i } })).data.accessToken);
  const ad = tk[4];
  const ev = [];
  for (let i = 0; i < 5; i++) {
    ev.push([]);
    const s = io(H, { path: '/api/socket.io', auth: { token: tk[i], channel: 'WEB' }, transports: ['websocket'] });
    s.onAny((e, p) => ev[i].push([e, p]));
    socks.push(s);
    await new Promise((r, j) => {
      s.on('connect', r);
      s.on('connect_error', j);
    });
  }
  const got = (i, e) => ev[i].filter((x) => x[0] === e).map((x) => x[1]),
    reset = () => ev.forEach((x) => (x.length = 0));
  for (const [m, p, b] of [
    ['GET', IR + '/stats'],
    ['GET', IR],
    ['GET', IL + '/stats'],
    ['GET', IL],
    ['GET', FL + '/stats'],
    ['GET', FL + '/reports'],
    ['POST', FR + '/users/search', {}],
    ['PUT', IR + '/cancel', {}],
    ['PUT', IL + '/cancel', {}],
    ['PUT', FL + '/report', {}],
    ['PUT', FR + '/limit', {}],
  ]) {
    const r = await call(m, p, b, ad);
    ck(
      '권한 ' + p,
      (m === 'PUT' ? r.code === '4000' : r.code === '0000') &&
        (await call(m, p, b)).code === '4010' &&
        (await call(m, p, b, tk[0])).code === '4030' &&
        (await call(m, p, b, tk[3])).code === '4030',
      r,
    );
    ck('비밀 ' + p, !/T9T9T9|t4\d@example|_ENC|Hash/i.test(JSON.stringify(r)), r);
  }
  let r = await call('GET', IR + '/stats', null, ad);
  ck(
    '초대 통계',
    r.data.kpi.issueCnt === 5 &&
      r.data.kpi.joinCnt === 1 &&
      r.data.kpi.cancelCnt === 1 &&
      r.data.kpi.expireCnt === 1 &&
      r.data.topInviters[0].validCnt === 2 &&
      r.data.days.at(-1).groupCnt === 1,
    r.data,
  );
  r = await call('GET', IR + '?inviteStsCd=EXPIRED', null, ad);
  ck('만료 계산', r.data.totalCnt === 1 && r.data.list[0].inviteStsNm);
  r = await call('GET', IR + '?inviteTypeCd=GROUP&keyword=' + encodeURIComponent('가방'), null, ad);
  ck('그룹 초대', r.data.totalCnt === 1 && r.data.list[0].grpNm === '시험모임', r);
  reset();
  const two = await Promise.all([1, 2].map(() => call('PUT', IR + '/cancel', { inviterUserId: ids[0], reasonCn: RE }, ad)));
  ck('동시 취소 하나만', two.filter((x) => x.data?.canceledCnt === 2).length === 1 && two.some((x) => cd(x) === 'MBR_E_0025'), two);
  await W(150);
  ck('초대 알림 1', got(0, 'notice:new').length === 1);
  ck('가입·만료 그대로', (await query("SELECT COUNT(*) c FROM TB_USER_INVITE WHERE INVITER_USER_ID=? AND INVITE_STS_CD='CANCELED'", [ids[0]]))[0].c == 2);
  ck('사유 필수', cd(await call('PUT', IR + '/cancel', { inviterUserId: ids[0] }, ad)) === 'COM_E_0004');
  // 소속
  r = await call(
    'GET',
    IL +
      '/stats?' +
      new URLSearchParams({ fromDt: new Date(Date.now() - 60 * 864e5).toISOString().slice(0, 10), toDt: new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10) }),
    null,
    ad,
  );
  ck('소속 통계', r.data.kpi.waitCnt >= 3, r);
  r = await call('GET', IL, null, ad);
  ck('대기 전체', r.data.totalCnt === 4 && r.data.list[0].waitDays === 45 && r.data.list[0].reqUserNm === '가방장', r);
  ck('30일', (await call('GET', IL + '?overDays=30', null, ad)).data.totalCnt === 2);
  ck('7일 취소 거부', (await call('PUT', IL + '/cancel', { overDays: 7, reasonCn: RE }, ad)).code === '4000');
  ck('90일 없음', cd(await call('PUT', IL + '/cancel', { overDays: 90, reasonCn: RE }, ad)) === 'MBR_E_0026');
  reset();
  r = await call('PUT', IL + '/cancel', { overDays: 30, reasonCn: RE }, ad);
  await W(200);
  ck('장기 취소', r.data.canceledCnt === 2 && r.data.moreYn === 'N', r);
  ck('알림 묶음', got(0, 'notice:new').length === 1 && got(1, 'notice:new').length === 1 && got(2, 'notice:new').length === 1 && got(2, 'group:changed').length === 1, ev);
  ck('10일은 남음', (await call('GET', IL, null, ad)).data.totalCnt === 2);
  ck('취소 행', (await query('SELECT JOIN_STS_CD s,DEL_YN d FROM TB_MEMBER_GROUP WHERE GRP_ID=? AND USER_ID=?', [G, ids[2]]))[0].s === 'CANCELED');
  ck('배지 줄어듦', (await call('GET', U + 'mbr/frd/lst/030000/count', null, tk[2])).data.groupCnt === 0);
  // 친구·신고
  r = await call('GET', FL + '/stats', null, ad);
  ck('친구 통계', r.data.kpi.requestCnt === 4 && r.data.kpi.acceptCnt === 2 && r.data.kpi.rejectCnt === 1 && r.data.kpi.blockCnt === 1, r.data.kpi);
  const t0 = r.data.topRequesters[0];
  ck('요청 많은 회원', t0.userId === ids[0] && t0.reqCnt7d === 3 && t0.rejectCnt === 1 && t0.blockCnt === 1, r.data.topRequesters);
  reset();
  ck('신고', (await call('POST', U + 'mbr/frd/lst/030000/report', { friendUserId: ids[1], reportReasonCd: 'SPAM', reportCn: '광고를 계속 보냅니다' }, tk[0])).code === '0000');
  await W(150);
  ck(
    '직원에게 접수 알림',
    got(4, 'notice:new').length === 1 && got(4, 'notice:new')[0].noticeTitle === '새 회원 신고가 들어왔습니다' && !got(1, 'notice:new').length && !got(3, 'notice:new').length,
    ev,
  );
  const nt = (await query("SELECT * FROM TB_NOTICE_MSG WHERE LINK_PGM_ID='W_Dawon_MBR_FRD_LST_530000' AND RCV_USER_ID=?", [ids[4]]))[0];
  ck('이름·내용 없음', nt.NOTICE_CN === null && nt.REG_USER_ID === 'SYSTEM', nt);
  reset();
  ck('직원 대상 신고', (await call('POST', U + 'mbr/frd/lst/030000/report', { friendUserId: ids[4], reportReasonCd: 'ETC' }, tk[2])).code === '0000');
  await W(150);
  ck('당사자 직원에게 안 알림', !got(4, 'notice:new').length);
  r = await call('GET', FL + '/reports?reportStsCd=RECEIVED', null, ad);
  ck('신고 목록', r.data.totalCnt === 2 && r.data.waitCnt === 2, r);
  const a = r.data.list.find((x) => x.targetUserId === ids[1]),
    b = r.data.list.find((x) => x.targetUserId === ids[4]);
  ck('본인 건 처리 불가 표시', a.procAbleYn === 'Y' && b.procAbleYn === 'N' && a.reportCn === '광고를 계속 보냅니다');
  ck('본인 건 거부', cd(await call('PUT', FL + '/report', { reportId: b.reportId, reportStsCd: 'DISMISSED', reasonCn: RE }, ad)) === 'MBR_E_0028');
  reset();
  const p2 = await Promise.all(['REVIEWED', 'DISMISSED'].map((s) => call('PUT', FL + '/report', { reportId: a.reportId, reportStsCd: s, reasonCn: RE }, ad)));
  ck('동시 처리 하나만', p2.filter((x) => x.code === '0000').length === 1 && p2.some((x) => cd(x) === 'MBR_E_0027'), p2);
  await W(150);
  ck('신고자만 알림', got(0, 'notice:new').length === 1 && !got(1, 'notice:new').length);
  const n2 = (await query("SELECT NOTICE_CN c FROM TB_NOTICE_MSG WHERE RCV_USER_ID=? AND NOTICE_TITLE='신고 처리 결과를 알려 드립니다'", [ids[0]]))[0];
  ck('사유는 안 보냄', n2 && !n2.c.includes(RE), n2);
  r = await call('GET', FL + '/reports', null, ad);
  ck('처리 사유 저장', r.data.list.find((x) => x.reportId === a.reportId).procCn === RE && r.data.list.find((x) => x.reportId === a.reportId).procUserNm === '마추가', r);
  // 제한
  const ff = (t, v) => call('POST', U + 'mbr/grp/reg/010100/search', { keyword: v }, t);
  ck('본인 제한 거부', cd(await call('PUT', FR + '/limit', { userId: ids[4], limitDays: 7, reasonCn: RE }, ad)) === 'MBR_E_0029');
  ck('제한 중 아님 해제', cd(await call('PUT', FR + '/limit', { userId: ids[2], reasonCn: RE }, ad)) === 'MBR_E_0030');
  ck('5일 거부', (await call('PUT', FR + '/limit', { userId: ids[2], limitDays: 5, reasonCn: RE }, ad)).code === '4000');
  reset();
  r = await call('PUT', FR + '/limit', { userId: ids[2], limitDays: 7, reasonCn: RE }, ad);
  await W(150);
  ck('제한', /\d{4}-/.test(r.data.friendReqLimitDt) && got(2, 'notice:new').length === 1, r);
  r = await call('POST', FR + '/users/search', { limitYn: 'Y' }, ad);
  ck('제한 중만', r.data.totalCnt === 1 && r.data.list[0].userId === ids[2], r);
  ck('이메일로 찾기', (await call('POST', FR + '/users/search', { email: 't42@example.test' }, ad)).data.totalCnt === 1);
  const s3 = await ff(tk[2], 't43@example.test');
  const tok = s3.data.user.findToken;
  const grp = (m) => call('POST', U + 'mbr/grp/reg/010100', { grpNm: '제한시험', grpTypeCd: 'CLUB', members: m }, tk[2]);
  const gc = async () => (await query("SELECT COUNT(*) c FROM TB_MEMBER_GROUP WHERE GRP_NM='제한시험'"))[0].c;
  r = await grp([{ findToken: tok }]);
  ck('비친구 그룹 초대 막힘', cd(r) === 'MBR_E_0024' && (await gc()) == 0, r);
  r = await grp([{ userId: ids[1] }]);
  ck('친구는 그룹 추가됨', r.data?.addedCnt === 1, r);
  await query("DELETE FROM TB_MEMBER_GROUP WHERE GRP_NM='제한시험'");
  r = await grp([]);
  ck('혼자 그룹 만들기', r.code === '0000', r);
  await query("DELETE FROM TB_MEMBER_GROUP WHERE GRP_NM='제한시험'");
  const f3 = await call('POST', U + 'mbr/frd/reg/030100/search', { searchTypeCd: 'EMAIL', searchValue: 't43@example.test' }, tk[2]);
  r = await call('POST', U + 'mbr/frd/reg/030100', { findToken: f3.data?.user?.findToken }, tk[2]);
  ck('친구 요청 막힘', cd(r) === 'MBR_E_0005', [f3, r]);
  r = await call('PUT', FR + '/limit', { userId: ids[2], limitDays: null, reasonCn: RE }, ad);
  ck('해제', r.code === '0000' && r.data.friendReqLimitDt === null, r);
  r = await grp([{ findToken: tok }]);
  ck('해제 뒤 초대됨', r.data?.addedCnt === 1, r);
  await query("DELETE FROM TB_MEMBER_GROUP WHERE GRP_NM='제한시험'");
} catch (e) {
  error = e;
} finally {
  socks.forEach((s) => s.close());
}
await finish(error);
