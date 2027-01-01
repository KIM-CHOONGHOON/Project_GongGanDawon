// 라우트 설정 — 공간다원 Web (Web/Dawon) 공통 인프라
// 화면 경로 = API 경로에서 /api 를 뺀 값 (PROJECT_GUIDE.md §7)
//   일반 사용자 : /web/dawon/{대}/{중}/{소}/{일련번호}       → WebUserLayout
//   관리자      : /web/admin/dawon/{대}/{중}/{소}/{일련번호} → AdminGuard + WebAdminLayout
// 화면(FE ID) 파일이 생기면 해당 경로의 element 를 그 화면 컴포넌트로 바꿉니다.
import { lazy, Suspense } from 'react';
import { createBrowserRouter, Navigate, Outlet, useLocation, useSearchParams, useParams, useNavigate } from 'react-router-dom';
import WebUserLayout from '../layouts/WebUserLayout.jsx';
import AdminGuard from './AdminGuard.jsx';
import StaffGuard from './StaffGuard.jsx';
import { findMenuByPath } from '../layouts/staffMenu.js';
import RouteError from './RouteError.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import PageLoading from '../components/common/PageLoading.jsx';
import W_Dawon_HOM_PLT_LST_010000 from '../pages/user/hom/W_Dawon_HOM_PLT_LST_010000.jsx';
import Button from '../components/common/Button.jsx';
import W_Dawon_AUT_SGN_REG_010000 from '../pages/user/aut/W_Dawon_AUT_SGN_REG_010000.jsx';
import W_Dawon_AUT_LGN_DTL_020000 from '../pages/user/aut/W_Dawon_AUT_LGN_DTL_020000.jsx';
import { useAuth } from './useAuth.js';

import {
  HOME_PATH,
  ADMIN_HOME_PATH,
  SIGNUP_PATH,
  LOGIN_PATH,
  FIND_ACCOUNT_PATH,
  DEVICE_PATH,
  MEMBER_HOME_PATH,
  PLATFORM_DETAIL_PATH,
  STAFF_HOME_PATH,
  PROJECT_PATH,
  PROJECT_REG_PATH,
  PROMPT_WIZARD_PATH,
  INVITE_INBOX_PATH,
  PROFILE_PATH,
  WITHDRAW_PATH,
  NOTICE_PATH,
  TERMS_PATH,
  CHAT_PATH,
  NEW_CHAT_PATH,
  FRIEND_PATH,
  FRIEND_FIND_PATH,
  GROUP_PATH,
  GROUP_REG_PATH,
  INVITE_PATH,
  CALENDAR_PATH,
  TASK_DASH_PATH,
  TASK_DETAIL_PATH,
  TASK_FORM_PATH,
  TEAM_PATH,
} from './paths.js';

