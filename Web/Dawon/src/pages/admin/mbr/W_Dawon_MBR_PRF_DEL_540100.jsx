// W_Dawon_MBR_PRF_DEL_540100 — 탈퇴 현황·대신 처리 (WEB 관리자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_MBR_PRF_DEL_540100 (탈퇴 현황·대신 처리).md · 2027-01-01 작성 (D-70)
// 대신 처리는 로그인할 수 없는 회원이 전화로 요청했을 때만 씁니다. 사유와 내 비밀번호가 필요하고 되돌릴 수 없습니다.
import { useCallback, useState } from 'react';
import Button from '../../../components/common/Button.jsx';
import Card from '../../../components/common/Card.jsx';
import { DayChart, KpiCards, lastDays, PeriodFields } from '../../../components/common/DayChart.jsx';
import Pagination from '../../../components/common/Pagination.jsx';
import ReasonModal from '../../../components/common/ReasonModal.jsx';
import useFetch from '../../../components/common/useFetch.js';
import UserFinder from '../../../components/common/UserFinder.jsx';
import ui from '../../../components/common/AdminPage.module.css';
import { check, getList, getStats, searchUsers, withdraw } from '../../../api/W_Dawon_MBR_PRF_DEL_540100.api.js';

const SERIES = [['selfCnt', '본인 탈퇴', 'gray'], ['adminCnt', '관리자 처리', 'warn']];
const COLUMNS = [
  { head: '이메일', cell: (u) => u.emailMasked || '-' },
  { head: '휴대전화', cell: (u) => u.mobileMasked || '-' },
  { head: '구분', cell: (u) => u.userTypeNm },
  { head: '가입일', cell: (u) => u.joinDt?.slice(0, 10) },
  { head: '마지막 로그인', cell: (u) => u.lastLoginDt?.slice(0, 16) ?? '-' },
];
const OPT = { failText: '탈퇴 현황을 불러오지 못했습니다.' };

