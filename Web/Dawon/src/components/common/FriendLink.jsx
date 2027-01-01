// 메뉴의 "친구" 링크와 받은 요청 수 배지 — 공통 인프라 (회원 헤더·직원 상단 바, 2027-01-01, D-64)
import { NavLink } from 'react-router-dom';
import { FRIEND_PATH } from '../../router/paths.js';
import { useFriendCount, useFriendCountSync } from './friendStore.js';
import styles from './MemberArea.module.css';

export default function FriendLink({ className }) {
  useFriendCountSync();
  const { receivedCnt, groupCnt } = useFriendCount();
  const n = receivedCnt + groupCnt;
  return (
    <NavLink to={FRIEND_PATH} className={className} aria-label={n ? `친구, 받은 요청 ${n}건` : '친구'}>
      친구{n > 0 && <span className={styles.badge} aria-hidden="true">{n > 99 ? '99+' : n}</span>}
    </NavLink>
  );
}
