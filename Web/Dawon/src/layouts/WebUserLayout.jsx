// WEB 일반 사용자 레이아웃 (공간다원 Web) — 공통 인프라
// 헤더 64px 고정: 왼쪽 위 공간다원 로고 전체 32px(첫 화면 링크) · 홈페이지 메뉴 · 로그인/회원 메뉴 (docs/Web/README.md §9.3)
// 본문 최대 폭 1200px, 최소 너비 1024px (DESIGN_SYSTEM.md §7.1·§8)
import { Link, NavLink, Outlet } from 'react-router-dom';
import BrandLogo from '../components/common/BrandLogo.jsx';
import { useAuth } from '../router/useAuth.js';
import { HOME_PATH, LOGIN_PATH, MEMBER_HOME_PATH, STAFF_HOME_PATH } from '../router/paths.js';
import styles from './WebUserLayout.module.css';

// 홈페이지 메뉴 — 공간다원 홈 화면의 구역으로 이동합니다(구역 id는 홈 화면이 정함).
const HOME_MENU = [
  { label: '플랫폼', to: `${HOME_PATH}#platforms` },
  { label: '영상', to: `${HOME_PATH}#videos` },
  { label: '앱 다운로드', to: `${HOME_PATH}#app-download` },
  { label: '회사 소개', to: `${HOME_PATH}#about` },
];

export default function WebUserLayout() {
  const { user, isLoggedIn } = useAuth();

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <Link to={HOME_PATH} className={styles.logo} aria-label="공간다원 홈">
            <BrandLogo />
          </Link>
          <nav className={styles.nav} aria-label="주 메뉴">
            {HOME_MENU.map((m) => (
              <Link key={m.label} to={m.to} className={styles.navItem}>{m.label}</Link>
            ))}
          </nav>
          <div className={styles.user}>
            {isLoggedIn ? (
              <>
                {user?.userTypeCd === 'STAFF' && (
                  <NavLink to={STAFF_HOME_PATH} className={styles.staffBadge}>직원 전용</NavLink>
                )}
                <NavLink to={MEMBER_HOME_PATH} className={styles.navItem}>{user?.userNm}님</NavLink>
              </>
            ) : (
              <Link to={LOGIN_PATH} className={styles.loginButton}>로그인</Link>
            )}
          </div>
        </div>
      </header>

      <main className={styles.main}>
        <Outlet />
      </main>

      <footer className={styles.footer} id="about">
        <div className={styles.footerInner}>
          <p className={styles.footerName}>공간다원</p>
          <p className={styles.footerText}>웹·앱 플랫폼을 개발하고 배포하는 플랫폼 회사</p>
          <p className={styles.footerCopy}>© 공간다원. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