export default function W_Dawon_MBR_PRF_DEL_540100() {
  const [draft, setDraft] = useState(() => lastDays(30));
  const [cond, setCond] = useState(() => ({ ...draft, page: 1, size: 20 }));
  const [user, setUser] = useState(null);
  const [asking, setAsking] = useState(false);
  const [pwd, setPwd] = useState('');
  const [agree, setAgree] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [modalError, setModalError] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);
  const { fromDt, toDt } = cond;
  const { data: stats, error, reload: reloadStats } = useFetch(useCallback((signal) => getStats({ fromDt, toDt }, { signal }), [fromDt, toDt]), OPT);
  const { data: log, error: logError, reload: reloadLog } = useFetch(useCallback((signal) => getList(cond, { signal }), [cond]), OPT);
  const userId = user?.userId;
  const { data: checked, error: checkError } = useFetch(useCallback(async (signal) => (userId ? { ...(await check(userId, { signal })), userId } : null), [userId]), { failText: '회원을 확인하지 못했습니다.' });
  const info = userId && checked?.userId === userId ? checked : null;
  const ask = () => { setModalError(''); setNotice(''); setPwd(''); setAgree(false); setAsking(true); };

  async function run(reasonCn) {
    setBusy(true);
    setModalError('');
    try {
      await withdraw({ userId, password: pwd, confirmYn: 'Y', reasonCn });
      setNotice(`${user.userNm}님의 탈퇴를 처리했습니다. 회원 정보를 모두 지웠습니다.`);
      setAsking(false);
      setUser(null);
      setRefreshKey((n) => n + 1);
      await Promise.all([reloadStats(), reloadLog()]);
    } catch (e) {
      setModalError(e.message || '처리하지 못했습니다.');
    } finally {
      setPwd('');
      setBusy(false);
    }
  }

  const k = stats?.kpi;
  return (
    <div className={ui.page}>
      <Card as="form" className={ui.search} onSubmit={(e) => { e.preventDefault(); setCond((c) => ({ ...c, ...draft, page: 1 })); }}>
        <PeriodFields value={draft} onChange={setDraft} />
        <div className={ui.searchButtons}><Button type="submit" size="sm">조회</Button></div>
      </Card>
      {(error || logError) && <p className={ui.error} role="alert">{error || logError}</p>}
      {stats && (
        <>
          <KpiCards items={[
            { label: '탈퇴', value: k.selfCnt + k.adminCnt, sub: '이 기간 합계', tone: 'text' }, { label: '본인 탈퇴', value: k.selfCnt, tone: 'gray' },
            { label: '관리자 처리', value: k.adminCnt, tone: 'warn' }, { label: '같은 기간 가입', value: k.joinCnt, tone: 'success' },
          ]} />
          <DayChart title="일자별 탈퇴" days={stats.days} series={SERIES} unit="명" />
        </>
      )}
      <Card>
        <h2 className={ui.h2}>탈퇴 기록</h2>
        {stats && <p className={ui.info}>본인이 고른 이유: {stats.reasons.map((r) => `${r.reasonNm} ${r.cnt}`).join(' · ')}</p>}
        <div className={ui.tableWrap}>
          <table className={ui.table}>
            <thead><tr><th>탈퇴 일시</th><th>처리</th><th>가입일</th><th className={ui.num}>이용 기간</th><th>이유·사유</th></tr></thead>
            <tbody>
              {(log?.list ?? []).map((r, n) => (
                <tr key={`${r.withdrawDt}-${n}`}>
                  <td className={ui.nowrap}>{r.withdrawDt.slice(0, 16)}</td>
                  <td className={ui.nowrap}>{r.adminYn === 'Y' ? <span className={`${ui.badge} ${ui.badgeWarn}`}>관리자 {r.procUserNm}</span> : '본인'}</td>
                  <td className={ui.nowrap}>{r.joinDt?.slice(0, 10)}</td><td className={ui.num}>{r.useDays.toLocaleString('ko-KR')}일</td><td>{r.procCn ?? r.reasonNm ?? '고르지 않음'}</td>
                </tr>
              ))}
              {log && !log.list.length && <tr><td colSpan={5} className={ui.empty}>이 기간에 탈퇴한 회원이 없습니다</td></tr>}
            </tbody>
          </table>
        </div>
        <Pagination page={cond.page} size={cond.size} totalCnt={log?.totalCnt ?? 0} onChange={(p) => setCond((c) => ({ ...c, ...p }))} />
        <p className={ui.info}>탈퇴한 회원의 이름과 연락처는 지워져 누구인지 확인할 수 없습니다.</p>
      </Card>

      <h2 className={ui.h2}>탈퇴 대신 처리</h2>
      <p className={ui.info}>로그인할 수 없는 회원이 전화로 탈퇴를 요청했을 때만 씁니다. 로그인할 수 있는 회원은 내 정보에서 직접 탈퇴하도록 안내해 주세요.</p>
      {notice && <p className={ui.success} role="status">{notice}</p>}
      <UserFinder search={searchUsers} columns={COLUMNS} selectedId={userId} refreshKey={refreshKey} onSelect={(u) => { setUser(u); setNotice(''); }}>
        {checkError && <p className={ui.error} role="alert">{checkError}</p>}
        {user && (
          <Card className={ui.danger}>
            <div className={ui.bar}>
              <div className={ui.barText}>
                <h2 className={ui.h2}>{user.userNm}님의 탈퇴</h2>
                {!info && !checkError && <p className={ui.info}>탈퇴할 수 있는지 확인하는 중입니다.</p>}
                {info?.staffYn === 'Y' && <p className={ui.info}>공간다원 직원은 처리할 수 없습니다. 먼저 회원 구분을 일반 회원으로 바꿔 주세요.</p>}
                {info?.staffYn === 'N' && <p className={ui.info}>대화방 {info.roomCnt}개와 모든 그룹에서 나가고 친구 {info.friendCnt}명과의 관계가 끊깁니다.{info.groups.length > 0 && ` 그룹장인 그룹(${info.groups.map((g) => g.grpNm).join(', ')})은 그룹 관리자나 먼저 들어온 회원에게 넘어갑니다.`}</p>}
              </div>
              <Button variant="danger" disabled={info?.staffYn !== 'N'} onClick={ask}>탈퇴 처리</Button>
            </div>
          </Card>
        )}
      </UserFinder>
      <ReasonModal open={asking} danger title="회원 탈퇴 처리" confirmLabel="탈퇴 처리" loading={busy} error={modalError} canConfirm={agree && Boolean(pwd)} onConfirm={run} onClose={() => setAsking(false)} placeholder="본인 확인 방법과 요청 경위 (이름·전화번호는 쓰지 마세요)"
        description={<p>{user?.userNm}님({user?.emailMasked})의 회원 정보를 지금 모두 지웁니다. <strong>되돌릴 수 없습니다.</strong> 사유는 탈퇴 기록에 남고 관리자만 봅니다.</p>}>
        <label className={ui.field}><span className={ui.fieldLabel}>내 로그인 비밀번호 *</span><input className={ui.input} type="password" autoComplete="current-password" maxLength={64} value={pwd} onChange={(e) => setPwd(e.target.value)} /></label>
        <label className={ui.check}><input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />본인이 요청한 것을 확인했습니다</label>
      </ReasonModal>
    </div>
  );
}
