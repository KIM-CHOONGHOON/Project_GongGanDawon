// 종 모양 알림 — 공통 인프라 (2027-01-01, D-60, DESIGN_SYSTEM.md §3 알림 배지)
// 회원·직원 레이아웃의 상단에 둡니다. 안 읽은 수 배지를 보이고, 새 알림이 오면 제목을 잠깐 보여 줍니다.
// 소켓 notice:new(새 알림)·notice:read(다른 탭에서 읽음)를 받고, 끊겼다 다시 붙거나 탭으로 돌아오면 수를 다시 읽습니다.
import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { IconBell, IconX } from '@tabler/icons-react';
import { useAuth } from '../../router/useAuth.js';
import { NOTICE_PATH } from '../../router/paths.js';
import { getSocket } from '../../socket/socketClient.js';
import { refreshUnreadCount, setUnreadCount, useUnreadCount } from './noticeStore.js';
import styles from './NoticeBell.module.css';

const TOAST_MS = 6000;

export default function NoticeBell() {
  const { isLoggedIn } = useAuth();
  const { pathname } = useLocation();
  const unreadCnt = useUnreadCount();
  const [toast, setToast] = useState(null); // { id, title }

  useEffect(() => {
    if (!isLoggedIn) { setUnreadCount(0); return undefined; }
    const s = getSocket();
    const onNew = (p) => {
      refreshUnreadCount();
      setToast({ id: p?.noticeId, title: p?.noticeTitle || '새 알림이 도착했습니다' });
    };
    const onRead = (p) => setUnreadCount(p?.unreadCnt);
    const onVisible = () => { if (document.visibilityState === 'visible') refreshUnreadCount(); };
    refreshUnreadCount();
    s.on('notice:new', onNew);
    s.on('notice:read', onRead);
    s.on('connect', refreshUnreadCount);
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      s.off('notice:new', onNew);
      s.off('notice:read', onRead);
      s.off('connect', refreshUnreadCount);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [isLoggedIn]);

  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(null), TOAST_MS);
    return () => clearTimeout(t);
  }, [toast]);

  if (!isLoggedIn) return null;
  const showToast = toast && pathname !== NOTICE_PATH; // 알림함에서는 목록이 바로 바뀌므로 띄우지 않음

  return (
    <div className={styles.wrap}>
      <Link to={NOTICE_PATH} className={styles.bell} aria-label={unreadCnt ? `알림함, 안 읽은 알림 ${unreadCnt}건` : '알림함'}>
        <IconBell size={22} stroke={1.75} aria-hidden="true" />
        {unreadCnt > 0 && <span className={styles.badge} aria-hidden="true">{unreadCnt > 99 ? '99+' : unreadCnt}</span>}
      </Link>
      <div role="status" className={styles.live}>
        {showToast && (
          <div className={styles.toast}>
            <img src="/brand/gonggantalk-symbol.png" alt="" width={24} height={24} />
            <Link to={NOTICE_PATH} className={styles.toastText} onClick={() => setToast(null)}>{toast.title}</Link>
            <button type="button" className={styles.close} aria-label="알림 닫기" onClick={() => setToast(null)}>
              <IconX size={18} aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
