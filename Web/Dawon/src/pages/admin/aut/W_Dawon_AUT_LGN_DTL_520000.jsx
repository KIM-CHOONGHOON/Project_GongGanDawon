// W_Dawon_AUT_LGN_DTL_520000 — 로그인 이력 조회·잠금 해제 (WEB 관리자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_AUT_LGN_DTL_520000 (로그인 이력 조회·잠금 해제).md · 2027-01-01 작성 (D-66)
// 관리자는 비밀번호를 보거나 정할 수 없고 잠금만 풉니다.
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../../../components/common/Button.jsx';
import Card from '../../../components/common/Card.jsx';
import ReasonModal from '../../../components/common/ReasonModal.jsx';
import UserFinder from '../../../components/common/UserFinder.jsx';
import ui from '../../../components/common/AdminPage.module.css';
import { pgmPath } from '../../../router/paths.js';
import { getSessions, searchUsers, unlockUser } from '../../../api/W_Dawon_AUT_LGN_DTL_520000.api.js';

const dt = (v) => (v ? v.slice(0, 16) : '-');
const COLUMNS = [
  { head: '이메일', cell: (u) => u.emailMasked || '-' },
  { head: '휴대전화', cell: (u) => u.mobileMasked || '-' },
  { head: '상태', cell: (u) => u.userStsNm },
  { head: '틀린 횟수', num: true, cell: (u) => u.loginFailCnt },
  { head: '로그인 잠금', cell: (u) => (u.lockUntilDt ? <span className={`${ui.badge} ${ui.badgeAlert}`}>{u.lockUntilDt.slice(11, 16)}까지 잠김</span> : '-') },
  { head: '마지막 로그인', cell: (u) => dt(u.lastLoginDt) },
];
const EXTRA = { key: 'lockYn', label: '잠긴 회원만' };

export default function W_Dawon_AUT_LGN_DTL_520000() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [sessions, setSessions] = useState(null);
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [modalError, setModalError] = useState('');

  useEffect(() => {
    if (!user) return undefined;
    const ac = new AbortController();
    setSessions(null);
    setError('');
    getSessions(user.userId, { signal: ac.signal }).then((d) => setSessions(d.list)).catch((e) => { if (e.name !== 'AbortError') setError(e.message || '이력을 불러오지 못했습니다.'); });
    return () => ac.abort();
  }, [user]);

  async function unlock(reasonCn) {
    setBusy(true);
    setModalError('');
    try {
      await unlockUser(user.userId, reasonCn);
      setAsking(false);
      setNotice(`${user.userNm}님의 로그인 잠금을 풀고 알림을 보냈습니다.`);
      setUser({ ...user, lockUntilDt: null, loginFailCnt: 0 });
      setRefreshKey((n) => n + 1);
    } catch (e) {
      setModalError(e.message || '잠금을 풀지 못했습니다.');
    } finally {
      setBusy(false);
    }
  }
  const go = (pgmId) => navigate(pgmPath(pgmId), { state: { userId: user.userId, userNm: user.userNm } });

  return (
    <div className={ui.page}>
      <UserFinder search={searchUsers} columns={COLUMNS} extra={EXTRA} selectedId={user?.userId} refreshKey={refreshKey} onSelect={(u) => { setUser(u); setNotice(''); }}>
      {notice && <p className={ui.success} role="status">{notice}</p>}
      {!user && <p className={ui.info}>회원 이름을 누르면 최근 90일의 로그인 이력이 보입니다. 로그인에 실패한 기록은 횟수만 저장합니다.</p>}
      {user && (
        <Card>
          <div className={ui.bar}>
            <h2 className={`${ui.h2} ${ui.barText}`}>{user.userNm}님의 로그인 이력</h2>
            <Button size="sm" variant="secondary" onClick={() => go('W_Dawon_AUT_LGN_UPD_520100')}>비밀번호 변경 이력</Button>
            {user.lockUntilDt && <Button size="sm" variant="danger" onClick={() => { setModalError(''); setAsking(true); }}>잠금 해제</Button>}
          </div>
          {error && <p className={ui.error} role="alert">{error}</p>}
          <div className={ui.tableWrap}>
            <table className={ui.table}><thead><tr><th>기기</th><th>운영체제·브라우저</th><th>로그인</th><th>최근 사용</th><th>상태</th><th>끝난 이유</th><th>접속 주소</th></tr></thead>
              <tbody>
                {(sessions ?? []).map((s) => <tr key={s.sessionId}><td>{s.deviceNm || s.deviceTypeNm} <span className={ui.muted}>({s.deviceTypeNm})</span></td><td>{s.osNm || '-'}</td><td className={ui.nowrap}>{dt(s.loginDt)}</td><td className={ui.nowrap}>{dt(s.lastUseDt)}</td><td className={ui.nowrap}>{s.sessionStsCd === 'ACTIVE' ? '로그인 중' : `${s.sessionStsNm} ${dt(s.endDt)}`}</td><td>{s.endReason || '-'}</td><td className={ui.mono}>{s.ipMasked || '-'}</td></tr>)}
                {sessions && !sessions.length && <tr><td colSpan={7} className={ui.empty}>최근 90일 동안 로그인한 기록이 없습니다</td></tr>}
              </tbody></table>
          </div>
        </Card>
      )}
      </UserFinder>
      <ReasonModal open={asking} title="로그인 잠금 해제" danger confirmLabel="잠금 해제" loading={busy} error={modalError} onConfirm={unlock} onClose={() => setAsking(false)}
        description={<p>{user?.userNm}님은 비밀번호를 여러 번 틀려 {user?.lockUntilDt?.slice(11, 16)}까지 잠겨 있습니다. 본인이 요청했는지 확인한 뒤 풀어 주세요. 비밀번호는 바뀌지 않습니다.</p>} />
    </div>
  );
}
