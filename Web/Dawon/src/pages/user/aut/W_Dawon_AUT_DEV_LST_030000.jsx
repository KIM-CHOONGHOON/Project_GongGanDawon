// W_Dawon_AUT_DEV_LST_030000 — 로그인 기기 관리 (WEB 일반 사용자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_AUT_DEV_LST_030000 (로그인 기기 관리).md · 2027-01-01 작성 (D-62)
// 로그인 중인 기기와 최근 30일 안에 끝난 기기, 비밀번호 변경 이력을 보고 다른 기기를 로그아웃합니다.
import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../../../components/common/Card.jsx';
import Button from '../../../components/common/Button.jsx';
import EmptyState from '../../../components/common/EmptyState.jsx';
import Modal from '../../../components/common/Modal.jsx';
import { useAuth } from '../../../router/useAuth.js';
import { DEVICE_PATH, FIND_ACCOUNT_PATH, LOGIN_PATH } from '../../../router/paths.js';
import { getDevices, logoutDevices } from '../../../api/W_Dawon_AUT_DEV_LST_030000.api.js';
import styles from './W_Dawon_AUT_DEV_LST_030000.module.css';

const dt = (v) => String(v ?? '').slice(0, 16);

export default function W_Dawon_AUT_DEV_LST_030000() {
  const { ready, isLoggedIn } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [target, setTarget] = useState(null); // 로그아웃할 기기 목록
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState('');

  const load = useCallback(async (signal) => {
    try {
      setData(await getDevices({ signal }));
    } catch (e) {
      if (e.name !== 'AbortError') setError(e.message || '기기 목록을 불러오지 못했습니다.');
    }
  }, []);

  useEffect(() => {
    if (!isLoggedIn) return undefined;
    const ctl = new AbortController();
    load(ctl.signal);
    return () => ctl.abort();
  }, [isLoggedIn, load]);

  const logout = async () => {
    setBusy(true);
    setError('');
    setDone('');
    try {
      const { revokedCnt } = await logoutDevices(target.map((s) => s.sessionId));
      setDone(`기기 ${revokedCnt}대에서 로그아웃했습니다.`);
    } catch (e) {
      setError(e.message || '로그아웃하지 못했습니다.');
    } finally {
      setTarget(null);
      setBusy(false);
      load();
    }
  };

  if (!ready) return null;
  if (!isLoggedIn) {
    return (
      <div className={styles.page}>
        <EmptyState title="로그인이 필요합니다" description="로그인 기기를 보려면 로그인해 주세요."
          action={<Button onClick={() => navigate(LOGIN_PATH, { state: { returnTo: DEVICE_PATH } })}>로그인</Button>} />
      </div>
    );
  }

  const sessions = data?.sessions ?? [];
  const others = sessions.filter((s) => s.sessionStsCd === 'ACTIVE' && s.currentYn === 'N');
  return (
    <div className={styles.page}>
      <h1 className={styles.title}>로그인 기기 관리</h1>
      {error && <p className={styles.error} role="alert">{error}</p>}
      {done && <p className={styles.ok} role="status">{done}</p>}
      {data && (
        <>
          <Card className={styles.section}>
            <div className={styles.head}>
              <h2 className={styles.h2}>로그인 기기</h2>
              <span className={styles.caption}>{data.limits.map((l) => `${l.deviceTypeNm} ${l.useCnt}/${l.limitCnt}대`).join(' · ')}</span>
              {others.length > 0 && <Button size="sm" variant="danger" className={styles.push} onClick={() => setTarget(others)}>다른 기기 모두 로그아웃</Button>}
            </div>
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead><tr><th>기기</th><th>유형</th><th>최근 사용</th><th>접속 IP</th><th>상태</th><th><span className="sr-only">동작</span></th></tr></thead>
                <tbody>
                  {sessions.map((s) => {
                    const active = s.sessionStsCd === 'ACTIVE';
                    return (
                      <tr key={s.sessionId} className={active ? '' : styles.ended}>
                        <td>{s.deviceNm || s.osNm || '-'}</td>
                        <td>{s.deviceTypeNm}</td>
                        <td className={styles.num}>{dt(s.lastUseDt)}</td>
                        <td className={styles.num}>{s.ipMasked || '-'}</td>
                        <td>{s.currentYn === 'Y' ? <span className={styles.now}>지금 기기</span> : active ? '로그인 중' : <span title={s.endReason || undefined}>{s.sessionStsNm} {dt(s.endDt)}</span>}</td>
                        <td className={styles.act}>{active && s.currentYn === 'N' && <Button size="sm" variant="secondary" onClick={() => setTarget([s])}>로그아웃</Button>}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className={styles.caption}>끝난 로그인은 30일 동안 흐리게 보입니다. 모르는 기기가 있으면 로그아웃하고 비밀번호를 바꿔 주세요.</p>
          </Card>

          <Card className={styles.section}>
            <div className={styles.head}>
              <h2 className={styles.h2}>비밀번호 변경 이력</h2>
              <Button size="sm" variant="secondary" className={styles.push} onClick={() => navigate(`${FIND_ACCOUNT_PATH}?tab=change`)}>비밀번호 변경</Button>
            </div>
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead><tr><th>일시</th><th>구분</th><th>기기</th><th>접속 IP</th></tr></thead>
                <tbody>
                  {data.pwdHists.map((h) => (
                    <tr key={`${h.chgDt}${h.pwdChgTypeCd}`}>
                      <td className={styles.num}>{dt(h.chgDt)}</td><td>{h.pwdChgTypeNm}</td><td>{h.deviceNm || h.osNm || '-'}</td><td className={styles.num}>{h.ipMasked || '-'}</td>
                    </tr>
                  ))}
                  {!data.pwdHists.length && <tr><td colSpan={4} className={styles.none}>변경 이력이 없습니다.</td></tr>}
                </tbody>
              </table>
            </div>
          </Card>
        </>
      )}
      {target && (
        <Modal open title="기기 로그아웃" onClose={() => setTarget(null)}
          footer={(
            <>
              <Button variant="secondary" disabled={busy} onClick={() => setTarget(null)}>취소</Button>
              <Button variant="danger" disabled={busy} onClick={logout}>로그아웃</Button>
            </>
          )}>
          <p className={styles.body}>
            {target.length === 1 ? `${target[0].deviceNm || '이 기기'} (최근 사용 ${dt(target[0].lastUseDt)})에서 로그아웃할까요?` : `지금 기기를 뺀 ${target.length}대에서 모두 로그아웃할까요?`}
          </p>
        </Modal>
      )}
    </div>
  );
}
