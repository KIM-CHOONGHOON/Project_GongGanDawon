// WEB 관리자·직원 레이아웃 (공간다원 Web) — 공통 인프라 (DESIGN_SYSTEM.md §7.2)
// 좌측 사이드바 240px 고정(상단 왼쪽 위 공간다원 로고 전체 32px, "직원 전용" 배지) + 상단 바 56px(화면 제목·배지·이름·로그아웃)
// 공간다원 직원 전용(D-29). 관리자 영역(/web/admin/dawon/…)과 직원 전용 홈(W_Dawon_HOM_STF_DSH_030000)이 함께 씁니다.
// 메뉴: 대분류 → 중분류 → 화면 3단계, 데이터는 layouts/staffMenu.js 하나.
//       로그인 응답 pgmAuth[] 에 있는 화면만, 관리자 영역 화면은 USER_ROLE_CD='ADMIN' 일 때만 보입니다. (2026-12-25)
import { useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { IconChevronDown, IconChevronRight } from '@tabler/icons-react';
import BrandLogo from '../components/common/BrandLogo.jsx';
import FriendLink from '../components/common/FriendLink.jsx';
import NoticeBell from '../components/common/NoticeBell.jsx';
import PageLoading from '../components/common/PageLoading.jsx';
import { signOut, useAuth } from '../router/useAuth.js';
import { HOME_PATH, PROFILE_PATH, STAFF_HOME_PATH } from '../router/paths.js';
import { findMenuByPath, visibleMenu } from './staffMenu.js';
import { StaffSlotContext } from './StaffSlots.jsx';
import styles from './WebAdminLayout.module.css';

export default function WebAdminLayout() {
  const { user, pgmAuth } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const menu = visibleMenu(user, pgmAuth);
  const current = findMenuByPath(pathname);
  const isAdmin = user?.userRoleCd === 'ADMIN';

  // 화면이 내용을 넣는 자리 — 왼쪽 메뉴 위쪽, 상단 바 오른쪽 (D-54)
  const [rail, setRail] = useState(null);
  const [tools, setTools] = useState(null);
  const slots = useMemo(() => ({ rail, tools }), [rail, tools]);

  // 지금 화면이 있는 대분류만 펼친 상태로 시작합니다(다른 대분류는 눌러서 펼침)
  const [expanded, setExpanded] = useState(() => new Set(current ? [current.cat.id] : []));
  const currentCatId = current?.cat.id;
  useEffect(() => {
    if (!currentCatId) return;
    setExpanded((prev) => (prev.has(currentCatId) ? prev : new Set(prev).add(currentCatId)));
  }, [currentCatId]);

  // 직원 화면 색 (D-51) — 모달이 body 에 그려지므로 html 에 표시하고, 레이아웃을 벗어나면 되돌립니다
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = 'staff';
    return () => { delete document.documentElement.dataset.theme; };
  }, []);

  const toggle = (catId) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(catId)) next.delete(catId);
      else next.add(catId);
      return next;
    });
  };

  const handleLogout = async () => {
    await signOut();
    navigate(HOME_PATH, { replace: true });
  };

  return (
    <div className={styles.page}>
      <aside className={styles.sidebar}>
        <div className={styles.brand}>
          <Link to={STAFF_HOME_PATH} className={styles.logo} aria-label="직원 전용 홈">
            <BrandLogo />
          </Link>
          <span className={styles.badge}>직원 전용</span>
        </div>
        <div ref={setRail} className={styles.rail} />
        <nav aria-label="직원 메뉴" className={styles.nav}>
          {menu.map((cat) => {
            const open = expanded.has(cat.id);
            const { Icon } = cat;
            return (
              <div key={cat.id} className={styles.category}>
                <button
                  type="button"
                  className={styles.catButton}
                  aria-expanded={open}
                  onClick={() => toggle(cat.id)}
                >
                  <span className={styles.catLabel}>
                    <Icon size={20} stroke={1.75} aria-hidden="true" />
                    {cat.label}
                  </span>
                  <span className={styles.catMeta}>
                    <span className={styles.count}>{cat.screenCnt}</span>
                    {open
                      ? <IconChevronDown size={18} aria-hidden="true" />
                      : <IconChevronRight size={18} aria-hidden="true" />}
                  </span>
                </button>
                {open && cat.groups.map((g) => (
                  <div key={g.label}>
                    <p className={styles.groupTitle}>{g.label}</p>
                    {g.items.map((i) => (
                      <NavLink
                        key={i.pgmId}
                        to={i.path}
                        end
                        className={({ isActive }) => [styles.menuItem, isActive ? styles.active : ''].join(' ')}
                      >
                        {i.label}
                      </NavLink>
                    ))}
                  </div>
                ))}
              </div>
            );
          })}
        </nav>
      </aside>

      <div className={styles.content}>
        <header className={styles.topbar}>
          <div className={styles.titleBox}>
            {current && <p className={styles.crumb}>{current.cat.label} › {current.group.label}</p>}
            <h1 className={styles.pageTitle}>{current?.item.label ?? '관리자'}</h1>
          </div>
          <div ref={setTools} className={styles.tools} />
          <span className={styles.roleBadge}>{isAdmin ? '관리자' : '직원'}</span>
          {/* 종 모양 알림 — 안 읽은 수·새 알림 표시 (2027-01-01, D-60) */}
          <NoticeBell />
          {/* 직원도 친구·그룹 요청을 받으므로 친구 링크 (2027-01-01, D-64) */}
          <FriendLink className={styles.logout} />
          <Link to={PROFILE_PATH} className={styles.logout}>내 정보</Link>
          <span className={styles.userName}>{user?.userNm}</span>
          <button type="button" className={styles.logout} onClick={handleLogout}>로그아웃</button>
        </header>
        <main className={styles.main}>
          <StaffSlotContext.Provider value={slots}>
            <PageLoading><Outlet /></PageLoading>
          </StaffSlotContext.Provider>
        </main>
      </div>
    </div>
  );
}
