// 라우트 설정 — 공간다원 Web (Web/Dawon) 공통 인프라
// 화면 경로 = API 경로에서 /api 를 뺀 값 (PROJECT_GUIDE.md §7)
//   일반 사용자 : /web/dawon/{대}/{중}/{소}/{일련번호}       → WebUserLayout
//   관리자      : /web/admin/dawon/{대}/{중}/{소}/{일련번호} → AdminGuard + WebAdminLayout
// 화면(FE ID) 파일이 생기면 해당 경로의 element 를 그 화면 컴포넌트로 바꿉니다.
import { createBrowserRouter, Navigate, useLocation } from 'react-router-dom';
import WebUserLayout from '../layouts/WebUserLayout.jsx';
import WebAdminLayout from '../layouts/WebAdminLayout.jsx';
import AdminGuard from './AdminGuard.jsx';
import StaffGuard from './StaffGuard.jsx';
import { findMenuByPath } from '../layouts/staffMenu.js';
import EmptyState from '../components/common/EmptyState.jsx';
import W_Dawon_HOM_PLT_LST_010000 from '../pages/user/hom/W_Dawon_HOM_PLT_LST_010000.jsx';
import W_Dawon_AUT_SGN_REG_010000 from '../pages/user/aut/W_Dawon_AUT_SGN_REG_010000.jsx';
import W_Dawon_AUT_LGN_DTL_020000 from '../pages/user/aut/W_Dawon_AUT_LGN_DTL_020000.jsx';
import W_Dawon_HOM_STF_DSH_030000 from '../pages/user/hom/W_Dawon_HOM_STF_DSH_030000.jsx';
import W_Dawon_MBR_INV_LST_020100 from '../pages/user/mbr/W_Dawon_MBR_INV_LST_020100.jsx';
import W_Dawon_MBR_PRF_UPD_040000 from '../pages/user/mbr/W_Dawon_MBR_PRF_UPD_040000.jsx';
import W_Dawon_DLV_CMP_REG_070000 from '../pages/user/dlv/W_Dawon_DLV_CMP_REG_070000.jsx';
import W_Dawon_DLV_PRT_LST_010000 from '../pages/user/dlv/W_Dawon_DLV_PRT_LST_010000.jsx';
import W_Dawon_DLV_PRT_REG_010100 from '../pages/user/dlv/W_Dawon_DLV_PRT_REG_010100.jsx';
import W_Dawon_DLV_DRV_LST_020000 from '../pages/user/dlv/W_Dawon_DLV_DRV_LST_020000.jsx';
import W_Dawon_DLV_DRV_REG_020100 from '../pages/user/dlv/W_Dawon_DLV_DRV_REG_020100.jsx';
import W_Dawon_DLV_REQ_LST_030000 from '../pages/user/dlv/W_Dawon_DLV_REQ_LST_030000.jsx';
import W_Dawon_DLV_REQ_REG_030100 from '../pages/user/dlv/W_Dawon_DLV_REQ_REG_030100.jsx';
import W_Dawon_DLV_REQ_DTL_030200 from '../pages/user/dlv/W_Dawon_DLV_REQ_DTL_030200.jsx';
import W_Dawon_DLV_GRP_MNG_040000 from '../pages/user/dlv/W_Dawon_DLV_GRP_MNG_040000.jsx';
import W_Dawon_DLV_STS_DSH_050000 from '../pages/user/dlv/W_Dawon_DLV_STS_DSH_050000.jsx';
import W_Dawon_DLV_WRK_LST_060000 from '../pages/user/dlv/W_Dawon_DLV_WRK_LST_060000.jsx';
import W_Dawon_DLV_WRK_REG_060100 from '../pages/user/dlv/W_Dawon_DLV_WRK_REG_060100.jsx';
import W_Dawon_CHT_ROM_LST_010000 from '../pages/user/cht/W_Dawon_CHT_ROM_LST_010000.jsx';
import W_Dawon_CHT_ROM_REG_010100 from '../pages/user/cht/W_Dawon_CHT_ROM_REG_010100.jsx';
import W_Dawon_CHT_ROM_DTL_020000 from '../pages/user/cht/W_Dawon_CHT_ROM_DTL_020000.jsx';
import { useAuth } from './useAuth.js';
import W_Dawon_SYS_PGM_MNG_510000 from '../pages/admin/sys/W_Dawon_SYS_PGM_MNG_510000.jsx';
import W_Dawon_PRJ_INF_LST_010000 from '../pages/user/prj/W_Dawon_PRJ_INF_LST_010000.jsx';
import W_Dawon_PRJ_INF_REG_010150 from '../pages/user/prj/W_Dawon_PRJ_INF_REG_010150.jsx';
import W_Dawon_PRJ_AIP_WIZ_010100 from '../pages/user/prj/W_Dawon_PRJ_AIP_WIZ_010100.jsx';
import W_Dawon_PRJ_AIP_APR_510100 from '../pages/admin/prj/W_Dawon_PRJ_AIP_APR_510100.jsx';
import W_Dawon_SYS_PGM_MNG_510100 from '../pages/admin/sys/W_Dawon_SYS_PGM_MNG_510100.jsx';
import W_Dawon_SYS_SYM_MNG_530000 from '../pages/admin/sys/W_Dawon_SYS_SYM_MNG_530000.jsx';
import W_Dawon_DLV_CMP_REG_570000 from '../pages/admin/dlv/W_Dawon_DLV_CMP_REG_570000.jsx';
import W_Dawon_MBR_GRP_LST_510000 from '../pages/admin/mbr/W_Dawon_MBR_GRP_LST_510000.jsx';
import W_Dawon_MBR_GRP_REG_510100 from '../pages/admin/mbr/W_Dawon_MBR_GRP_REG_510100.jsx';
import W_Dawon_MBR_PRF_UPD_540000 from '../pages/admin/mbr/W_Dawon_MBR_PRF_UPD_540000.jsx';

