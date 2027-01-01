// W_Dawon_MBR_NTC_LST_050000 — 알림함 (WEB 일반 사용자, 모든 회원·직원)
// 거래별 MD: docs/Web/Dawon/W_Dawon_MBR_NTC_LST_050000 (알림함).md
// 최근 90일 알림을 보고 읽음으로 표시하거나 관련 화면으로 이동합니다. 새 알림이 오면 목록을 바로 다시 받습니다.
import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../../../components/common/Card.jsx';
import Button from '../../../components/common/Button.jsx';
import EmptyState from '../../../components/common/EmptyState.jsx';
import Pagination from '../../../components/common/Pagination.jsx';
import { setUnreadCount, useUnreadCount } from '../../../components/common/noticeStore.js';
import { useAuth } from '../../../router/useAuth.js';
import { LOGIN_PATH, NOTICE_PATH, pgmPath } from '../../../router/paths.js';
import { getSocket } from '../../../socket/socketClient.js';
import { getNotices, readAllNotices, readNotice } from '../../../api/W_Dawon_MBR_NTC_LST_050000.api.js';
import styles from './W_Dawon_MBR_NTC_LST_050000.module.css';

export default function W_Dawon_MBR_NTC_LST_050000() {
  const { ready, isLoggedIn, user, pgmAuth } = useAuth();
  const navigate = useNavigate();
  const unreadCnt = useUnreadCount();
  const [filter, setFilter] = useState({ unreadOnlyYn: 'N', noticeTypeCd: '', page: 1, size: 20 });
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async (signal) => {
    try {
      const res = await getNotices(filter, { signal });
      // 읽어서 마지막 쪽이 비면 앞쪽으로
      if (!res.list.length && filter.page > 1) { setFilter((f) => ({ ...f, page: Math.max(1, Math.ceil(res.totalCnt / f.size)) })); return; }
      setData(res);
      setUnreadCount(res.unreadCnt);
      setError('');
    } catch (e) {
      if (e.name !== 'AbortError') setError(e.message || '알림을 불러오지 못했습니다.');
    }
  }, [filter]);

  useEffect(() => {
    if (!isLoggedIn) return undefined;
    const ctl = new AbortController();
    load(ctl.signal);
    const s = getSocket();
    const reload = () => load(ctl.signal);
    s.on('notice:new', reload);
    s.on('connect', reload);
    return () => { ctl.abort(); s.off('notice:new', reload); s.off('connect', reload); };
  }, [load, isLoggedIn]);

  async function run(job) {
    setBusy(true);
    try {
      const res = await job();
      setUnreadCount(res.unreadCnt);
      await load();
    } catch (e) {
      setError(e.message || '처리하지 못했습니다.');
    } finally {
      setBusy(false);
    }
  }

  async function open(n, path) {
    // 읽음 표시에 실패해도 이동은 막지 않습니다
    if (n.readYn === 'N') await readNotice(n.noticeId).then((r) => setUnreadCount(r.unreadCnt)).catch(() => {});
    navigate(path);
  }

  if (!ready) return null;
  if (!isLoggedIn) {
    return (
      <div className={styles.page}>
        <EmptyState title="로그인이 필요합니다" description="알림을 보려면 로그인해 주세요."
          action={<Button onClick={() => navigate(LOGIN_PATH, { state: { returnTo: NOTICE_PATH } })}>로그인</Button>} />
      </div>
    );
  }

  const list = data?.list ?? [];
  return (
    <div className={styles.page}>
      {/* 직원 레이아웃은 상단 바가 화면 제목을 보여 줍니다 */}
      {user?.userTypeCd !== 'STAFF' && <h1 className={styles.title}>알림함</h1>}
      <p className={styles.caption}>최근 90일 동안 받은 알림입니다.</p>

      <div className={styles.bar}>
        <div className={styles.tabs} role="tablist" aria-label="읽음 구분">
          {[['N', '전체'], ['Y', `안 읽음${unreadCnt ? ` ${unreadCnt}` : ''}`]].map(([cd, nm]) => (
            <button key={cd} type="button" role="tab" aria-selected={filter.unreadOnlyYn === cd}
              className={[styles.tab, filter.unreadOnlyYn === cd ? styles.tabOn : ''].join(' ')}
              onClick={() => setFilter((f) => ({ ...f, unreadOnlyYn: cd, page: 1 }))}>{nm}</button>
          ))}
        </div>
        <select className={styles.select} aria-label="알림 유형" value={filter.noticeTypeCd}
          onChange={(e) => setFilter((f) => ({ ...f, noticeTypeCd: e.target.value, page: 1 }))}>
          <option value="">모든 유형</option>
          {(data?.types ?? []).map((t) => <option key={t.dtlCd} value={t.dtlCd}>{t.dtlNm}</option>)}
        </select>
        <Button variant="secondary" size="sm" disabled={busy || !unreadCnt} onClick={() => run(readAllNotices)}>모두 읽음</Button>
      </div>
      {error && <p className={styles.error} role="alert">{error}</p>}

      {data && !list.length && (
        <EmptyState symbol="noTalk" title={filter.unreadOnlyYn === 'Y' ? '안 읽은 알림이 없어요' : '받은 알림이 없어요'} />
      )}
      <ul className={styles.list}>
        {list.map((n) => {
          const base = pgmAuth.includes(n.linkPgmId) ? pgmPath(n.linkPgmId) : null; // 볼 수 있는 화면만
          const path = base && n.taskId ? `${base}?taskId=${n.taskId}` : base; // 일정 알림은 그 일정을 바로 (D-63)
          return (
            <li key={n.noticeId}>
              <Card className={[styles.card, n.readYn === 'N' ? styles.unread : ''].join(' ')}>
                <div className={styles.head}>
                  <span className={styles.type}>{n.noticeTypeNm}</span>
                  <span className={styles.name}>{n.noticeTitle}</span>
                  {n.readYn === 'N' && <span className={styles.newMark}>안 읽음</span>}
                </div>
                {n.noticeCn && <p className={styles.cn}>{n.noticeCn}</p>}
                <div className={styles.foot}>
                  <span className={styles.date}>{n.regDt.slice(0, 16)}</span>
                  {n.readYn === 'N' && <Button variant="secondary" size="sm" disabled={busy} onClick={() => run(() => readNotice(n.noticeId))}>읽음</Button>}
                  {path && <Button size="sm" onClick={() => open(n, path)}>바로 가기</Button>}
                </div>
              </Card>
            </li>
          );
        })}
      </ul>
      {data && data.totalCnt > 0 && (
        <Pagination page={filter.page} size={filter.size} totalCnt={data.totalCnt} onChange={(p) => setFilter((f) => ({ ...f, ...p }))} />
      )}
    </div>
  );
}
