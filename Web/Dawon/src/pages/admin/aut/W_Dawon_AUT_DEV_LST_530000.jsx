// W_Dawon_AUT_DEV_LST_530000 — 회원 기기 조회·강제 로그아웃 (WEB 관리자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_AUT_DEV_LST_530000 (회원 기기 조회·강제 로그아웃).md · 2027-01-01 작성 (D-66)
import { useCallback, useEffect, useState } from 'react';
import Button from '../../../components/common/Button.jsx';
import Card from '../../../components/common/Card.jsx';
import ReasonModal from '../../../components/common/ReasonModal.jsx';
import UserFinder from '../../../components/common/UserFinder.jsx';
import ui from '../../../components/common/AdminPage.module.css';
import { getSessions, logoutDevices, searchUsers } from '../../../api/W_Dawon_AUT_DEV_LST_530000.api.js';

const dt = (v) => (v ? v.slice(0, 16) : '-');
const COLUMNS = [
  { head: '이메일', cell: (u) => u.emailMasked || '-' },
  { head: '상태', cell: (u) => u.userStsNm },
  { head: '로그인 중인 기기', num: true, cell: (u) => u.activeSessionCnt },
  { head: '마지막 로그인', cell: (u) => dt(u.lastLoginDt) },
];

export default function W_Dawon_AUT_DEV_LST_530000() {
  const [user, setUser] = useState(null);
  const [sessions, setSessions] = useState(null);
  const [checked, setChecked] = useState([]);
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [modalError, setModalError] = useState('');

  const userId = user?.userId;
  const load = useCallback(async (signal) => {
    try {
      setSessions((await getSessions(userId, { signal })).list);
      setChecked([]);
      setError('');
    } catch (e) {
      if (e.name !== 'AbortError') setError(e.message || '기기를 불러오지 못했습니다.');
    }
  }, [userId]);
  useEffect(() => {
    if (!userId) return undefined;
    const ac = new AbortController();
    setSessions(null);
    load(ac.signal);
    return () => ac.abort();
  }, [userId, load]);

  const able = (sessions ?? []).filter((s) => s.sessionStsCd === 'ACTIVE' && s.currentYn === 'N').map((s) => s.sessionId);
  async function logout(reasonCn) {
    setBusy(true);
    setModalError('');
    try {
      const d = await logoutDevices({ userId, sessionIds: checked, reasonCn });
      setAsking(false);
      setNotice(`${user.userNm}님의 기기 ${d.revokedCnt}대를 로그아웃하고 알림을 보냈습니다.`);
      setRefreshKey((n) => n + 1);
      await load();
    } catch (e) {
      setModalError(e.message || '로그아웃하지 못했습니다.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={ui.page}>
      <UserFinder search={searchUsers} columns={COLUMNS} selectedId={userId} refreshKey={refreshKey} onSelect={(u) => { setUser(u); setNotice(''); }}>
      {notice && <p className={ui.success} role="status">{notice}</p>}
      {!user && <p className={ui.info}>회원 이름을 누르면 로그인한 기기가 보입니다. 기기를 잃어버렸거나 다른 사람이 쓰는 것 같다는 요청을 받았을 때 로그아웃합니다.</p>}
      {user && (
        <Card>
          <div className={ui.bar}>
            <h2 className={`${ui.h2} ${ui.barText}`}>{user.userNm}님의 기기</h2>
            <Button size="sm" variant="danger" disabled={!checked.length} onClick={() => { setModalError(''); setAsking(true); }}>고른 기기 로그아웃{checked.length ? ` (${checked.length})` : ''}</Button>
          </div>
          {error && <p className={ui.error} role="alert">{error}</p>}
          <div className={ui.tableWrap}>
            <table className={ui.table}>
              <thead><tr><th><input type="checkbox" aria-label="로그인 중인 기기 모두 고르기" disabled={!able.length} checked={able.length > 0 && checked.length === able.length} onChange={(e) => setChecked(e.target.checked ? able : [])} /></th><th>기기</th><th>운영체제·브라우저</th><th>로그인</th><th>최근 사용</th><th>접속 주소</th><th>상태</th></tr></thead>
              <tbody>
                {(sessions ?? []).map((s) => (
                  <tr key={s.sessionId}>
                    <td>{able.includes(s.sessionId) && <input type="checkbox" aria-label={`${s.deviceNm || s.deviceTypeNm} 고르기`} checked={checked.includes(s.sessionId)} onChange={(e) => setChecked(e.target.checked ? [...checked, s.sessionId] : checked.filter((x) => x !== s.sessionId))} />}</td>
                    <td>{s.deviceNm || s.deviceTypeNm} <span className={ui.muted}>({s.deviceTypeNm})</span></td><td>{s.osNm || '-'}</td><td className={ui.nowrap}>{dt(s.loginDt)}</td><td className={ui.nowrap}>{dt(s.lastUseDt)}</td><td className={ui.mono}>{s.ipMasked || '-'}</td>
                    <td>{s.currentYn === 'Y' ? '지금 쓰는 기기' : s.sessionStsCd === 'ACTIVE' ? '로그인 중' : `${s.sessionStsNm} ${dt(s.endDt)}`}</td>
                  </tr>
                ))}
                {sessions && !sessions.length && <tr><td colSpan={7} className={ui.empty}>로그인 중이거나 최근 30일 안에 쓴 기기가 없습니다</td></tr>}
              </tbody>
            </table>
          </div>
        </Card>
      )}
      </UserFinder>
      <ReasonModal open={asking} title="기기 로그아웃" danger confirmLabel="로그아웃" loading={busy} error={modalError} onConfirm={logout} onClose={() => setAsking(false)}
        description={<p>{user?.userNm}님의 기기 {checked.length}대를 바로 로그아웃합니다. 그 기기에서 쓰던 화면은 로그인 전 상태로 바뀌고, 저장하지 않은 내용은 사라질 수 있습니다.</p>} />
    </div>
  );
}
