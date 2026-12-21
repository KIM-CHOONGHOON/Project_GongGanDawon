// WEB 관리자 레이아웃 (공간다원 Web) — 공통 인프라 (DESIGN_SYSTEM.md §7.2)
// 좌측 사이드바 240px 고정(상단 왼쪽 위 공간다원 로고 전체 32px) + 상단 바 64px(화면 제목·관리자 배지·이름·로그아웃)
// 이 앱(Web/Dawon)의 관리자 메뉴만 둡니다: 회원 관리(가입·로그인·기기) / 홈페이지 관리 / 시스템 관리.
// 대화방·업무·배송 관리 메뉴는 미어캣 Web(Web/MeerKat) 관리자 레이아웃에 있습니다.
// 메뉴는 로그인 후 pgmAuth[](허용 화면)에 있는 것만 보이게 합니다(로그인 기능 연결 전에는 전체 표시).
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import BrandLogo from '../components/common/BrandLogo.jsx';
import { useAuth } from '../router/useAuth.js';
import { ADMIN_HOME_PATH } from '../router/paths.js';
import styles from './WebAdminLayout.module.css';

const ADMIN_MENU = [
  {
    group: '회원 관리',
    items: [
      { pgmId: 'W_Dawon_AUT_SGN_REG_510000', label: '가입·인증', path: '/web/admin/dawon/aut/sgn/reg/510000' },
      { pgmId: 'W_Dawon_AUT_LGN_DTL_520000', label: '로그인', path: '/web/admin/dawon/aut/lgn/dtl/520000' },
      { pgmId: 'W_Dawon_AUT_LGN_UPD_520100', label: '비밀번호 이력', path: '/web/admin/dawon/aut/lgn/upd/520100' },
      { pgmId: 'W_Dawon_AUT_DEV_LST_530000', label: '로그인 기기', path: '/web/admin/dawon/aut/dev/lst/530000' },
    ],
  },
  {
    group: '홈페이지 관리',
    items: [
      { pgmId: 'W_Dawon_HOM_PLT_LST_510000', label: '플랫폼', path: '/web/admin/dawon/hom/plt/lst/510000' },
      { pgmId: 'W_Dawon_HOM_PLT_DTL_510100', label: '영상', path: '/web/admin/dawon/hom/plt/dtl/510100' },
      { pgmId: 'W_Dawon_HOM_MYP_DSH_520000', label: '공지', path: '/web/admin/dawon/hom/myp/dsh/520000' },
      { pgmId: 'W_Dawon_HOM_STF_DSH_530000', label: '문자 발송', path: '/web/admin/dawon/hom/stf/dsh/530000' },
    ],
  },
  {
    group: '시스템 관리',
    items: [
      { pgmId: 'W_Dawon_SYS_PGM_MNG_510000', label: '화면 권한', path: '/web/admin/dawon/sys/pgm/mng/510000' },
      { pgmId: 'W_Dawon_SYS_PGM_MNG_510100', label: '회원별 권한', path: '/web/admin/dawon/sys/pgm/mng/510100' },
      { pgmId: 'W_Dawon_SYS_SIT_MNG_520000', label: '사이트·키', path: '/web/admin/dawon/sys/sit/mng/520000' },
    ],
  },
];

function findMenuLabel(pathname) {
  for (const g of ADMIN_MENU) {
    const hit = g.items.find((i) => pathname.startsWith(i.path));
    if (hit) return `${g.group} · ${hit.label}`;
  }
  return '관리자';
}

export default function WebAdminLayout() {
  const { user, pgmAuth } = useAuth();
  const { pathname } = useLocation();
  const allowed = (pgmId) => !pgmAuth?.length || pgmAuth.includes(pgmId);

  return (
    <div className={styles.page}>
      <aside className={styles.sidebar}>
        <Link to={ADMIN_HOME_PATH} className={styles.logo} aria-label="관리자 첫 화면">
          <BrandLogo />
        </Link>
        <p className={styles.sidebarTitle}>관리자</p>
        <nav aria-label="관리자 메뉴">
          {ADMIN_MENU.map((g) => {
            const items = g.items.filter((i) => allowed(i.pgmId));
            if (!items.length) return null;
            return (
              <div key={g.group} className={styles.group}>
                <p className={styles.groupTitle}>{g.group}</p>
                {items.map((i) => (
                  <NavLink
                    key={i.pgmId}
                    to={i.path}
                    className={({ isActive }) => [styles.menuItem, isActive ? styles.active : ''].join(' ')}
                  >
                    {i.label}
                  </NavLink>
                ))}
              </div>
            );
          })}
        </nav>
      </aside>

      <div className={styles.content}>
        <header className={styles.topbar}>
          <h1 className={styles.pageTitle}>{findMenuLabel(pathname)}</h1>
          <span className={styles.adminBadge}>관리자</span>
          <span className={styles.userName}>{user?.userNm}</span>
          {/* 로그아웃은 로그인 기능(W_Dawon_AUT_LGN_DTL_020000) 연결 때 구현 */}
          <button type="button" className={styles.logout} disabled>로그아웃</button>
        </header>
        <main className={styles.main}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