// 화면 코드는 그 화면을 열 때 받습니다 (2027-01-01, D-69). 첫 방문자가 보는 홈·로그인·가입만 처음부터 함께 받습니다.
const TaskOverlay = lazy(() => import('./TaskOverlay.jsx'));
const WebAdminLayout = lazy(() => import('../layouts/WebAdminLayout.jsx'));
const W_Dawon_HOM_TRM_LST_040000 = lazy(() => import('../pages/user/hom/W_Dawon_HOM_TRM_LST_040000.jsx'));
const W_Dawon_TSK_CAL_LST_040000 = lazy(() => import('../pages/user/tsk/W_Dawon_TSK_CAL_LST_040000.jsx'));
const W_Dawon_TSK_STS_DSH_020000 = lazy(() => import('../pages/user/tsk/W_Dawon_TSK_STS_DSH_020000.jsx'));
const W_Dawon_MBR_FRD_LST_030000 = lazy(() => import('../pages/user/mbr/W_Dawon_MBR_FRD_LST_030000.jsx'));
const W_Dawon_MBR_FRD_REG_030100 = lazy(() => import('../pages/user/mbr/W_Dawon_MBR_FRD_REG_030100.jsx'));
const W_Dawon_MBR_GRP_LST_010000 = lazy(() => import('../pages/user/mbr/W_Dawon_MBR_GRP_LST_010000.jsx'));
const W_Dawon_MBR_GRP_REG_010100 = lazy(() => import('../pages/user/mbr/W_Dawon_MBR_GRP_REG_010100.jsx'));
const W_Dawon_MBR_INV_REG_020000 = lazy(() => import('../pages/user/mbr/W_Dawon_MBR_INV_REG_020000.jsx'));
const W_Dawon_AUT_LGN_UPD_020100 = lazy(() => import('../pages/user/aut/W_Dawon_AUT_LGN_UPD_020100.jsx'));
const W_Dawon_AUT_DEV_LST_030000 = lazy(() => import('../pages/user/aut/W_Dawon_AUT_DEV_LST_030000.jsx'));
const W_Dawon_HOM_PLT_DTL_010100 = lazy(() => import('../pages/user/hom/W_Dawon_HOM_PLT_DTL_010100.jsx'));
const W_Dawon_HOM_MYP_DSH_020000 = lazy(() => import('../pages/user/hom/W_Dawon_HOM_MYP_DSH_020000.jsx'));
const W_Dawon_HOM_PLT_LST_510000 = lazy(() => import('../pages/admin/hom/W_Dawon_HOM_PLT_LST_510000.jsx'));
const W_Dawon_HOM_PLT_DTL_510100 = lazy(() => import('../pages/admin/hom/W_Dawon_HOM_PLT_DTL_510100.jsx'));
const W_Dawon_HOM_MYP_DSH_520000 = lazy(() => import('../pages/admin/hom/W_Dawon_HOM_MYP_DSH_520000.jsx'));
const W_Dawon_HOM_STF_DSH_530000 = lazy(() => import('../pages/admin/hom/W_Dawon_HOM_STF_DSH_530000.jsx'));
const W_Dawon_AUT_SGN_REG_510000 = lazy(() => import('../pages/admin/aut/W_Dawon_AUT_SGN_REG_510000.jsx'));
const W_Dawon_AUT_LGN_DTL_520000 = lazy(() => import('../pages/admin/aut/W_Dawon_AUT_LGN_DTL_520000.jsx'));
const W_Dawon_AUT_LGN_UPD_520100 = lazy(() => import('../pages/admin/aut/W_Dawon_AUT_LGN_UPD_520100.jsx'));
const W_Dawon_AUT_DEV_LST_530000 = lazy(() => import('../pages/admin/aut/W_Dawon_AUT_DEV_LST_530000.jsx'));
const W_Dawon_MBR_NTC_LST_550000 = lazy(() => import('../pages/admin/mbr/W_Dawon_MBR_NTC_LST_550000.jsx'));
const W_Dawon_SYS_SIT_MNG_520000 = lazy(() => import('../pages/admin/sys/W_Dawon_SYS_SIT_MNG_520000.jsx'));
const W_Dawon_HOM_TRM_LST_540000 = lazy(() => import('../pages/admin/hom/W_Dawon_HOM_TRM_LST_540000.jsx'));
const W_Dawon_CHT_ROM_LST_510000 = lazy(() => import('../pages/admin/cht/W_Dawon_CHT_ROM_LST_510000.jsx'));
const W_Dawon_CHT_ROM_REG_510100 = lazy(() => import('../pages/admin/cht/W_Dawon_CHT_ROM_REG_510100.jsx'));
const W_Dawon_CHT_ROM_DTL_520000 = lazy(() => import('../pages/admin/cht/W_Dawon_CHT_ROM_DTL_520000.jsx'));
const W_Dawon_TSK_SHR_REG_510000 = lazy(() => import('../pages/admin/tsk/W_Dawon_TSK_SHR_REG_510000.jsx'));
const W_Dawon_TSK_STS_REG_510200 = lazy(() => import('../pages/admin/tsk/W_Dawon_TSK_STS_REG_510200.jsx'));
const W_Dawon_TSK_STS_DSH_520000 = lazy(() => import('../pages/admin/tsk/W_Dawon_TSK_STS_DSH_520000.jsx'));
const W_Dawon_TSK_TEM_REG_530000 = lazy(() => import('../pages/admin/tsk/W_Dawon_TSK_TEM_REG_530000.jsx'));
const W_Dawon_TSK_CAL_LST_540000 = lazy(() => import('../pages/admin/tsk/W_Dawon_TSK_CAL_LST_540000.jsx'));
const W_Dawon_MBR_INV_REG_520000 = lazy(() => import('../pages/admin/mbr/W_Dawon_MBR_INV_REG_520000.jsx'));
const W_Dawon_MBR_INV_LST_520100 = lazy(() => import('../pages/admin/mbr/W_Dawon_MBR_INV_LST_520100.jsx'));
const W_Dawon_MBR_FRD_LST_530000 = lazy(() => import('../pages/admin/mbr/W_Dawon_MBR_FRD_LST_530000.jsx'));
const W_Dawon_MBR_FRD_REG_530100 = lazy(() => import('../pages/admin/mbr/W_Dawon_MBR_FRD_REG_530100.jsx'));
const W_Dawon_HOM_STF_DSH_030000 = lazy(() => import('../pages/user/hom/W_Dawon_HOM_STF_DSH_030000.jsx'));
const W_Dawon_MBR_INV_LST_020100 = lazy(() => import('../pages/user/mbr/W_Dawon_MBR_INV_LST_020100.jsx'));
const W_Dawon_MBR_PRF_UPD_040000 = lazy(() => import('../pages/user/mbr/W_Dawon_MBR_PRF_UPD_040000.jsx'));
const W_Dawon_MBR_NTC_LST_050000 = lazy(() => import('../pages/user/mbr/W_Dawon_MBR_NTC_LST_050000.jsx'));
const W_Dawon_CHT_ROM_LST_010000 = lazy(() => import('../pages/user/cht/W_Dawon_CHT_ROM_LST_010000.jsx'));
const W_Dawon_CHT_ROM_REG_010100 = lazy(() => import('../pages/user/cht/W_Dawon_CHT_ROM_REG_010100.jsx'));
const W_Dawon_CHT_ROM_DTL_020000 = lazy(() => import('../pages/user/cht/W_Dawon_CHT_ROM_DTL_020000.jsx'));
const W_Dawon_SYS_PGM_MNG_510000 = lazy(() => import('../pages/admin/sys/W_Dawon_SYS_PGM_MNG_510000.jsx'));
const W_Dawon_PRJ_INF_LST_010000 = lazy(() => import('../pages/user/prj/W_Dawon_PRJ_INF_LST_010000.jsx'));
const W_Dawon_PRJ_INF_REG_010150 = lazy(() => import('../pages/user/prj/W_Dawon_PRJ_INF_REG_010150.jsx'));
const W_Dawon_PRJ_AIP_WIZ_010100 = lazy(() => import('../pages/user/prj/W_Dawon_PRJ_AIP_WIZ_010100.jsx'));
const W_Dawon_PRJ_AIP_APR_510100 = lazy(() => import('../pages/admin/prj/W_Dawon_PRJ_AIP_APR_510100.jsx'));
const W_Dawon_SYS_PGM_MNG_510100 = lazy(() => import('../pages/admin/sys/W_Dawon_SYS_PGM_MNG_510100.jsx'));
const W_Dawon_SYS_SYM_MNG_530000 = lazy(() => import('../pages/admin/sys/W_Dawon_SYS_SYM_MNG_530000.jsx'));
const W_Dawon_SYS_COD_MNG_540000 = lazy(() => import('../pages/admin/sys/W_Dawon_SYS_COD_MNG_540000.jsx'));
const W_Dawon_SYS_MSG_MNG_550000 = lazy(() => import('../pages/admin/sys/W_Dawon_SYS_MSG_MNG_550000.jsx'));
const W_Dawon_MBR_GRP_LST_510000 = lazy(() => import('../pages/admin/mbr/W_Dawon_MBR_GRP_LST_510000.jsx'));
const W_Dawon_MBR_GRP_REG_510100 = lazy(() => import('../pages/admin/mbr/W_Dawon_MBR_GRP_REG_510100.jsx'));
const W_Dawon_MBR_PRF_UPD_540000 = lazy(() => import('../pages/admin/mbr/W_Dawon_MBR_PRF_UPD_540000.jsx'));
const W_Dawon_MBR_PRF_DEL_040100 = lazy(() => import('../pages/user/mbr/W_Dawon_MBR_PRF_DEL_040100.jsx'));
const W_Dawon_MBR_PRF_DEL_540100 = lazy(() => import('../pages/admin/mbr/W_Dawon_MBR_PRF_DEL_540100.jsx'));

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
 * 대화·알림함 화면 레이아웃 (2026-12-25 D-32, 2027-01-01 D-60) — 공간다원 직원은 직원 레이아웃(사이드바 '대화방 관리'), 그 밖의 회원은 일반 레이아웃.
 * 화면 코드는 같고(W_Dawon_CHT_ROM_*, W_Dawon_MBR_NTC_LST_050000), 로그인 확인은 화면이 합니다.
 */
