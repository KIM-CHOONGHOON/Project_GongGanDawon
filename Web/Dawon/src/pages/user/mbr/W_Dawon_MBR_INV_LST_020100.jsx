// W_Dawon_MBR_INV_LST_020100 — 받은 초대·소속 수락 (WEB 일반 사용자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_MBR_INV_LST_020100 (받은 초대·소속 수락).md
// 그룹 가입·업체 구성원·거래처 직원 요청을 본인이 수락·거절합니다. 헤더·로고·푸터는 WebUserLayout 이 그립니다.
// 소켓(notice:new) 대신 화면이 보일 때 60초마다 목록을 다시 받습니다(소켓 서버 구현 전).
import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { IconCircleCheck } from '@tabler/icons-react';
import Card from '../../../components/common/Card.jsx';
import Button from '../../../components/common/Button.jsx';
import EmptyState from '../../../components/common/EmptyState.jsx';
import { useAuth } from '../../../router/useAuth.js';
import { INVITE_INBOX_PATH, LOGIN_PATH } from '../../../router/paths.js';
import { decideInvite, getInvites, getPendingCount } from '../../../api/W_Dawon_MBR_INV_LST_020100.api.js';
import styles from './W_Dawon_MBR_INV_LST_020100.module.css';

const TYPE_NM = { GROUP: '그룹', COMPANY: '업체', PARTNER: '거래처' };
const ROLE_NM = {
  GROUP: { OWNER: '그룹장', ADMIN: '그룹 관리자', MEMBER: '그룹 회원' },
  COMPANY: { OWNER: '사장', MANAGER: '관리자', DRIVER: '기사' },
  PARTNER: { OWNER: '대표', STAFF: '직원' },
};
const STS_NM = { ACCEPTED: '수락함', REJECTED: '거절함' };
const POLL_MS = 60000;
const dt = (v) => (v ? v.slice(0, 16) : '-');

export default function W_Dawon_MBR_INV_LST_020100() {
  const { ready, isLoggedIn } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState('PENDING');
  const [list, setList] = useState(null);
  const [pendingCnt, setPendingCnt] = useState(0);
  const [error, setError] = useState('');
  const [busyKey, setBusyKey] = useState('');
  const [toast, setToast] = useState(null); // { text, ok }

  const load = useCallback(async (signal) => {
    try {
      const [res, cnt] = await Promise.all([getInvites(tab, { signal }), getPendingCount({ signal })]);
      setList(res.list);
      setPendingCnt(cnt.pendingCnt);
      setError('');
    } catch (e) {
      if (e.name !== 'AbortError') setError(e.message || '받은 초대를 불러오지 못했습니다.');
    }
  }, [tab]);

  useEffect(() => {
    if (!isLoggedIn) return undefined;
    const ctl = new AbortController();
    setList(null);
    load(ctl.signal);
    const timer = setInterval(() => { if (document.visibilityState === 'visible') load(); }, POLL_MS);
    return () => { ctl.abort(); clearInterval(timer); };
  }, [load, isLoggedIn]);

  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(null), 5000);
    return () => clearTimeout(t);
  }, [toast]);

  async function decide(item, actionCd) {
    const key = `${item.refTypeCd}:${item.refId}`;
    setBusyKey(key);
    try {
      const res = await decideInvite({ refTypeCd: item.refTypeCd, refId: item.refId, actionCd });
      const roleNm = ROLE_NM[item.refTypeCd]?.[item.roleCd] ?? item.roleCd;
      if (actionCd === 'ACCEPT') {
        const roomText = res.roomId ? ` ${item.refTypeCd === 'COMPANY' ? '업체 공지방' : '거래처 방'}에 들어갔어요.` : '';
        setToast({ text: `${item.refNm} ${roleNm}(으)로 등록되었어요.${roomText}`, ok: true });
      } else {
        setToast({ text: `${item.refNm} ${roleNm} 요청을 거절했어요.`, ok: false });
      }
      load();
    } catch (e) {
      setToast({ text: e.message || '처리하지 못했습니다.', ok: false });
      load();
    } finally {
      setBusyKey('');
    }
  }

  if (!ready) return null;
  if (!isLoggedIn) {
    return (
      <div className={styles.page}>
        <EmptyState
          title="로그인이 필요합니다"
          description="받은 초대를 보려면 로그인해 주세요."
          action={<Button onClick={() => navigate(LOGIN_PATH, { state: { returnTo: INVITE_INBOX_PATH } })}>로그인</Button>}
        />
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>받은 초대·소속 수락</h1>
      <p className={styles.caption}>그룹·업체·거래처에서 보낸 소속 요청입니다. 수락해야 소속이 되고, 업체·거래처는 업무 대화방에 자동으로 들어갑니다.</p>

      <div className={styles.tabs} role="tablist">
        {[['PENDING', `수락 대기${pendingCnt ? ` ${pendingCnt}` : ''}`], ['DONE', '처리 완료 (최근 30일)']].map(([id, nm]) => (
          <button key={id} type="button" role="tab" aria-selected={tab === id}
            className={[styles.tab, tab === id ? styles.tabOn : ''].join(' ')} onClick={() => setTab(id)}>{nm}</button>
        ))}
      </div>

      {toast && (
        <div className={[styles.toast, toast.ok ? styles.toastOk : ''].join(' ')} role="status">
          {toast.ok
            ? <img src="/brand/gonggantalk-symbol.png" alt="" width={24} height={24} />
            : null}
          {toast.ok && <IconCircleCheck size={18} className={styles.okIcon} aria-hidden="true" />}
          <span>{toast.text}</span>
        </div>
      )}
      {error && <p className={styles.error} role="alert">{error}</p>}

      {list && list.length === 0 && (
        <EmptyState symbol="noTalk" title={tab === 'PENDING' ? '받은 초대가 없어요' : '최근 30일 동안 처리한 초대가 없어요'} />
      )}

      <ul className={styles.list}>
        {(list ?? []).map((item) => {
          const key = `${item.refTypeCd}:${item.refId}`;
          const suspended = item.companyStsCd === 'SUSPENDED';
          return (
            <li key={key}>
              <Card className={styles.card}>
                <div className={styles.head}>
                  <span className={styles.typeBadge}>{TYPE_NM[item.refTypeCd]}</span>
                  <span className={styles.name}>{item.refNm}</span>
                  {item.companyNm && <span className={styles.sub}>· {item.companyNm}</span>}
                </div>
                <p className={styles.meta}>
                  역할 <b>{ROLE_NM[item.refTypeCd]?.[item.roleCd] ?? item.roleCd}</b>
                  {' · '}요청한 사람 {item.reqUserNm ?? '-'}
                  {' · '}{tab === 'PENDING' ? `요청 ${dt(item.reqDt)}` : `${STS_NM[item.joinStsCd] ?? item.joinStsCd} ${dt(item.acceptDt || item.reqDt)}`}
                </p>
                {suspended && tab === 'PENDING' && <p className={styles.error}>정지된 업체라 지금은 수락할 수 없습니다.</p>}
                {tab === 'PENDING' ? (
                  <div className={styles.actions}>
                    <Button variant="secondary" size="sm" disabled={busyKey === key} onClick={() => decide(item, 'REJECT')}>거절</Button>
                    <Button size="sm" disabled={busyKey === key || suspended} onClick={() => decide(item, 'ACCEPT')}>수락</Button>
                  </div>
                ) : (
                  <span className={[styles.result, item.joinStsCd === 'ACCEPTED' ? styles.resultOk : ''].join(' ')}>
                    {STS_NM[item.joinStsCd] ?? item.joinStsCd}
                  </span>
                )}
              </Card>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
