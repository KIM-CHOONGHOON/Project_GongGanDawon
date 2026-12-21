// 라우트 설정 — 공간다원 Web (Web/Dawon) 공통 인프라
// 화면 경로 = API 경로에서 /api 를 뺀 값 (PROJECT_GUIDE.md §7)
//   일반 사용자 : /web/dawon/{대}/{중}/{소}/{일련번호}       → WebUserLayout
//   관리자      : /web/admin/dawon/{대}/{중}/{소}/{일련번호} → AdminGuard + WebAdminLayout
// 화면(FE ID) 파일이 생기면 해당 경로의 element 를 그 화면 컴포넌트로 바꿉니다.
import { createBrowserRouter, Navigate } from 'react-router-dom';
import WebUserLayout from '../layouts/WebUserLayout.jsx';
import WebAdminLayout from '../layouts/WebAdminLayout.jsx';
import AdminGuard from './AdminGuard.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import W_Dawon_HOM_PLT_LST_010000 from '../pages/user/hom/W_Dawon_HOM_PLT_LST_010000.jsx';
import W_Dawon_AUT_SGN_REG_010000 from '../pages/user/aut/W_Dawon_AUT_SGN_REG_010000.jsx';

import { HOME_PATH, ADMIN_HOME_PATH, SIGNUP_PATH } from './paths.js';

/** 아직 화면 파일이 없는 경로에 쓰는 자리표시자 */
function Pending({ pgmId }) {
  return (
    <EmptyState
      mascot="watch"
      title="준비 중인 화면입니다"
      description={pgmId}
    />
  );
}

function NotFound() {
  return <EmptyState mascot="watch" title="페이지를 찾을 수 없습니다" />;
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
      { path: '*', element: <NotFound /> },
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
      { path: '*', element: <NotFound /> },
    ],
  },
]);