import {
  HOME_PATH,
  ADMIN_HOME_PATH,
  SIGNUP_PATH,
  LOGIN_PATH,
  FIND_ACCOUNT_PATH,
  MEMBER_HOME_PATH,
  STAFF_HOME_PATH,
  PROJECT_PATH,
  PROJECT_REG_PATH,
  PROMPT_WIZARD_PATH,
  INVITE_INBOX_PATH,
  PROFILE_PATH,
  DLV_COMPANY_PATH,
  DLV_PARTNER_PATH,
  DLV_PARTNER_REG_PATH,
  DLV_DRIVER_PATH,
  DLV_DRIVER_REG_PATH,
  DLV_REQUEST_PATH,
  DLV_REQUEST_REG_PATH,
  DLV_REQUEST_DTL_PATH,
  DLV_GROUP_PATH,
  DLV_STATUS_PATH,
  DLV_WORK_PATH,
  DLV_WORK_REG_PATH,
  CHAT_PATH,
  NEW_CHAT_PATH,
} from './paths.js';

/** 아직 화면 파일이 없는 경로에 쓰는 자리표시자 */
function Pending({ pgmId }) {
  return (
    <EmptyState
      symbol="noScreen"
      title="준비 중인 화면입니다"
      description={pgmId}
    />
  );
}

/** 관리자 영역에서 화면 파일이 아직 없는 경로 — 메뉴 데이터로 화면 ID를 찾아 보여 줍니다 (2026-12-25) */
function AdminPending() {
  const { pathname } = useLocation();
  const hit = findMenuByPath(pathname);
  if (!hit) return <NotFound />;
  return <Pending pgmId={hit.item.pgmId} />;
}

/**
 * 대화 화면 레이아웃 (2026-12-25, D-32) — 공간다원 직원은 직원 레이아웃(사이드바 '대화방 관리'), 그 밖의 회원은 일반 레이아웃.
 * 화면 코드는 같고(W_Dawon_CHT_ROM_*), 로그인 확인은 화면이 합니다.
 */
function ChatLayout() {
  const { ready, user } = useAuth();
  if (!ready) return null;
  return user?.userTypeCd === 'STAFF' ? <WebAdminLayout /> : <WebUserLayout />;
}

function NotFound() {
  return <EmptyState symbol="noScreen" title="페이지를 찾을 수 없습니다" />;
}