function ChatLayout() {
  const { ready, user } = useAuth();
  if (!ready) return null;
  return (
    <>
      {user?.userTypeCd === 'STAFF' ? <WebAdminLayout /> : <WebUserLayout />}
      {/* 일정 상세·등록·팀 창 (2027-01-01, D-63) */}
      <Suspense fallback={null}><TaskOverlay /></Suspense>
    </>
  );
}

/** 창으로 여는 일정 화면의 주소 → 달력(또는 대화방 달력) 위에 그 창을 엽니다 (D-63) */
function OpenOnCalendar({ from, to }) {
  const [params] = useSearchParams();
  const id = params.get(from);
  const next = new URLSearchParams();
  if (from === 'roomId' && id) next.set('roomId', id);
  if (id) next.set(to, id);
  return <Navigate to={`${CALENDAR_PATH}?${next}`} replace />;
}

/** 친구 링크 /f/코드 (D-64) → 친구 찾기에서 그 코드로 찾기 */
function FriendLinkEntry() {
  const { code } = useParams();
  return <Navigate to={`${FRIEND_FIND_PATH}?code=${encodeURIComponent(code)}`} replace />;
}

/** 초대 링크 /i/코드 (D-64) → 회원가입. 이미 로그인한 회원에게는 안내만 */
function InviteLinkEntry() {
  const { code } = useParams();
  const { ready, isLoggedIn } = useAuth();
  const navigate = useNavigate();
  if (!ready) return null;
  if (!isLoggedIn) return <Navigate to={`${SIGNUP_PATH}?inviteCd=${encodeURIComponent(code)}`} replace />;
  return <EmptyState title="이미 가입한 회원입니다" description="초대 링크는 새로 가입하는 사람이 씁니다. 친구가 되려면 친구 찾기에서 요청해 주세요." action={<Button onClick={() => navigate(FRIEND_FIND_PATH)}>친구 찾기</Button>} />;
}

