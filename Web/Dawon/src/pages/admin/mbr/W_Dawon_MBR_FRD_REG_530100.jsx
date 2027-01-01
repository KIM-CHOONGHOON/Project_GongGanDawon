// W_Dawon_MBR_FRD_REG_530100 — 친구 요청 제한 관리 (WEB 관리자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_MBR_FRD_REG_530100 (친구 요청 제한 관리).md · 2027-01-01 작성 (D-68)
import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import Button from '../../../components/common/Button.jsx';
import Card from '../../../components/common/Card.jsx';
import ReasonModal from '../../../components/common/ReasonModal.jsx';
import UserFinder from '../../../components/common/UserFinder.jsx';
import ui from '../../../components/common/AdminPage.module.css';
import { searchUsers, setLimit } from '../../../api/W_Dawon_MBR_FRD_REG_530100.api.js';

const DAYS = [1, 7, 30, 90];
const COLUMNS = [
  { head: '이메일', cell: (u) => u.emailMasked || '-' },
  { head: '보낸 요청 (7일)', num: true, cell: (u) => u.reqCnt7d },
  { head: '받은 신고', num: true, cell: (u) => u.reportCnt },
  { head: '제한', cell: (u) => (u.friendReqLimitDt ? <span className={`${ui.badge} ${ui.badgeAlert}`}>{u.friendReqLimitDt.slice(0, 16)}까지</span> : '-') },
];
const EXTRA = { key: 'limitYn', label: '제한 중인 회원만' };

export default function W_Dawon_MBR_FRD_REG_530100() {
  const { state } = useLocation(); // 친구·신고 현황에서 고른 회원
  const [user, setUser] = useState(state?.userId ? state : null);
  const [days, setDays] = useState(7);
  const [job, setJob] = useState(''); // limit | release
  const [busy, setBusy] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [notice, setNotice] = useState('');
  const [modalError, setModalError] = useState('');
  const ask = (v) => { setModalError(''); setNotice(''); setJob(v); };

  async function run(reasonCn) {
    setBusy(true);
    setModalError('');
    try {
      const d = await setLimit({ userId: user.userId, limitDays: job === 'limit' ? days : null, reasonCn });
      setUser({ ...user, friendReqLimitDt: d.friendReqLimitDt });
      setNotice(d.friendReqLimitDt ? `${user.userNm}님의 친구 요청을 ${d.friendReqLimitDt.slice(0, 16)}까지 제한하고 알렸습니다.` : `${user.userNm}님의 제한을 풀고 알렸습니다.`);
      setJob('');
      setRefreshKey((n) => n + 1);
    } catch (e) {
      setModalError(e.message || '처리하지 못했습니다.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={ui.page}>
      <UserFinder search={searchUsers} columns={COLUMNS} extra={EXTRA} selectedId={user?.userId} refreshKey={refreshKey} onSelect={(u) => { setUser(u); setNotice(''); }}>
        {notice && <p className={ui.success} role="status">{notice}</p>}
        {!user && <p className={ui.info}>회원 이름을 누르면 친구 요청을 제한하거나 풀 수 있습니다. 제한 중인 회원, 신고를 많이 받은 회원 순서로 보입니다.</p>}
        {user && (
          <Card className={ui.danger}>
            <div className={ui.bar}>
              <div className={ui.barText}>
                <h2 className={ui.h2}>{user.userNm}님의 친구 요청</h2>
                <p className={ui.info}>{user.friendReqLimitDt ? `${user.friendReqLimitDt.slice(0, 16)}까지 제한 중입니다. 다시 제한하면 지금부터 새로 셉니다.` : '제한하면 친구 요청과, 친구가 아닌 회원을 그룹에 초대하는 것만 막힙니다. 기존 친구와 대화는 그대로 쓸 수 있습니다.'}</p>
              </div>
              {user.meYn === 'Y' ? <span className={ui.muted}>본인은 제한할 수 없습니다</span> : (
                <>
                  <select className={ui.select} aria-label="제한 기간" value={days} onChange={(e) => setDays(Number(e.target.value))}>{DAYS.map((d) => <option key={d} value={d}>{d}일</option>)}</select>
                  <Button variant="danger" size="sm" onClick={() => ask('limit')}>요청 제한</Button>
                  <Button variant="secondary" size="sm" disabled={!user.friendReqLimitDt} onClick={() => ask('release')}>제한 해제</Button>
                </>
              )}
            </div>
          </Card>
        )}
      </UserFinder>
      <ReasonModal open={Boolean(job)} danger={job === 'limit'} title={job === 'limit' ? '친구 요청 제한' : '친구 요청 제한 해제'} confirmLabel={job === 'limit' ? '제한' : '해제'} loading={busy} error={modalError} onConfirm={run} onClose={() => setJob('')} placeholder="이 회원에게 그대로 전달됩니다"
        description={job === 'limit'
          ? <p>{user?.userNm}님의 친구 요청을 지금부터 {days}일 동안 막습니다. 사유는 이 회원에게 전달됩니다. <strong>신고한 사람을 짐작할 수 있는 내용은 쓰지 마세요.</strong></p>
          : <p>{user?.userNm}님이 친구 요청을 바로 다시 보낼 수 있게 합니다.</p>} />
    </div>
  );
}
