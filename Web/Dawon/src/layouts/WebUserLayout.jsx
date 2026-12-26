// WEB 일반 사용자 레이아웃 (공간다원 Web) — 공통 인프라
// 헤더 64px 고정: 왼쪽 위 공간다원 로고 전체 32px(첫 화면 링크) · 홈페이지 메뉴 · 로그인/회원 메뉴 (docs/Web/README.md §9.3)
// 본문 최대 폭 1200px, 최소 너비 1024px (DESIGN_SYSTEM.md §7.1·§8)
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import BrandLogo from '../components/common/BrandLogo.jsx';
import { signOut, useAuth } from '../router/useAuth.js';
import { CHAT_PATH, DLV_COMPANY_PATH, DLV_REQUEST_REG_PATH, DLV_WORK_PATH, HOME_PATH, INVITE_INBOX_PATH, LOGIN_PATH, MEMBER_HOME_PATH, PROFILE_PATH, SIGNUP_PATH, STAFF_HOME_PATH } from '../router/paths.js';
import styles from './WebUserLayout.module.css';

// 홈페이지 메뉴 — 공간다원 홈 화면의 구역으로 이동합니다(구역 id는 홈 화면이 정함).
const HOME_MENU = [
  { label: '플랫폼', to: `${HOME_PATH}#platforms` },
  { label: '영상', to: `${HOME_PATH}#videos` },
  { label: '앱 다운로드', to: `${HOME_PATH}#app-download` },
  { label: '회사 소개', to: `${HOME_PATH}#about` },
];

// 회사 정보 — 사업자등록증명(2026-12-04 발급) 기준. 원본 기록: PROJECT_GUIDE.md §0
// 바뀌면 이 상수와 PROJECT_GUIDE.md 를 함께 고칩니다. 주민등록번호 등 개인정보는 넣지 않습니다.
const COMPANY = {
  name: '공간다원',
  intro: '웹·앱 플랫폼을 개발하고 배포하는 플랫폼 회사',
  ceo: '김충훈',
  bizRegNo: '199-34-01487',
  address: '서울특별시 서대문구 신촌로1길 90-5, 1동 1층 1호 (창천동, 수목쌈지)',
  tel: '031-979-3457',
  email: 'gonggandawon_corp@gmail.com',
  since: 2026,
};

// children 을 주면 Outlet 대신 그립니다 — 직원·관리자 가드의 안내 화면도 로고가 있는 헤더 안에 보이게 (2026-12-25)
export default function WebUserLayout({ children }) {
  const { user, isLoggedIn } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  // 로그인 모달을 닫거나 로그인을 마치면 돌아올 화면 (가입·로그인 화면 자체는 제외)
  const isAuthPage = location.pathname === LOGIN_PATH || location.pathname === SIGNUP_PATH;
  const returnTo = isAuthPage ? location.state?.returnTo : `${location.pathname}${location.search}${location.hash}`;

  const handleLogout = async () => {
    await signOut();
    navigate(HOME_PATH, { replace: true });
  };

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
                {/* 공간톡 대화 (2026-12-25) */}
                <NavLink to={CHAT_PATH} className={styles.navItem}>대화</NavLink>
                {/* 배송·반품 요청 등록 — 거래처 직원·업체 관리자 (2026-12-26, D-39) */}
                <NavLink to={DLV_REQUEST_REG_PATH} className={styles.navItem}>배송 요청</NavLink>
                {/* 기사 배차 목록 — 기사 (2026-12-26, D-42) */}
                <NavLink to={DLV_WORK_PATH} className={styles.navItem}>기사 배차</NavLink>
                {/* 배송업체 개설·설정 (2026-12-26, D-35) — 배송 메뉴가 생기면 그 아래로 옮깁니다 */}
                <NavLink to={DLV_COMPANY_PATH} className={styles.navItem}>배송업체</NavLink>
                {/* 받은 초대 — 건수 배지는 알림 기능이 생길 때 추가 (2026-12-25) */}
                <NavLink to={INVITE_INBOX_PATH} className={styles.navItem}>받은 초대</NavLink>
                {/* 회원 정보·사업자 정보 (2026-12-25, D-34) */}
                <NavLink to={PROFILE_PATH} className={styles.navItem}>내 정보</NavLink>
                <NavLink to={MEMBER_HOME_PATH} className={styles.navItem}>{user?.userNm}님</NavLink>
                <button type="button" className={styles.logoutButton} onClick={handleLogout}>로그아웃</button>
              </>
            ) : (
              <>
                <Link to={LOGIN_PATH} state={{ returnTo }} className={styles.loginButton}>로그인</Link>
                <Link to={SIGNUP_PATH} state={{ returnTo }} className={styles.signupButton}>회원 가입</Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className={styles.main}>
        {children ?? <Outlet />}
      </main>

      <footer className={styles.footer} id="about">
        <div className={styles.footerInner}>
          <div className={styles.footerTop}>
            <div>
              <p className={styles.footerName}>{COMPANY.name}</p>
              <p className={styles.footerText}>{COMPANY.intro}</p>
            </div>
            {/* 페이지가 생기면 링크로 연결합니다 */}
            <p className={styles.footerPolicy}>
              <span>개인정보처리방침</span>
              <span aria-hidden="true"> · </span>
              <span>이용약관</span>
            </p>
          </div>
          <address className={styles.footerInfo}>
            <p className={styles.footerLine}>
              <span>상호 {COMPANY.name}</span>
              <span>대표 {COMPANY.ceo}</span>
              <span>사업자등록번호 {COMPANY.bizRegNo}</span>
            </p>
            <p className={styles.footerLine}>
              <span>주소 {COMPANY.address}</span>
              <span>
                전화 <a href={`tel:${COMPANY.tel.replace(/-/g, '')}`}>{COMPANY.tel}</a>
              </span>
              <span>
                이메일 <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>
              </span>
            </p>
          </address>
          <p className={styles.footerCopy}>© {COMPANY.since} {COMPANY.name}. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
