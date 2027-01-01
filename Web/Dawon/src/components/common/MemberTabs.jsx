// 친구·그룹 화면들의 위쪽 탭 — 공통 인프라 (2027-01-01, D-64)
// 친구 · 친구 찾기 · 그룹 · 받은 초대 · 초대하기 화면이 서로 오가게 합니다. 제목은 회원 화면에서만(직원은 상단 바에 있음).
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../router/useAuth.js';
import { FRIEND_FIND_PATH, FRIEND_PATH, GROUP_PATH, INVITE_INBOX_PATH, INVITE_PATH } from '../../router/paths.js';
import { useFriendCount } from './friendStore.js';
import styles from './MemberArea.module.css';

export default function MemberTabs({ title }) {
  const { user } = useAuth();
  const { receivedCnt, groupCnt } = useFriendCount();
  const items = [[FRIEND_PATH, '친구', receivedCnt], [FRIEND_FIND_PATH, '친구 찾기'], [GROUP_PATH, '그룹'], [INVITE_INBOX_PATH, '받은 초대', groupCnt], [INVITE_PATH, '초대하기']];
  return (
    <>
      {title && user?.userTypeCd !== 'STAFF' && <h1 className={styles.title}>{title}</h1>}
      <nav className={styles.tabs} aria-label="친구·그룹">
        {items.map(([to, nm, n]) => (
          <NavLink key={to} to={to} className={({ isActive }) => `${styles.tab} ${isActive ? styles.tabOn : ''}`}>
            {nm}{n > 0 && <span className={styles.badge}>{n > 99 ? '99+' : n}</span>}
          </NavLink>
        ))}
      </nav>
    </>
  );
}
