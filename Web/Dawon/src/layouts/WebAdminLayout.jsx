// WEB 관리자 레이아웃 (공간다원 Web) — 공통 인프라 (DESIGN_SYSTEM.md §7.2)
// 좌측 사이드바 240px 고정(상단 왼쪽 위 공간다원 로고 전체 32px) + 상단 바 64px(화면 제목·관리자 배지·이름·로그아웃)
// 공간다원 직원 전용(D-29). 메뉴: 회원 관리 / 대화방 관리 / 업무 관리 / 배송 관리(공간톡) / 홈페이지 관리 / 시스템 관리.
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
      { pgmId: 'W_Dawon_MBR_GRP_LST_510000', label: '그룹·회원', path: '/web/admin/dawon/mbr/grp/lst/510000' },
      { pgmId: 'W_Dawon_MBR_INV_REG_520000', label: '초대', path: '/web/admin/dawon/mbr/inv/reg/520000' },
      { pgmId: 'W_Dawon_MBR_INV_LST_520100', label: '소속 수락', path: '/web/admin/dawon/mbr/inv/lst/520100' },
      { pgmId: 'W_Dawon_MBR_FRD_LST_530000', label: '친구·신고', path: '/web/admin/dawon/mbr/frd/lst/530000' },
    ],
  },
  {
    group: '대화방 관리',
    items: [
      { pgmId: 'W_Dawon_CHT_ROM_LST_510000', label: '전체 대화방', path: '/web/admin/dawon/cht/rom/lst/510000' },
      { pgmId: 'W_Dawon_CHT_ROM_REG_510100', label: '공지 대화방 개설', path: '/web/admin/dawon/cht/rom/reg/510100' },
    ],
  },
  {
    group: '업무 관리',
    items: [
      { pgmId: 'W_Dawon_TSK_STS_REG_510200', label: '업무 이력·증빙', path: '/web/admin/dawon/tsk/sts/reg/510200' },
      { pgmId: 'W_Dawon_TSK_SHR_REG_510000', label: '업무 배정', path: '/web/admin/dawon/tsk/shr/reg/510000' },
      { pgmId: 'W_Dawon_TSK_TEM_REG_530000', label: '팀', path: '/web/admin/dawon/tsk/tem/reg/530000' },
      { pgmId: 'W_Dawon_TSK_CAL_LST_540000', label: '팀 일정', path: '/web/admin/dawon/tsk/cal/lst/540000' },
      { pgmId: 'W_Dawon_TSK_STS_DSH_520000', label: '업무 현황', path: '/web/admin/dawon/tsk/sts/dsh/520000' },
    ],
  },
  {
    group: '배송 관리',
    items: [
      { pgmId: 'W_Dawon_DLV_CMP_REG_570000', label: '업체', path: '/web/admin/dawon/dlv/cmp/reg/570000' },
      { pgmId: 'W_Dawon_DLV_PRT_LST_510000', label: '거래처', path: '/web/admin/dawon/dlv/prt/lst/510000' },
      { pgmId: 'W_Dawon_DLV_DRV_LST_520000', label: '기사', path: '/web/admin/dawon/dlv/drv/lst/520000' },
      { pgmId: 'W_Dawon_DLV_REQ_LST_530000', label: '요청', path: '/web/admin/dawon/dlv/req/lst/530000' },
      { pgmId: 'W_Dawon_DLV_GRP_MNG_540000', label: '묶음·배차', path: '/web/admin/dawon/dlv/grp/mng/540000' },
      { pgmId: 'W_Dawon_DLV_WRK_LST_560000', label: '기사 처리', path: '/web/admin/dawon/dlv/wrk/lst/560000' },
      { pgmId: 'W_Dawon_DLV_STS_DSH_550000', label: '배송 현황', path: '/web/admin/dawon/dlv/sts/dsh/550000' },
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