function NotFound() {
  return <EmptyState symbol="noScreen" title="페이지를 찾을 수 없습니다" />;
}

export const router = createBrowserRouter([{
  // 모든 화면의 오류를 한곳에서 안내 (D-69)
  element: <PageLoading><Outlet /></PageLoading>,
  errorElement: <RouteError />,
  children: [
  {
    element: <WebUserLayout />,
    children: [
      // gonggandawon.kr/ 첫 화면 = 공간다원 홈 (PROJECT_GUIDE.md §8.5)
      { path: '/', element: <W_Dawon_HOM_PLT_LST_010000 /> },
      { path: HOME_PATH, element: <W_Dawon_HOM_PLT_LST_010000 /> },
      // 약관 조회 — 로그인 없이 (2027-01-01, D-61)
      { path: TERMS_PATH, element: <W_Dawon_HOM_TRM_LST_040000 /> },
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
      // 이메일 찾기·비밀번호 변경, 로그인 기기 관리 (2027-01-01, D-62)
      { path: FIND_ACCOUNT_PATH, element: <W_Dawon_AUT_LGN_UPD_020100 /> },
      { path: DEVICE_PATH, element: <W_Dawon_AUT_DEV_LST_030000 /> },
      // 플랫폼 상세(공개)·회원 홈 (2027-01-01, D-65)
      { path: PLATFORM_DETAIL_PATH, element: <W_Dawon_HOM_PLT_DTL_010100 /> },
      { path: MEMBER_HOME_PATH, element: <W_Dawon_HOM_MYP_DSH_020000 /> },
      { path: '/i/:code', element: <InviteLinkEntry /> },
      { path: '/f/:code', element: <FriendLinkEntry /> },
      { path: PROFILE_PATH, element: <W_Dawon_MBR_PRF_UPD_040000 /> },
      { path: WITHDRAW_PATH, element: <W_Dawon_MBR_PRF_DEL_040100 /> },
      { path: '*', element: <NotFound /> },
    ],
  },
  // 공간톡 대화 (2026-12-25) — 목록 오른쪽에 대화방 메인(:roomId), 개설은 목록을 배경으로 한 모달
  {
    element: <ChatLayout />,
    children: [
      // 알림함 (2027-01-01, D-60)
      { path: NOTICE_PATH, element: <W_Dawon_MBR_NTC_LST_050000 /> },
      // 친구·그룹·초대 (2027-01-01, D-64)
      { path: FRIEND_PATH, element: <W_Dawon_MBR_FRD_LST_030000 /> },
      { path: FRIEND_FIND_PATH, element: <W_Dawon_MBR_FRD_REG_030100 /> },
      { path: GROUP_PATH, element: <W_Dawon_MBR_GRP_LST_010000 /> },
      { path: GROUP_REG_PATH, element: <W_Dawon_MBR_GRP_REG_010100 /> },
      { path: INVITE_PATH, element: <W_Dawon_MBR_INV_REG_020000 /> },
      { path: INVITE_INBOX_PATH, element: <W_Dawon_MBR_INV_LST_020100 /> },
      // 일정 (2027-01-01, D-63)
      { path: CALENDAR_PATH, element: <W_Dawon_TSK_CAL_LST_040000 /> },
      { path: TASK_DASH_PATH, element: <W_Dawon_TSK_STS_DSH_020000 /> },
      { path: TASK_DETAIL_PATH, element: <OpenOnCalendar from="taskId" to="task" /> },
      { path: TASK_FORM_PATH, element: <OpenOnCalendar from="roomId" to="taskForm" /> },
      { path: TEAM_PATH, element: <OpenOnCalendar from="roomId" to="teams" /> },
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
      { path: 'hom/plt/lst/510000', element: <W_Dawon_HOM_PLT_LST_510000 /> }, // 홈페이지 관리 (2027-01-01, D-65)
      { path: 'hom/plt/dtl/510100', element: <W_Dawon_HOM_PLT_DTL_510100 /> },
      { path: 'hom/myp/dsh/520000', element: <W_Dawon_HOM_MYP_DSH_520000 /> },
      { path: 'hom/stf/dsh/530000', element: <W_Dawon_HOM_STF_DSH_530000 /> },
      { path: 'aut/sgn/reg/510000', element: <W_Dawon_AUT_SGN_REG_510000 /> },
      { path: 'aut/lgn/dtl/520000', element: <W_Dawon_AUT_LGN_DTL_520000 /> },
      { path: 'aut/lgn/upd/520100', element: <W_Dawon_AUT_LGN_UPD_520100 /> },
      { path: 'aut/dev/lst/530000', element: <W_Dawon_AUT_DEV_LST_530000 /> },
      { path: 'mbr/ntc/lst/550000', element: <W_Dawon_MBR_NTC_LST_550000 /> },
      { path: 'sys/sit/mng/520000', element: <W_Dawon_SYS_SIT_MNG_520000 /> },
      { path: 'hom/trm/lst/540000', element: <W_Dawon_HOM_TRM_LST_540000 /> },
      { path: 'cht/rom/lst/510000', element: <W_Dawon_CHT_ROM_LST_510000 /> }, // 대화방·업무 관리 (2027-01-01, D-67)
      { path: 'cht/rom/reg/510100', element: <W_Dawon_CHT_ROM_REG_510100 /> },
      { path: 'cht/rom/dtl/520000', element: <W_Dawon_CHT_ROM_DTL_520000 /> },
      { path: 'tsk/shr/reg/510000', element: <W_Dawon_TSK_SHR_REG_510000 /> },
      { path: 'tsk/sts/reg/510200', element: <W_Dawon_TSK_STS_REG_510200 /> },
      { path: 'tsk/sts/dsh/520000', element: <W_Dawon_TSK_STS_DSH_520000 /> },
      { path: 'tsk/tem/reg/530000', element: <W_Dawon_TSK_TEM_REG_530000 /> },
      { path: 'tsk/cal/lst/540000', element: <W_Dawon_TSK_CAL_LST_540000 /> },
      { path: 'mbr/inv/reg/520000', element: <W_Dawon_MBR_INV_REG_520000 /> }, // 초대·친구 관리 (2027-01-01, D-68)
      { path: 'mbr/inv/lst/520100', element: <W_Dawon_MBR_INV_LST_520100 /> },
      { path: 'mbr/frd/lst/530000', element: <W_Dawon_MBR_FRD_LST_530000 /> },
      { path: 'mbr/frd/reg/530100', element: <W_Dawon_MBR_FRD_REG_530100 /> },
      { path: 'prj/aip/apr/510100', element: <W_Dawon_PRJ_AIP_APR_510100 /> },
      { path: 'mbr/grp/lst/510000', element: <W_Dawon_MBR_GRP_LST_510000 /> },
      { path: 'mbr/grp/reg/510100', element: <W_Dawon_MBR_GRP_REG_510100 /> },
      { path: 'mbr/prf/upd/540000', element: <W_Dawon_MBR_PRF_UPD_540000 /> },
      { path: 'mbr/prf/del/540100', element: <W_Dawon_MBR_PRF_DEL_540100 /> },
      { path: 'sys/pgm/mng/510000', element: <W_Dawon_SYS_PGM_MNG_510000 /> },
      { path: 'sys/pgm/mng/510100', element: <W_Dawon_SYS_PGM_MNG_510100 /> },
      { path: 'sys/sym/mng/530000', element: <W_Dawon_SYS_SYM_MNG_530000 /> },
      { path: 'sys/cod/mng/540000', element: <W_Dawon_SYS_COD_MNG_540000 /> },
      { path: 'sys/msg/mng/550000', element: <W_Dawon_SYS_MSG_MNG_550000 /> },
      { path: '*', element: <AdminPending /> },
    ],
  },
],
}]);