export const router = createBrowserRouter([
  {
    element: <WebUserLayout />,
    children: [
      // gonggandawon.kr/ 첫 화면 = 공간다원 홈 (PROJECT_GUIDE.md §8.5)
      { path: '/', element: <W_Dawon_HOM_PLT_LST_010000 /> },
      { path: HOME_PATH, element: <W_Dawon_HOM_PLT_LST_010000 /> },
      // 회원 가입은 모달 화면 — 공간다원 홈을 배경으로 띄웁니다(닫으면 이전 화면, 주소로 바로 들어왔으면 홈)
      {
        path: SIGNUP_PATH,
        element: (
          <>
            <W_Dawon_HOM_PLT_LST_010000 />
            <W_Dawon_AUT_SGN_REG_010000 />
          </>
        ),
      },
      // 로그인도 모달 화면 — 공간다원 홈을 배경으로 띄웁니다 (2026-12-23)
      {
        path: LOGIN_PATH,
        element: (
          <>
            <W_Dawon_HOM_PLT_LST_010000 />
            <W_Dawon_AUT_LGN_DTL_020000 />
          </>
        ),
      },
      // 화면 파일이 아직 없는 경로 — 로그인 모달에서 이동하는 곳 (2026-12-23)
      { path: FIND_ACCOUNT_PATH, element: <Pending pgmId="W_Dawon_AUT_LGN_UPD_020100" /> },
      { path: MEMBER_HOME_PATH, element: <Pending pgmId="W_Dawon_HOM_MYP_DSH_020000" /> },
      { path: INVITE_INBOX_PATH, element: <W_Dawon_MBR_INV_LST_020100 /> },
      { path: PROFILE_PATH, element: <W_Dawon_MBR_PRF_UPD_040000 /> },
      { path: DLV_COMPANY_PATH, element: <W_Dawon_DLV_CMP_REG_070000 /> },
      { path: DLV_REQUEST_PATH, element: <W_Dawon_DLV_REQ_LST_030000 /> },
      { path: DLV_REQUEST_REG_PATH, element: <W_Dawon_DLV_REQ_REG_030100 /> },
      { path: DLV_REQUEST_DTL_PATH, element: <W_Dawon_DLV_REQ_DTL_030200 /> },
      { path: DLV_GROUP_PATH, element: <W_Dawon_DLV_GRP_MNG_040000 /> },
      { path: DLV_STATUS_PATH, element: <W_Dawon_DLV_STS_DSH_050000 /> },
      {
        // 기사 배차 목록 위에 수거·배송 확인 모달을 띄움
        element: <W_Dawon_DLV_WRK_LST_060000 />,
        children: [
          { path: DLV_WORK_PATH, element: null },
          { path: DLV_WORK_REG_PATH, element: <W_Dawon_DLV_WRK_REG_060100 /> },
        ],
      },
      // 거래처 목록 — 등록·수정은 목록을 그대로 둔 채 슬라이드 패널로 (2026-12-26, D-38)
      {
        element: <W_Dawon_DLV_PRT_LST_010000 />,
        children: [
          { path: DLV_PARTNER_PATH, element: null },
          { path: DLV_PARTNER_REG_PATH, element: <W_Dawon_DLV_PRT_REG_010100 /> },
        ],
      },
      // 기사 목록 — 등록·수정은 목록을 그대로 둔 채 슬라이드 패널로 (2026-12-26, D-37)
      {
        element: <W_Dawon_DLV_DRV_LST_020000 />,
        children: [
          { path: DLV_DRIVER_PATH, element: null },
          { path: DLV_DRIVER_REG_PATH, element: <W_Dawon_DLV_DRV_REG_020100 /> },
        ],
      },
      { path: '*', element: <NotFound /> },
    ],
  },
  // 공간톡 대화 (2026-12-25) — 목록 오른쪽에 대화방 메인(:roomId), 개설은 목록을 배경으로 한 모달
  {
    element: <ChatLayout />,
    children: [
      {
        path: CHAT_PATH,
        element: <W_Dawon_CHT_ROM_LST_010000 />,
        children: [{ path: ':roomId', element: <W_Dawon_CHT_ROM_DTL_020000 /> }],
      },
      {
        path: NEW_CHAT_PATH,
        element: (
          <>
            <W_Dawon_CHT_ROM_LST_010000 />
            <W_Dawon_CHT_ROM_REG_010100 />
          </>
        ),
      },
    ],
  },
  // 직원 전용 홈 — 직원 레이아웃(사이드바) + 직원 가드 (PGM_AREA_CD = STAFF, 2026-12-25)
  {
    path: STAFF_HOME_PATH,
    element: (
      <StaffGuard>
        <WebAdminLayout />
      </StaffGuard>
    ),
    children: [{ index: true, element: <W_Dawon_HOM_STF_DSH_030000 /> }],
  },
  // 프로젝트 관리 — 직원 전용 영역 (2027-01-01, D-50)
  {
    element: (
      <StaffGuard>
        <WebAdminLayout />
      </StaffGuard>
    ),
    children: [
      { path: PROJECT_PATH, element: <W_Dawon_PRJ_INF_LST_010000 /> },
      { path: PROJECT_REG_PATH, element: <W_Dawon_PRJ_INF_REG_010150 /> },
      { path: PROMPT_WIZARD_PATH, element: <W_Dawon_PRJ_AIP_WIZ_010100 /> },
    ],
  },
  {
    path: '/web/admin/dawon',
    element: (
      <AdminGuard>
        <WebAdminLayout />
      </AdminGuard>
    ),
    children: [
      { index: true, element: <Navigate to={ADMIN_HOME_PATH} replace /> },
      // 관리자 화면 (2026-12-25~) — 경로는 화면 ID 규칙 /web/admin/dawon/{대}/{중}/{소}/{일련번호}
      { path: 'prj/aip/apr/510100', element: <W_Dawon_PRJ_AIP_APR_510100 /> },
      { path: 'mbr/grp/lst/510000', element: <W_Dawon_MBR_GRP_LST_510000 /> },
      { path: 'mbr/grp/reg/510100', element: <W_Dawon_MBR_GRP_REG_510100 /> },
      { path: 'mbr/prf/upd/540000', element: <W_Dawon_MBR_PRF_UPD_540000 /> },
      { path: 'dlv/cmp/reg/570000', element: <W_Dawon_DLV_CMP_REG_570000 /> },
      { path: 'sys/pgm/mng/510000', element: <W_Dawon_SYS_PGM_MNG_510000 /> },
      { path: 'sys/pgm/mng/510100', element: <W_Dawon_SYS_PGM_MNG_510100 /> },
      { path: 'sys/sym/mng/530000', element: <W_Dawon_SYS_SYM_MNG_530000 /> },
      { path: '*', element: <AdminPending /> },
    ],
  },
]);
